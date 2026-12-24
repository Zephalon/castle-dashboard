#!/usr/bin/env python3
"""Draws the app icons (SVG and PNG) and the snow on the menu frame from pixel maps. Standard library only."""
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).parent.parent / "public"
NIGHT = "#18224f"
COLOURS = {"s": "#5c6487", "S": "#3f4768", "t": "#e0a07e", "l": "#cf7256", "w": "#ad5443", "d": "#683036",
           "g": "#ffcf7a", "r": "#b85c4c", "R": "#924241", "k": "#2c2230", "o": "#f0f6ff", "i": "#c4daf0",
           "G": "#4e9e62", "L": "#7ac274", "y": "#e8ca7e", "H": "#f0e2c4", "c": "#ce6042"}
CASTLE = """
................
...s........s...
...s........s...
..sSs......sSs..
.sSSSs....sSSSs.
.tttttt..tttttt.
.lwwwd.rr.lwwwd.
.lggwdrRRrlggwd.
.lggwdRRRRlggwd.
.lwwwwwwwwwwwwd.
.lggwwggggwwggd.
.lggwwggggwwggd.
.lwwwggggggwwwd.
.lwwwgkkkkgwwwd.
.lwwwggggggwwwd.
................
""".split()
DRAGON = """
................
......H...H.....
..c...HH..HH....
..cL..LHL.LHL...
.cLLLLLLLLLLL...
.cLGGGLooLLLLL..
.cLGGGLokLGGGGG.
cLGGGGGGGGGGGkG.
cLGGGGGGGGGGGGG.
cLGGGGyoyyoyyoy.
.cLGGGkkkkkkkk..
.cLGGGGyyyyyyy..
..cLGGGGyyyyy...
..cLGGGyyyy.....
...cLGGyyyy.....
................
""".split()
SNOW = [2, 3, 3, 4, 3, 3, 2, 2, 3, 4, 5, 6, 5, 4, 4, 3, 3, 4, 3, 2, 2, 3, 3, 3, 4, 6, 7, 5, 4, 3, 3, 4, 5, 4, 3, 3, 2, 3, 4, 4, 3, 2, 3, 5, 4, 3, 3, 2]


def svg(rows, background=None, scale=1):
    width, height = len(rows[0]), len(rows)
    shapes = [f'<path fill="{background}" d="M0 0h{width}v{height}H0z"/>'] if background else []
    for y, row in enumerate(rows):
        x = 0
        while x < width:
            end = x + 1
            while end < width and row[end] == row[x]:
                end += 1
            if row[x] in COLOURS:
                shapes.append(f'<path fill="{COLOURS[row[x]]}" d="M{x} {y}h{end - x}v1h-{end - x}z"/>')
            x = end
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{width * scale}" height="{height * scale}" viewBox="0 0 {width} {height}" '
            f'shape-rendering="crispEdges">{"".join(shapes)}</svg>\n')


def png(rows, size, pixel):
    """The map in the middle of a square, every map pixel `pixel` image pixels wide."""
    rgb = {key: bytes.fromhex(value[1:]) for key, value in {**COLOURS, ".": NIGHT}.items()}
    margin = (size - len(rows) * pixel) // 2
    lines = []
    for y in range(size):
        row = (y - margin) // pixel
        cells = rows[row] if 0 <= row < len(rows) else "." * len(rows)
        line = b"".join(rgb[cells[column]] if 0 <= (column := (x - margin) // pixel) < len(cells) else rgb["."] for x in range(size))
        lines.append(b"\0" + line)
    chunk = lambda kind, data: struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">2I5B", size, size, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(b"".join(lines), 9)) + chunk(b"IEND", b"")


for folder, rows in ((OUT, CASTLE), (OUT / "kind", DRAGON)):
    assert all(len(row) == 16 for row in rows)
    (folder / "icon.svg").write_text(svg(rows, NIGHT))
    (folder / "icon-192.png").write_bytes(png(rows, 192, 12))
    (folder / "icon-512.png").write_bytes(png(rows, 512, 32))
    (folder / "icon-maskable-512.png").write_bytes(png(rows, 512, 22))   # Android cuts off the edges
    (folder / "apple-touch-icon.png").write_bytes(png(rows, 180, 10))
(OUT / "snow.svg").write_text(svg(["".join("." if y >= depth else "i" if y == depth - 1 else "o" for depth in SNOW) for y in range(max(SNOW))], scale=2))
