#!/usr/bin/env python3
"""Castle start page: serves ./public and a read-only /api/state with live values.

Standard library only, so the plain python image is enough and nothing has to be built.
Every source may fail on its own; the page then simply leaves that value out.
"""
import gzip
import hashlib
import json
import os
import socket
import ssl
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from typing import NamedTuple
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import urlopen

ROOT = Path(__file__).parent
PUBLIC = ROOT / "public"
try:
    CONFIG = json.loads((ROOT / "config.json").read_text(encoding="utf-8"))
except FileNotFoundError:
    sys.exit("config.json is missing. Copy config.example.json and fill in your own values.")
SERVICES, ROOMS, SOURCE = CONFIG["services"], CONFIG["rooms"], CONFIG["sources"]
BACKUP_STATUS = Path("/status/backup.json")
TLS = Path("/tls")   # server.crt, server.key and the public castle-ca.crt, made by /etc/cron.monthly/castle-cert
TIMEOUT = 4          # seconds per source
REFRESH = 10         # seconds between two refreshes while somebody is watching
IDLE_AFTER = 60      # stop refreshing when nobody has asked for this long
PATIENCE = 0.6       # seconds the first visitor after a break waits for fresh values
TEXT = {".html", ".js", ".css", ".svg", ".ttf", ".webmanifest"}   # worth packing
KNOWN = {}           # path -> its time and size, and what was read then
BATTERIES = {}       # Zigbee device -> last known battery level
RAIN = {"last": 0}   # when it rained for the last time, a rainbow may follow


class File(NamedTuple):
    body: bytes
    packed: bytes | None
    checksum: str


def read(path):
    """A file of the page, from memory as long as it has not changed."""
    status = path.stat()
    stamp = status.st_mtime_ns, status.st_size
    if path not in KNOWN or KNOWN[path][0] != stamp:
        body = path.read_bytes()
        KNOWN[path] = stamp, File(body, gzip.compress(body) if path.suffix in TEXT else None, hashlib.sha256(body).hexdigest())
    return KNOWN[path][1]


def checksums():
    """Checksum of every file of the page, the Android app looks there for new ones."""
    return {path.relative_to(PUBLIC).as_posix(): read(path).checksum for path in sorted(PUBLIC.rglob("*")) if path.is_file()}


def version(files=None):
    """Changes with every file of the page and with the config. An open page then offers to reload."""
    try:
        return hashlib.sha256(json.dumps([CONFIG, files or checksums()]).encode()).hexdigest()[:12]
    except OSError:  # a file is being replaced right now
        return None


def get_json(url):
    with urlopen(url, timeout=TIMEOUT) as response:
        return json.load(response)


def is_up(target):
    """True if the service answers. A login page or a 404 still means it is running."""
    url = urlsplit(target)
    try:
        if url.scheme == "tcp":
            socket.create_connection((url.hostname, url.port), TIMEOUT).close()
        else:
            urlopen(target, timeout=TIMEOUT).close()
        return True
    except HTTPError as error:
        return error.code < 500
    except Exception:  # dead, unreachable or not speaking HTTP
        return False


def node_red(key):
    """Reads one global Node-RED variable."""
    return json.loads(get_json(f"{SOURCE['nodered']}/context/global/{key}")["msg"])


def pihole():
    # Pi-hole only answers under its own addresses, not under the container name
    queries = get_json(f"{SOURCE['pihole']}/api/stats/summary")["queries"]
    return {"queries": queries["total"], "blocked": queries["percent_blocked"]}


def rooms():
    sensors = node_red("sensors")
    return {name: sensors.get(name, {}).get("temperature") for name in ROOMS}


def energy():
    data = node_red("battery_data")
    return {"grid": data["grid_power"], "soc": data["soc"]}


def climate():
    weather = node_red("sensors")["weather"]
    if weather["rain"]:
        RAIN["last"] = time.time()
    return {"temperature": weather["temperature"], "wind": weather["windspeed"], "humidity": weather["humidity"],
            "rain": weather["rain"], "rained": RAIN["last"], "radiation": weather["solar_radiation"]}


def low_batteries():
    # Node-RED forgets all devices on a restart, battery devices report rarely: remember the last known level
    levels = {name: device.get("battery") for name, device in node_red("zigbee_devices").items()}
    BATTERIES.update({name: level for name, level in levels.items() if level is not None})
    return sum(level <= 20 for level in BATTERIES.values())


def host():
    memory = dict(line.split(":") for line in Path("/proc/meminfo").read_text().splitlines())
    total, available = (int(memory[key].split()[0]) for key in ("MemTotal", "MemAvailable"))
    disk = os.statvfs("/")
    return {
        "temperature": int(Path("/sys/class/thermal/thermal_zone0/temp").read_text()) / 1000,
        "load": os.getloadavg()[0] / os.cpu_count() * 100,
        "memory": (1 - available / total) * 100,
        "disk": (1 - disk.f_bavail / disk.f_blocks) * 100,
        "uptime": float(Path("/proc/uptime").read_text().split()[0]),
    }


