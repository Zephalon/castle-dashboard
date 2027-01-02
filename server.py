#!/usr/bin/env python3
"""Castle start page: serves ./public and a read-only /api/state with live values.

Standard library only, so the plain python image is enough and nothing has to be built.
Every source may fail on its own; the page then simply leaves that value out.
"""
import gzip
import hashlib
import json
import os
import plistlib
import socket
import ssl
import sys
import threading
import time
import uuid
from collections import deque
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
STATUS = Path("/status")   # small files the host writes about its own jobs
NAS = Path(SOURCE["nas"]) if SOURCE.get("nas") else None   # where the NAS is mounted, if there is one
TLS = Path("/tls")   # server.crt, server.key and the public castle-ca.crt, made by /etc/cron.monthly/castle-cert
CA = TLS / "castle-ca.crt"
TIMEOUT = 4          # seconds per source
REFRESH = 10         # seconds between two refreshes while somebody is watching
COUNTED = 300        # seconds after which a count of the containers is too old
IDLE_AFTER = 60      # stop refreshing when nobody has asked for this long
NAS_PAUSE = 86400    # seconds between two questions to the NAS, its disk shall sleep
NAS_RETRY = 3600     # the same as long as it has not answered
PATIENCE = 0.6       # seconds the first visitor after a break waits for fresh values
TEXT = {".html", ".js", ".css", ".svg", ".ttf", ".webmanifest"}   # worth packing
KNOWN = {}           # path -> its time and size, and what was read then
BATTERIES = {}       # Zigbee device -> last known battery level
NAS_READER = ThreadPoolExecutor(max_workers=1)   # one question at a time, a dead NAS may never answer
NAS_SPACE = {}       # when the NAS was asked last, and its answer
RAIN = {"last": 0}   # when it rained for the last time, a rainbow may follow
WEATHER = deque()    # (does it rain?, [time, *values of climate()]), so a page that is opened later draws the same lots, see public/lots.js
KEPT, APART = 50400, 300   # seconds until a row is forgotten, and between two of them unless the rain starts or stops


def profile(certificate):
    """The certificate authority as a profile for iPhone and iPad. The same certificate always gets the same ids, so a second one replaces the first."""
    der = ssl.PEM_cert_to_DER_cert(certificate.decode())
    name, checksum = "castle (Heimnetz)", hashlib.sha256(der).hexdigest()

    def payload(kind, identifier, **content):
        return {"PayloadType": kind, "PayloadIdentifier": identifier, "PayloadUUID": str(uuid.uuid5(uuid.NAMESPACE_URL, identifier + checksum)).upper(),
                "PayloadVersion": 1, "PayloadDisplayName": name, **content}

    root = payload("com.apple.security.root", "local.castle.ca.root", PayloadContent=der)
    return plistlib.dumps(payload("Configuration", "local.castle.ca", PayloadContent=[root],
                                  PayloadDescription="Vertraut dem Zertifikat der Startseite. Es gilt nur für castle."))


# path -> content type, and how the file is made of the certificate
CERTIFICATES = {
    "/castle-ca.crt": ("application/x-x509-ca-cert", bytes),
    "/castle.mobileconfig": ("application/x-apple-aspen-config", profile),
}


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


def kinderkino():
    """Whether it is loading something and how many episodes wait, only if its address is set."""
    return get_json(f"{SOURCE['kinderkino']}/api/status") if SOURCE.get("kinderkino") else None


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
    now = {"temperature": weather["temperature"], "wind": weather["windspeed"], "humidity": weather["humidity"],
           "rain": weather["rain"], "rained": round(RAIN["last"]), "radiation": weather["solar_radiation"]}
    remember(list(now.values()), bool(weather["rain"]))
    return {**now, "past": [row for _, row in WEATHER]}


def remember(values, wet):
    at = round(time.time())
    if not WEATHER or WEATHER[-1][0] != wet or at - WEATHER[-1][1][0] >= APART:
        WEATHER.append((wet, [at, *values]))
    while WEATHER[0][1][0] < at - KEPT:
        WEATHER.popleft()


def low_batteries():
    # Node-RED forgets all devices on a restart, battery devices report rarely: remember the last known level.
    # Devices that are gone leave an empty text behind.
    levels = {name: device.get("battery") for name, device in node_red("zigbee_devices").items() if device}
    BATTERIES.update({name: level for name, level in levels.items() if level is not None})
    return sum(level <= 20 for level in BATTERIES.values())


def used(path):
    """Share of a disk that is in use, in percent."""
    disk = os.statvfs(path)
    return (1 - disk.f_bavail / disk.f_blocks) * 100


def nas_space():
    if not NAS or not NAS.exists():
        return None
    # An empty folder instead of the NAS lies on the own disk, whose values would be wrong here
    own, disk = os.statvfs("/"), os.statvfs(NAS)
    return None if own.f_blocks * own.f_frsize == disk.f_blocks * disk.f_frsize else used(NAS)


def nas_due():
    answer = NAS_SPACE.get("answer")
    if not answer or not answer.done():
        return not answer
    known = not answer.exception() and answer.result() is not None
    return time.time() - NAS_SPACE["asked"] > (NAS_PAUSE if known else NAS_RETRY)


def nas():
    if nas_due():
        NAS_SPACE.update(asked=time.time(), answer=NAS_READER.submit(nas_space))
    return NAS_SPACE["answer"].result(TIMEOUT)


def host():
    memory = dict(line.split(":") for line in Path("/proc/meminfo").read_text().splitlines())
    total, available = (int(memory[key].split()[0]) for key in ("MemTotal", "MemAvailable"))
    return {
        "load": os.getloadavg()[0] / os.cpu_count() * 100,
        "memory": (1 - available / total) * 100,
        "disk": used("/"),
        "uptime": float(Path("/proc/uptime").read_text().split()[0]),
    }


def report(name):
    return json.loads((STATUS / f"{name}.json").read_text())


def backup():
    return report("backup")


def containers():
    """How many there are, how many of them run and how many are ill, counted by tools/containers.sh."""
    if not (STATUS / "containers.json").exists():
        return None
    counts = report("containers")
    return counts if time.time() - counts["time"] < COUNTED else None


SOURCES = (pihole, kinderkino, rooms, energy, climate, low_batteries, host, nas, backup, containers)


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
            self.send_json({"version": version(), "place": CONFIG["place"], "rooms": ROOMS, "services": services, "parallax": CONFIG.get("parallax", True), "https": CA.exists()})
        elif path == "/api/files":
            files = checksums()
            self.send_json({"version": version(files), "files": files})
        elif path in CERTIFICATES and CA.exists():
            content_type, make = CERTIFICATES[path]
            self.send_body(make(CA.read_bytes()), content_type)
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
