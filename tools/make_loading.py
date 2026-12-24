#!/usr/bin/env python3
"""Draws the loading animation: a small castle is built row by row, its windows light up and the flag goes up. Standard library only."""
from pathlib import Path

OUT = Path(__file__).parent.parent / "public" / "loading.svg"
WIDTH, HEIGHT, BASE = 48, 47, 43        # the river begins at the row BASE
COLOURS = {"b": "#b85a42", "d": "#8e4034", "l": "#d27a5c", "t": "#e2b98f", "s": "#4a5a76", "S": "#64789a",
           "k": "#4e2430", "g": "#ffcf7a", "G": "#fff0b8", "m": "#7a3230"}
WAVES = [("#4a78a8", 7, 11), ("#355a8a", 5, 9), ("#28446e", 6, 12), ("#1e3256", 4, 10)]     # colour, width, distance
STYLE = """
.row{animation:drop .16s steps(4) backwards}@keyframes drop{from{transform:translateY(-8px);opacity:0}}
.pane{fill:#ffcf7a;animation:lit .1s steps(1) backwards,flicker 3.4s steps(1) infinite}@keyframes lit{from{opacity:0}}@keyframes flicker{88%{opacity:.25}94%{opacity:1}}
.mast{animation:hoist .35s 1s steps(6) backwards}@keyframes hoist{from{transform:translateY(7px);opacity:0}}
.cloth{animation:wave .7s steps(1) infinite}.b{animation-delay:-.35s}@keyframes wave{50%{opacity:0}}
.wave{animation:swell 1.4s steps(4) infinite alternate}@keyframes swell{to{transform:translateX(4px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.b{display:none}}
"""
FLAG = ('<g class="mast"><path fill="#e2b98f" d="M23 1h1v6h-1z"/>'
        '<g class="cloth a"><path fill="#d0382e" d="M24 1h3v3h-3zM27 2h3v3h-3z"/></g>'
        '<g class="cloth b"><path fill="#ec5c42" d="M24 1h2v3h-2zM26 0h3v3h-3zM29 1h1v3h-1z"/></g></g>')

grid = [[None] * WIDTH for _ in range(HEIGHT)]
windows = []


def rect(x, y, width, height, colour):
    for row in grid[y:y + height]:
        row[x:x + width] = [colour] * width


def roof(centre, top, rows, half):
    """`centre` is the column left of the middle."""
    for i in range(rows):
        width = max(1, round(half * (i + 1) / rows))
        rect(centre - width + 1, top + i, width, 1, "s")
        rect(centre + 1, top + i, width, 1, "S")


def tower(x, top, width, base, panes):
    side = max(1, width // 4)
    rect(x, top, width, base - top, "b")
    rect(x, top, side, base - top, "d")
    rect(x + width - side, top, side, base - top, "l")
    rect(x - 1, top, width + 2, 1, "t")
    for y in range(top + 3, base - 2, 5):
        windows.extend((x + pane, y) for pane in panes)


def castle():
    # Behind the great hall
    for x in (14, 30):
        tower(x, 16, 4, 24, [1])
        roof(x + 1, 10, 6, 3)
        rect(x + 1, 8, 1, 2, "t")
    tower(21, 13, 6, 24, [1, 4])
    roof(23, 7, 6, 4)
    # The hall and the great towers
    for area in ((11, 27, 26, 10, "b"), (11, 23, 26, 4, "s"), (11, 27, 26, 1, "t"), (12, 24, 24, 1, "S")):
        rect(*area)
    windows.extend((x, y) for y in (29, 33) for x in (13, 16, 19, 28, 31, 34))
    for x in (4, 36):
        tower(x, 14, 8, 37, [2, 5])
        roof(x + 3, 6, 8, 5)
        rect(x + 3, 3, 1, 3, "t")
    # Terrace and gate
    rect(0, 37, 48, 6, "m")
    rect(0, 37, 48, 1, "t")
    for x in range(3, 46, 6):
        rect(x, 40, 2, 3, "k")
    for area in ((19, 34, 10, 9, "b"), (19, 34, 10, 1, "t"), (21, 37, 6, 6, "g"), (22, 39, 4, 4, "G"), (21, 37, 1, 1, "b"), (26, 37, 1, 1, "b")):
        rect(*area)
    for x, y in windows:
        rect(x, y, 1, 2, "k")


def paths(row, y):
    """One path for every colour of a row."""
    runs, x = {}, 0
    while x < WIDTH:
        colour, end = row[x], x
        while end < WIDTH and row[end] == colour:
            end += 1
        if colour:
            runs[colour] = runs.get(colour, "") + f"M{x} {y}h{end - x}v1h-{end - x}z"
        x = end
    return "".join(f'<path fill="{COLOURS[colour]}" d="{path}"/>' for colour, path in runs.items())


def picture():
    castle()
    waves = "".join(f'<path class="wave" style="animation-delay:-{i * 350}ms" fill="{colour}" d="'
                    + "".join(f"M{x} {BASE + i}h{width}v1h-{width}z" for x in range(-8 + i * 3, 56, step)) + '"/>'
                    for i, (colour, width, step) in enumerate(WAVES))
    body = "".join(f'<g class="row" style="animation-delay:{(BASE - 1 - y) * 18}ms">{paths(grid[y], y)}</g>' for y in range(BASE - 1, -1, -1) if any(grid[y]))
    panes = "".join(f'<path class="pane" style="animation-delay:{820 + i * 37 % 23 * 22}ms,{1600 + i * 53 % 29 * 90}ms" d="M{x} {y}h1v2h-1z"/>' for i, (x, y) in enumerate(windows))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH * 4}" height="{HEIGHT * 4}" viewBox="0 0 {WIDTH} {HEIGHT}" shape-rendering="crispEdges">'
            f"<style>{STYLE}</style>{waves}{body}{panes}{FLAG}</svg>\n")


OUT.write_text(picture())
