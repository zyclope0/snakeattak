"""Thème de Noël (Web, décembre 2026) : pose un bonnet sur chaque tête du Roi Serpent.

Les planches d'origine ne sont pas touchées ; ce script écrit des copies « -noel ».
Usage : python scripts/noel/bonnets.py scripts/noel/bonnet.webp
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'src/assets/illustrated'
HOME = ROOT / 'src/assets/home'

# La tête du milieu touche le haut de la case : le roi est réduit autour de ses pieds
# (x 768, y 479), qui restent sur leur ombre, pour loger le bonnet sous le bord.
SCALE, PIVOT = 0.93, (768, 479)
# (centre x, bas du bord blanc y, largeur, rotation°) par tête, en pixels de la planche 1024.
HEADS = {
    'serpents-roi-volant': [(622, 162, 78, 12), (800, 54, 80, -6), (938, 140, 72, 10)],
    'serpents-roi-volant-attack': [(624, 162, 78, 12), (802, 56, 80, -6), (950, 144, 72, 10)],
}

# Même chose sur l'image de l'accueil (609 × 462 px).
ANTRE = [(347, 228, 44, 12), (450, 166, 50, -4), (524, 214, 41, 10)]


def clean_hat(path: str) -> Image.Image:
    hat = Image.open(path).convert('RGBA')
    # Le générateur ajoute un halo semi-transparent : on garde la matière, bord adouci d'un pixel.
    alpha = hat.getchannel('A').point(lambda v: 255 if v > 200 else 0).filter(ImageFilter.GaussianBlur(1.5))
    hat.putalpha(alpha)
    return hat.crop(alpha.getbbox())


def main(hat_path: str) -> None:
    hat = clean_hat(hat_path)
    for name, heads in HEADS.items():
        sheet = Image.open(ART / f'{name}.webp').convert('RGBA')
        king = sheet.crop((512, 0, 1024, 512))
        king = king.resize((round(512 * SCALE), round(512 * SCALE)), Image.LANCZOS)
        sheet.paste((0, 0, 0, 0), (512, 0, 1024, 512))
        px, py = PIVOT
        sheet.alpha_composite(king, (round(px - (px - 512) * SCALE), round(py - py * SCALE)))
        for cx, bottom, width, angle in heads:
            cx, bottom, width = round(px + (cx - px) * SCALE), round(py - (py - bottom) * SCALE), round(width * SCALE)
            h = hat.resize((width, round(hat.height * width / hat.width)), Image.LANCZOS)
            h = h.rotate(angle, resample=Image.BICUBIC, expand=True)
            assert bottom - h.height >= 0, f'{name} : bonnet coupé en haut'
            sheet.alpha_composite(h, (cx - h.width // 2, bottom - h.height))
        out = ART / f'{name}-noel.webp'
        sheet.save(out, 'WEBP', quality=90, method=6)
        print(out.relative_to(ROOT))
    # Le roi de l'accueil (clairiere-antre, fait par build-home-scene.py), mêmes têtes à l'échelle.
    antre = Image.open(HOME / 'clairiere-antre.webp').convert('RGBA')
    for cx, bottom, width, angle in ANTRE:
        h = hat.resize((width, round(hat.height * width / hat.width)), Image.LANCZOS)
        h = h.rotate(angle, resample=Image.BICUBIC, expand=True)
        antre.alpha_composite(h, (cx - h.width // 2, bottom - h.height))
    antre.save(HOME / 'clairiere-antre-noel.webp', 'WEBP', quality=86, method=6)
    print((HOME / 'clairiere-antre-noel.webp').relative_to(ROOT))


if __name__ == '__main__':
    main(sys.argv[1])
