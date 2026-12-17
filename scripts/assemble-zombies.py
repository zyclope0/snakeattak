"""Make the zombie versions of nine snakes from the snakes of the game (no generation, no cost).

Usage: python scripts/assemble-zombies.py <output folder>
Writes serpents-zombies-1.webp (plain, runner, armored, spitter), serpents-zombies-2.webp
(fang, shadow, clockwork, spring) and their -attack sheets. Only Pillow is needed. The healer
uses the plain figure. See public/assets/illustrated/PROVENANCE-SERPENT-ZOMBIE-2026-12-17.md.

Each figure keeps its shape and its place in its cell. Its clay turns pale green, and red clay
patches are sewn on it with black thread: the red squares and the zigzags of the child's drawing.
"""
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SOURCE, OUT, CELL, BIG = 'src/assets/illustrated/', sys.argv[1], 512, 4
# Sheet, cell, then for each pose the patches: x, y, size, angle.
FIGURES = {
    'serpents-zombies-1': [
        ('enemies-organic', 0, [(255, 235, 58, -12), (120, 400, 66, 8)], [(276, 236, 56, 12), (120, 400, 66, 8)]),
        ('enemies-organic', 1, [(215, 235, 58, -10), (300, 412, 64, 6)], [(215, 235, 58, -10), (300, 412, 64, 6)]),
        ('enemies-organic', 2, [(262, 222, 60, -14), (150, 420, 68, 6)], [(294, 200, 60, 10), (150, 420, 68, 6)]),
        ('enemies-organic', 3, [(300, 165, 58, 14), (290, 420, 66, 5)], [(300, 165, 58, 14), (290, 420, 66, 5)]),
    ],
    'serpents-zombies-2': [
        ('serpents-nouveaux', 0, [(245, 195, 60, -14), (130, 385, 66, 10)], [(245, 195, 60, -14), (130, 385, 66, 10)]),
        ('serpents-nouveaux', 2, [(300, 230, 52, 10), (130, 400, 62, 8)], [(330, 264, 46, 10), (130, 400, 62, 8)]),
        ('enemies-mechanical', 1, [(306, 92, 50, 8), (330, 385, 58, 4)], [(368, 128, 50, 8), (330, 385, 58, 4)]),
        ('enemies-mechanical', 2, [(380, 116, 42, 8), (205, 403, 58, 4)], [(458, 98, 42, 8), (205, 403, 58, 4)]),
    ],
}


def pale(figure):
    """The clay of the figure in pale green; its greys, eyes and highlights stay."""
    r, g, b, alpha = figure.split()
    light = figure.convert('RGB').convert('L').point(lambda v: round(255 * min(1, v / 255 + 0.10) ** 0.68))
    green = Image.merge('RGB', [light.point(lambda v, k=k: round(v * k)) for k in (0.84, 0.98, 0.70)])
    high = ImageChops.lighter(ImageChops.lighter(r, g), b)
    low = ImageChops.darker(ImageChops.darker(r, g), b)
    colour = ImageChops.subtract(high, low).point(lambda v: min(225, v * 4))
    out = Image.composite(green, figure.convert('RGB'), colour)
    out.putalpha(alpha)
    return out


def patch(size, angle):
    """A square of red clay sewn with black thread, drawn large and then reduced."""
    s, pad = size * BIG, size * BIG // 3
    full = s + 2 * pad
    image = Image.new('RGBA', (full, full), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    box, r = (pad, pad, pad + s, pad + s), s // 7
    draw.rounded_rectangle(box, r, fill=(150, 34, 30, 255))
    draw.rounded_rectangle((pad, pad, pad + s - s // 16, pad + s - s // 12), r, fill=(222, 92, 76, 255))
    draw.rounded_rectangle((pad + s // 18, pad + s // 18, pad + s - s // 12, pad + s - s // 9), r, fill=(203, 58, 48, 255))
    thread, reach = s // 13, s // 6
    for i in (0.22, 0.5, 0.78):
        at, lean = round(pad + s * i), s // 22
        for edge in (pad, pad + s):
            draw.line((at - lean, edge - reach, at + lean, edge + reach), fill=(38, 30, 32, 255), width=thread)
            draw.line((edge - reach, at + lean, edge + reach, at - lean), fill=(38, 30, 32, 255), width=thread)
    image = image.rotate(angle, Image.BICUBIC)
    return image.resize((full // BIG, full // BIG), Image.LANCZOS)


def sewn(figure, patches):
    alpha = figure.getchannel('A')
    layer = Image.new('RGBA', figure.size, (0, 0, 0, 0))
    for x, y, size, angle in patches:
        piece = patch(size, angle)
        layer.alpha_composite(piece, (x - piece.width // 2, y - piece.height // 2))
    shade = Image.new('RGBA', figure.size, (30, 45, 25, 0))
    shade.putalpha(layer.getchannel('A').filter(ImageFilter.GaussianBlur(5)).point(lambda v: v // 2))
    figure.alpha_composite(ImageChops.offset(shade, 3, 5))
    figure.alpha_composite(layer)
    # Nothing beyond the clay: a patch at the edge follows the body.
    figure.putalpha(ImageChops.darker(figure.getchannel('A'), alpha))
    return figure


for name, figures in FIGURES.items():
    for pose, suffix in ((2, ''), (3, '-attack')):
        sheet = Image.new('RGBA', (CELL * 2, CELL * 2), (0, 0, 0, 0))
        for index, figure in enumerate(figures):
            at = figure[1]
            source = Image.open(f'{SOURCE}{figure[0]}{suffix}.webp').convert('RGBA')
            x, y = at % 2 * CELL, at // 2 * CELL
            cell = sewn(pale(source.crop((x, y, x + CELL, y + CELL))), figure[pose])
            sheet.paste(cell, (index % 2 * CELL, index // 2 * CELL))
        sheet.save(f'{OUT}/{name}{suffix}.webp', quality=88, method=6, exact=False)