def backup():
    return json.loads(BACKUP_STATUS.read_text())


SOURCES = (pihole, rooms, energy, climate, low_batteries, host, backup)


class State:
    """Keeps the latest values. Nobody waits longer than a moment for a slow or dead device."""

    def __init__(self):
        self.values, self.updated, self.asked = {}, 0, 0
        self.wake, self.news = threading.Event(), threading.Condition()
        self.pool = ThreadPoolExecutor(max_workers=len(SERVICES) + len(SOURCES))
        for part in (self.measure, self.check):  # apart from each other, so a dead service does not hold up the weather
            threading.Thread(target=self.run, args=(part,), daemon=True).start()

    def read(self):
        self.asked = now = time.time()
        self.wake.set()
        if now - self.updated > REFRESH + TIMEOUT:
            with self.news:
                self.news.wait_for(lambda: self.updated > now, PATIENCE)
        return {"updated": self.updated, "now": time.time(), "version": version(), **self.values}

    @staticmethod
    def fetch(source):
        try:
            return source()
        except Exception as error:  # one broken source must not affect the others
            print(f"{source.__name__}: {type(error).__name__}: {error}", flush=True)
            return None

    def measure(self):
        values = self.pool.map(self.fetch, SOURCES)
        self.values.update({source.__name__: value for source, value in zip(SOURCES, values)})
        with self.news:
            self.updated = time.time()
            self.news.notify_all()

    def check(self):
        up = self.pool.map(is_up, [service["check"] for service in SERVICES])
        self.values["services"] = dict(zip([service["id"] for service in SERVICES], up))

    def run(self, part):
        while True:
            self.wake.wait()
            part()
            if time.time() - self.asked > IDLE_AFTER:
                self.wake.clear()
            else:
                time.sleep(REFRESH)


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"   # one connection for many files
    disable_nagle_algorithm = True  # and no pause between head and body
    timeout = 30
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".webmanifest": "application/manifest+json"}

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/api/state":
            self.send_json(STATE.read())
        elif path == "/api/services":
            services = [{key: value for key, value in service.items() if key != "check"} for service in SERVICES]
            self.send_json({"version": version(), "place": CONFIG["place"], "rooms": ROOMS, "services": services, "parallax": CONFIG.get("parallax", True)})
        elif path == "/api/files":
            files = checksums()
            self.send_json({"version": version(files), "files": files})
        elif path == "/castle-ca.crt" and (TLS / "castle-ca.crt").exists():
            self.send_body((TLS / "castle-ca.crt").read_bytes(), "application/x-x509-ca-cert")
        else:
            super().do_GET()

    def send_head(self):
        """Files come from memory, packed if the browser can unpack them, and only if it does not have them already."""
        path = Path(self.translate_path(self.path))
        if urlsplit(self.path).path.endswith("/"):
            path /= "index.html"
        try:
            file = read(path)
        except OSError:  # a folder without its slash, or nothing at all
            return super().send_head()
        tag, packed = f'W/"{file.checksum[:16]}"', file.packed and "gzip" in self.headers.get("Accept-Encoding", "")
        known = tag in self.headers.get("If-None-Match", "")
        body = b"" if known else file.packed if packed else file.body
        self.send_response(304 if known else 200)
        self.send_header("ETag", tag)
        self.send_header("Vary", "Accept-Encoding")
        if not known:
            self.send_header("Content-Type", self.guess_type(str(path)))
            self.send_header("Content-Length", str(len(body)))
            if packed:
                self.send_header("Content-Encoding", "gzip")
        self.end_headers()
        return BytesIO(body)

    def send_json(self, data):
        self.send_body(json.dumps(data, ensure_ascii=False).encode(), "application/json; charset=utf-8")

    def send_body(self, body, content_type):
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404)

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    def handle_error(self, request, client):  # one line instead of a traceback, e.g. for refused certificates
        print(f"{client[0]}: {sys.exception()!r}", flush=True)


def serve(port, tls=None):
    server = Server(("", port), partial(Handler, directory=PUBLIC))
    if tls:
        # The handshake happens in the thread of the request, so a slow client cannot block the others
        server.socket = tls.wrap_socket(server.socket, server_side=True, do_handshake_on_connect=False)
    server.serve_forever()


if __name__ == "__main__":
    STATE = State()
    checksums()  # reads and packs everything, so the first visitor does not have to wait for it
    if (TLS / "server.key").exists():
        context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
        context.load_cert_chain(TLS / "server.crt", TLS / "server.key")
        threading.Thread(target=serve, args=(8443, context), daemon=True).start()
    serve(8000)
