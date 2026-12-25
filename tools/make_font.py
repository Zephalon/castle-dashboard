#!/usr/bin/env python3
"""Builds public/castle.ttf, a small hand drawn pixel font. One font pixel is a tenth of the font size.

Glyph format: rows from top to bottom, separated by "/". The last row sits on the baseline,
an optional "n:" prefix moves the glyph n rows down (or up, if negative).
"""
import struct
import sys
from pathlib import Path

GLYPHS = {
    "A": ".###./#...#/#...#/#####/#...#/#...#/#...#", "B": "####./#...#/#...#/####./#...#/#...#/####.",
    "C": ".###./#...#/#..../#..../#..../#...#/.###.", "D": "####./#...#/#...#/#...#/#...#/#...#/####.",
    "E": "#####/#..../#..../####./#..../#..../#####", "F": "#####/#..../#..../####./#..../#..../#....",
    "G": ".###./#...#/#..../#.###/#...#/#...#/.###.", "H": "#...#/#...#/#...#/#####/#...#/#...#/#...#",
    "I": "###/.#./.#./.#./.#./.#./###", "J": "..###/...#./...#./...#./...#./#..#./.##..",
    "K": "#...#/#..#./#.#../##.../#.#../#..#./#...#", "L": "#..../#..../#..../#..../#..../#..../#####",
    "M": "#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#", "N": "#...#/##..#/##..#/#.#.#/#..##/#..##/#...#",
    "O": ".###./#...#/#...#/#...#/#...#/#...#/.###.", "P": "####./#...#/#...#/####./#..../#..../#....",
    "Q": ".###./#...#/#...#/#...#/#.#.#/#..#./.##.#", "R": "####./#...#/#...#/####./#.#../#..#./#...#",
    "S": ".####/#..../#..../.###./....#/....#/####.", "T": "#####/..#../..#../..#../..#../..#../..#..",
    "U": "#...#/#...#/#...#/#...#/#...#/#...#/.###.", "V": "#...#/#...#/#...#/#...#/#...#/.#.#./..#..",
    "W": "#...#/#...#/#...#/#.#.#/#.#.#/#.#.#/.#.#.", "X": "#...#/#...#/.#.#./..#../.#.#./#...#/#...#",
    "Y": "#...#/#...#/.#.#./..#../..#../..#../..#..", "Z": "#####/....#/...#./..#../.#.../#..../#####",
    "a": ".##./...#/.###/#..#/.###", "b": "#.../#.../###./#..#/#..#/#..#/###.", "c": ".###/#.../#.../#.../.###",
    "d": "...#/...#/.###/#..#/#..#/#..#/.###", "e": ".##./#..#/####/#.../.###", "f": ".##/.#./###/.#./.#./.#./.#.",
    "g": "2:.###/#..#/#..#/#..#/.###/...#/###.", "h": "#.../#.../###./#..#/#..#/#..#/#..#", "i": "#/./#/#/#/#/#",
    "j": "2:.#/../.#/.#/.#/.#/.#/.#/#.", "k": "#.../#.../#..#/#.#./##../#.#./#..#", "l": "#./#./#./#./#./#./.#",
    "m": "####./#.#.#/#.#.#/#.#.#/#.#.#", "n": "###./#..#/#..#/#..#/#..#", "o": ".##./#..#/#..#/#..#/.##.",
    "p": "2:###./#..#/#..#/#..#/###./#.../#...", "q": "2:.###/#..#/#..#/#..#/.###/...#/...#", "r": "#.##/##../#.../#.../#...",
    "s": ".###/#.../.##./...#/###.", "t": ".#./.#./###/.#./.#./.#./..#", "u": "#..#/#..#/#..#/#..#/.###",
    "v": "#...#/#...#/#...#/.#.#./..#..", "w": "#...#/#...#/#.#.#/#.#.#/.#.#.", "x": "#..#/#..#/.##./#..#/#..#",
    "y": "2:#..#/#..#/#..#/#..#/.###/...#/###.", "z": "####/...#/.##./#.../####", "ß": ".##./#..#/#..#/#.#./#..#/#..#/#.#.",
    "0": ".###./#...#/#...#/#...#/#...#/#...#/.###.", "1": "..#../.##../..#../..#../..#../..#../.###.",
    "2": ".###./#...#/....#/...#./..#../.#.../#####", "3": "#####/...#./..#../...#./....#/#...#/.###.",
    "4": "...#./..##./.#.#./#..#./#####/...#./...#.", "5": "#####/#..../####./....#/....#/#...#/.###.",
    "6": "..##./.#.../#..../####./#...#/#...#/.###.", "7": "#####/....#/...#./..#../.#.../.#.../.#...",
    "8": ".###./#...#/#...#/.###./#...#/#...#/.###.", "9": ".###./#...#/#...#/.####/....#/...#./.##..",
    ".": "#", ",": "1:.#/#.", ":": "-1:#/././#", ";": "1:.#/../../.#/#.", "-": "-3:###", "–": "-3:#####", "+": "-1:..#../..#../#####/..#../..#..",
    "(": ".#/#./#./#./#./#./.#", ")": "#./.#/.#/.#/.#/.#/#.", "/": "....#/...#./...#./..#../.#.../.#.../#....",
    "%": "##.../##..#/...#./..#../.#.../#..##/...##", "°": "-4:.#./#.#/.#.", "!": "#/#/#/#/#/./#", "?": ".###./#...#/....#/...#./..#../...../..#..",
    "&": ".##../#..#./#.#../.#.../#.#.#/#..#./.##.#", "'": "-5:#/#", '"': "-5:#.#/#.#", "=": "-2:###/.../###", "·": "-3:#", "…": "#.#.#",
    "▶": "#.../##../###./####/###./##../#...", " ": "...", "\u00a0": "...",
    # Symbols for buttons, private use area: sliders, teddy, download. The pages have them as drawings, only the app up to version 4 still writes the first one
    "\ue000": "..##...../#########/..##...../.....##../#########/.....##../.##....../#########/.##......",
    "\ue001": ".##...##./#########/.#######./.#.###.#./.#######./.###.###./.##...##./..#####..",
    "\ue002": "...#.../...#.../...#.../.#####./..###../#..#..#/#.....#/#.....#/#######",
}
for letter, umlaut in zip("AOUaou", "ÄÖÜäöü"):
    rows = GLYPHS[letter].split("/")
    dots = ".#.#." if letter.isupper() else "#..#"
    GLYPHS[umlaut] = "/".join([dots, "." * len(dots), *rows])

