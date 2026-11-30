from PIL import Image, ImageFilter, ImageEnhance
import os

BG = '../../.cloud-attachments/a55a26e272da341b4fd60ca0447123035df66accdf0ee70d62df6edf97188154.webp'
EMBLEM = 'public/emblem.png'
NAVY = (6, 24, 43)

os.makedirs('public/icons', exist_ok=True)

# --- Hero: 1600x711 supplied frame, upscaled to a 3200px wide master ---
bg = Image.open(BG).convert('RGB')
w, h = bg.size
target_w = 3200
bg = bg.resize((target_w, round(h * target_w / w)), Image.LANCZOS)
bg = bg.filter(ImageFilter.UnsharpMask(radius=1.3, percent=135, threshold=3))
bg = ImageEnhance.Contrast(bg).enhance(1.07)
bg = ImageEnhance.Color(bg).enhance(1.1)
bg.save('public/campus-aerial.webp', 'WEBP', quality=90, method=6)
print('hero', bg.size, os.path.getsize('public/campus-aerial.webp'))

# --- Open Graph card: 1200x630 crop of the hero with the wordmark area clear ---
og = bg.copy()
og_w, og_h = og.size
ratio = 1200 / 630
crop_h = round(og_w / ratio)
top = max(0, (og_h - crop_h) // 2)
og = og.crop((0, top, og_w, top + crop_h)).resize((1200, 630), Image.LANCZOS)
og.save('public/og-image.jpg', 'JPEG', quality=86, optimize=True)
print('og', og.size, os.path.getsize('public/og-image.jpg'))

# --- Icon tiles: navy square with the light emblem ---
mark = Image.open(EMBLEM).convert('RGBA')
bbox = mark.getbbox()
mark = mark.crop(bbox)


def tile(size, pad_ratio):
    canvas = Image.new('RGBA', (size, size), NAVY + (255,))
    inner = round(size * (1 - pad_ratio * 2))
    art = mark.copy()
    art.thumbnail((inner, inner), Image.LANCZOS)
    canvas.alpha_composite(art, ((size - art.width) // 2, (size - art.height) // 2))
    return canvas.convert('RGB')


for size in (192, 512):
    tile(size, 0.06).save(f'public/icons/icon-{size}.png', optimize=True)

tile(180, 0.05).save('public/apple-icon.png', optimize=True)

# favicon.ico with 16/32/48 frames
tile(96, 0.02).save('public/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
print('icons done')
