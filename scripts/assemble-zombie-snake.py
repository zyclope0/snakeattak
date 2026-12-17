"""Place the zombie snake drawn by Magnific in the first cell of its own sheet.

Usage: python scripts/assemble-zombie-snake.py <rest cut-out> <attack cut-out> <output folder>
Writes serpent-zombie.webp and serpent-zombie-attack.webp (1024 px, four cells of 512 px, the
three others empty). Both pictures come from the same framing: one scale and one shift, taken
from the figure at rest, place both, so the snake does not jump when it bites. See
public/assets/illustrated/PROVENANCE-SERPENT-ZOMBIE-2026-12-17.md.
"""
import sys
from PIL import Image

rest_path, attack_path, out = sys.argv[1:4]
CELL, HEIGHT, BOTTOM = 512, 430, 491  # about the other snakes, with the feet of their cells

rest = Image.open(rest_path).convert('RGBA')
attack = Image.open(attack_path).convert('RGBA').resize(rest.size, Image.LANCZOS)
x0, y0, x1, y1 = rest.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
scale = HEIGHT / (y1 - y0)
dx = round((CELL - (x1 - x0) * scale) / 2 - x0 * scale)
dy = round(BOTTOM - y1 * scale)
for picture, suffix in ((rest, ''), (attack, '-attack')):
    small = picture.resize((round(picture.width * scale), round(picture.height * scale)), Image.LANCZOS)
    cell = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
    cell.paste(small, (dx, dy), small)
    box = cell.getchannel('A').getbbox()
    print(suffix or 'rest', 'figure', box)
    sheet = Image.new('RGBA', (CELL * 2, CELL * 2), (0, 0, 0, 0))
    sheet.paste(cell, (0, 0))
    sheet.save(f'{out}/serpent-zombie{suffix}.webp', quality=88, method=6, exact=False)