PIXEL, EM, ASCENT, DESCENT = 100, 1000, 900, 200


def outline(bitmap):
    """Rectangles (left, bottom, right, top) of one glyph; equal runs in neighbouring rows are merged."""
    shift, _, rows = bitmap.rpartition(":") if bitmap[0] in "-12" and ":" in bitmap[:3] else ("0", "", bitmap)
    rows = rows.split("/")
    assert len({len(row) for row in rows}) == 1, bitmap
    boxes, open_runs = [], {}
    for index, row in enumerate([*rows, "." * len(rows[0])]):
        top = (len(rows) - index - int(shift)) * PIXEL
        runs, start = set(), None
        for x, cell in enumerate(row + "."):
            if cell == "#" and start is None:
                start = x
            elif cell != "#" and start is not None:
                runs.add((start, x))
                start = None
        for run in [run for run in open_runs if run not in runs]:
            boxes.append((run[0] * PIXEL, top, run[1] * PIXEL, open_runs.pop(run)))
        for run in runs:
            open_runs.setdefault(run, top)
    return boxes, len(rows[0])


def glyph(boxes):
    if not boxes:
        return b""
    points = [point for left, bottom, right, top in boxes for point in ((left, bottom), (left, top), (right, top), (right, bottom))]
    xs, ys = zip(*points)
    data = struct.pack(">5h", len(boxes), min(xs), min(ys), max(xs), max(ys))
    data += struct.pack(f">{len(boxes)}H", *range(3, len(points), 4)) + b"\0\0" + b"\x01" * len(points)
    for values in (xs, ys):
        data += struct.pack(f">{len(values)}h", *(value - before for value, before in zip(values, (0, *values))))
    return data + b"\0" * (-len(data) % 4)


