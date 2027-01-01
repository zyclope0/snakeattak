"""Assemble the Diplodocus and the poison, hypnotist and walking snakes into two game sheets.

Usage: python scripts/assemble-four-creations.py <folder of the eight 512 px cut-outs> <output folder>
Writes diplodocus-serpents.webp and diplodocus-serpents-attack.webp (1024 px, four cells of
512 px). The cut-outs already share one framing per pair; only the faint haze the generator left
around the figures (alpha 7 of 255 at most) is erased, which the older sheets do not have. See
public/assets/illustrated/PROVENANCE-DIPLODOCUS-ET-SERPENTS-2026-12-29.md.
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

source, out = map(Path, sys.argv[1:3])
CELL = 512
FIGURES = ('diplodocus', 'serpent-poison', 'serpent-hypnotiseur', 'serpent-marcheur')

for suffix in ('', '-attack'):
    sheet = Image.new('RGBA', (CELL * 2, CELL * 2), (0, 0, 0, 0))
    for index, name in enumerate(FIGURES):
        cell = Image.open(source / f'{name}{suffix}.png').convert('RGBA')
        assert cell.size == (CELL, CELL), name
        alpha = cell.getchannel('A')
        # The figure and its soft edge: everything within three pixels of a solid one.
        near = alpha.point(lambda v: 255 if v > 60 else 0).filter(ImageFilter.MaxFilter(7))
        lost = ImageChops.multiply(alpha, ImageChops.invert(near)).getextrema()[1]
        assert lost < 16, f'{name}{suffix}: {lost} would erase more than haze'
        cell.putalpha(ImageChops.multiply(alpha, near))
        sheet.paste(cell, (index % 2 * CELL, index // 2 * CELL))
        print(name + suffix, 'haze', lost, 'figure', cell.getchannel('A').getbbox())
    sheet.save(out / f'diplodocus-serpents{suffix}.webp', quality=90, alpha_quality=100, method=6)
