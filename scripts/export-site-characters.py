"""Portraits of the characters for the website, cut from the game's own sheets.

Reads the cells named in `src/art.ts` (ALLY_ART, ENEMY_ART, RISEN_ART, KING_ART), trims each
figure, centres it on a transparent square and writes `resources/site/personnages/<id>.webp`
and, when the sheet has an attack twin, `<id>-attaque.webp`. Run again when a sheet changes:
`tests/discovery-characters.test.ts` fails if a character of the game has no portrait.

    python scripts/export-site-characters.py [dossier-du-rhinoceros [dossier-des-dessins]]

The optional folder holds the four poses of the rhinoceros snake (`hd/avance.png`, ...) and
the child's drawing (`dessin.png`), published with the parent's consent of 21 December 2026.
The second one holds the child's drawings of the poison, hypnotist and walking snakes.
"""
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'resources/site/personnages'
SIZE = 320
art = (ROOT / 'src/art.ts').read_text(encoding='utf-8')

imports = dict(re.findall(r"import (\w+) from '\./assets/illustrated/([\w-]+\.webp)'", art))
sheets = {}
for block in re.findall(r"\{\s*key: '([\w-]+)',\s*url: ([^,]+),\s*frameWidth: (\d+),\s*frameHeight: (\d+),?(?:\s*attackUrl: ([^,]+),)?", art):
    key, url, width, height, attack = block
    # Christmas sheets are chosen at run time: the site keeps the ordinary figures.
    pick = lambda value: imports[value.split(':')[-1].strip()] if value else None
    url = url.replace('CHRISTMAS ? kingFlyerChristmasUrl : ', '')
    attack = attack.replace('CHRISTMAS ? kingFlyerChristmasAttackUrl : ', '') if attack else ''
    sheets[key] = (pick(url), pick(attack), int(width), int(height))


def cells(table: str):
    body = re.search(table + r"[^=]*= \{(.*?)\n\};", art, re.S).group(1)
    return re.findall(r"(\w+): frame\('([\w-]+)', (\d)\)", body)


def cut(sheet_file: str, frame: int, width: int, height: int) -> Image.Image:
    sheet = Image.open(ROOT / 'src/assets/illustrated' / sheet_file).convert('RGBA')
    x, y = (frame % 2) * width, (frame // 2) * height
    return sheet.crop((x, y, x + width, y + height))


def widest_run(counts: list[int]) -> tuple[int, int]:
    """The longest stretch of filled lines: drops a sword tip spilling from the next cell."""
    best, start = (0, 0), None
    for i, count in enumerate(counts + [0]):
        if count and start is None:
            start = i
        elif not count and start is not None:
            best = max(best, (start, i), key=lambda run: run[1] - run[0])
            start = None
    return best


def square(figure: Image.Image, size: int = SIZE) -> Image.Image:
    mask = figure.getchannel('A').point(lambda a: 255 if a > 24 else 0)
    width, height = mask.size
    pixels = mask.load()
    columns = [sum(pixels[x, y] > 0 for y in range(0, height, 2)) for x in range(width)]
    left, right = widest_run(columns)
    rows = [sum(pixels[x, y] > 0 for x in range(left, right, 2)) for y in range(height)]
    top, bottom = widest_run(rows)
    figure = figure.crop((left, top, right, bottom))
    scale = (size * 0.92) / max(figure.size)
    figure = figure.resize((round(figure.width * scale), round(figure.height * scale)), Image.LANCZOS)
    canvas = Image.new('RGBA', (size, size))
    # Feet on a common line near the bottom, as the figures stand on the board.
    canvas.alpha_composite(figure, ((size - figure.width) // 2, size - figure.height - round(size * 0.04)))
    return canvas


def save(image: Image.Image, name: str):
    image.save(OUT / f'{name}.webp', 'WEBP', quality=82, method=4)


OUT.mkdir(parents=True, exist_ok=True)
written = []
for table, prefix in (('ALLY_ART', ''), ('ENEMY_ART', ''), ('RISEN_ART', 'releve-')):
    for kind, sheet_key, frame in cells(table):
        if kind == 'rhino':
            continue  # Its card shows the four poses below.
        if kind == 'courtHealer' and table == 'ENEMY_ART':
            continue  # Same figure as the plain snake, with a tint: its card shows the plain one.
        base, attack, width, height = sheets[sheet_key]
        save(square(cut(base, int(frame), width, height)), prefix + kind)
        written.append(prefix + kind)
        if attack and not prefix:
            save(square(cut(attack, int(frame), width, height)), kind + '-attaque')
king = re.search(r"KING_ART = frame\('([\w-]+)', (\d)\)", art)
base, attack, width, height = sheets[king.group(1)]
save(square(cut(base, int(king.group(2)), width, height)), 'king')
save(square(cut(attack, int(king.group(2)), width, height)), 'king-attaque')
umbrella_closed = re.search(r"UMBRELLA_CLOSED_ART = frame\('([\w-]+)', (\d)\)", art)
base, _, width, height = sheets[umbrella_closed.group(1)]
save(square(cut(base, int(umbrella_closed.group(2)), width, height)), 'umbrella-attaque')

# Classic Snake is drawn in pieces: a tail, a ring and its head, as on its board.
pieces = ROOT / 'src/assets/illustrated'
head = Image.open(pieces / 'classic-snake-tete.webp').convert('RGBA')
ring = Image.open(pieces / 'classic-snake-anneau.webp').convert('RGBA')
tail = Image.open(pieces / 'classic-snake-queue.webp').convert('RGBA')
body = Image.new('RGBA', (256 * 3, 256))
for x, piece in ((0, tail), (140, ring), (280, head)):
    body.alpha_composite(piece, (x, 0))
save(square(body), 'classicSnake')

if len(sys.argv) > 1:
    rhino = Path(sys.argv[1])
    for pose in ('avance', 'preparation', 'charge', 'morsure'):
        save(square(Image.open(rhino / 'hd' / f'{pose}.png').convert('RGBA'), 480), f'rhino-{pose}')
    drawing = Image.open(rhino / 'dessin.png').convert('RGB')
    drawing.thumbnail((800, 800))
    # A new image without the metadata of the photo.
    Image.frombytes('RGB', drawing.size, drawing.tobytes()).save(OUT / 'rhino-dessin.webp', 'WEBP', quality=80)

# Cut to the snake alone (what is printed on the back shows through), then laid on its belly.
DRAWINGS = {
    'poison': ('04-*', (85, 165, 535, 1440)),
    'hypnotist': ('05-*', (240, 640, 650, 1600)),
    'walker': ('06-*', (95, 455, 560, 1590)),
}
if len(sys.argv) > 2:
    for name, (source, box) in DRAWINGS.items():
        photo = Image.open(next(Path(sys.argv[2]).glob(source))).convert('RGB')
        drawing = photo.crop(box).transpose(Image.Transpose.ROTATE_90)
        drawing.thumbnail((800, 800))
        Image.frombytes('RGB', drawing.size, drawing.tobytes()).save(OUT / f'{name}-dessin.webp', 'WEBP', quality=80)

print(len(list(OUT.glob('*.webp'))), 'portraits in', OUT.relative_to(ROOT))