def build():
    chars = sorted(GLYPHS)
    shapes = [([(100, 0, 500, 700)], 5)] + [outline(GLYPHS[char]) for char in chars]
    glyphs = [glyph(boxes) for boxes, _ in shapes]
    widths = [(width + 1) * PIXEL for _, width in shapes]
    bounds = [box for boxes, _ in shapes for box in boxes]
    box = (0, min(b[1] for b in bounds), max(b[2] for b in bounds), max(b[3] for b in bounds))
    count, corners = len(shapes), max(len(boxes) for boxes, _ in shapes)
    offsets = [sum(map(len, glyphs[:i])) for i in range(count + 1)]
    lefts = [min((b[0] for b in boxes), default=0) for boxes, _ in shapes]

    segments = [(ord(char), index) for index, char in enumerate(chars, 1)] + [(0xFFFF, 0)]
    size = len(segments)
    power = size.bit_length() - 1
    subtable = struct.pack(">4H", size * 2, 2 << power, power, size * 2 - (2 << power))
    subtable += struct.pack(f">{size}H", *(code for code, _ in segments)) + b"\0\0" + struct.pack(f">{size}H", *(code for code, _ in segments))
    subtable += struct.pack(f">{size}H", *((index - code) & 0xFFFF for code, index in segments)) + b"\0\0" * size
    names = {1: "Castle", 2: "Regular", 3: "Castle Pixel 1", 4: "Castle", 5: "Version 1.0", 6: "Castle-Regular"}
    strings = {key: value.encode("utf-16-be") for key, value in names.items()}
    records, text = b"", b""
    for key, value in strings.items():
        records += struct.pack(">6H", 3, 1, 0x409, key, len(value), len(text))
        text += value

    tables = {
        "OS/2": struct.pack(">HhHHH10hh10s4L4s3H3h2H2L2h3H", 4, sum(widths) // count, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 250, 0,
                            b"\0" * 10, 3, 0, 0, 0, b"CSTL", 0x40, ord(min(chars)), ord(max(chars)), ASCENT, -DESCENT, 0, ASCENT, DESCENT, 1, 0, 500, 700, 0, 32, 1),
        "cmap": struct.pack(">4HL", 0, 1, 3, 1, 12) + struct.pack(">3H", 4, 6 + len(subtable), 0) + subtable,
        "glyf": b"".join(glyphs),
        "head": struct.pack(">4L2H2q4h2H3h", 0x10000, 0x10000, 0, 0x5F0F3CF5, 0x000B, EM, 3850000000, 3850000000, *box, 0, 10, 2, 1, 0),
        "hhea": struct.pack(">L3hH3h3h4hhH", 0x10000, ASCENT, -DESCENT, 0, max(widths), 0, 0, box[2], 1, 0, 0, 0, 0, 0, 0, 0, count),
        "hmtx": b"".join(struct.pack(">Hh", width, left) for width, left in zip(widths, lefts)),
        "loca": struct.pack(f">{count + 1}L", *offsets),
        "maxp": struct.pack(">L14H", 0x10000, count, corners * 4, corners, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0),
        "name": struct.pack(">3H", 0, len(names), 6 + len(records)) + records + text,
        "post": struct.pack(">2L2h5L", 0x30000, 0, -100, 100, 0, 0, 0, 0, 0),
    }

    def checksum(data):
        data += b"\0" * (-len(data) % 4)
        return sum(struct.unpack(f">{len(data) // 4}L", data)) & 0xFFFFFFFF

    power = len(tables).bit_length() - 1
    directory = struct.pack(">L4H", 0x10000, len(tables), 16 << power, power, len(tables) * 16 - (16 << power))
    offset, body = len(directory) + 16 * len(tables), b""
    for tag, data in sorted(tables.items()):
        directory += struct.pack(">4s3L", tag.encode(), checksum(data), offset + len(body), len(data))
        body += data + b"\0" * (-len(data) % 4)
    font = bytearray(directory + body)
    head = next(struct.unpack(">L", directory[i + 8:i + 12])[0] for i in range(12, len(directory), 16) if directory[i:i + 4] == b"head")
    struct.pack_into(">L", font, head + 8, (0xB1B0AFBA - checksum(bytes(font))) & 0xFFFFFFFF)
    return bytes(font)


if __name__ == "__main__":
    target = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).parent.parent / "public" / "castle.ttf")
    target.write_bytes(build())
    print(target.name, target.stat().st_size, "bytes,", len(GLYPHS), "glyphs")
