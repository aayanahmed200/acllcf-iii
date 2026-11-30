from PIL import Image, ImageEnhance, ImageFilter
import os

src = 'assets/campus-aerial.webp'
out = 'public/campus-aerial.webp'

im = Image.open(src).convert('RGB')
w, h = im.size
im = im.resize((int(w * 1.5), int(h * 1.5)), Image.LANCZOS)
im = ImageEnhance.Brightness(im).enhance(1.18)
im = ImageEnhance.Contrast(im).enhance(1.10)
im = ImageEnhance.Color(im).enhance(1.14)
im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=115, threshold=3))
im = im.filter(ImageFilter.GaussianBlur(0.4))
im.save(out, 'WEBP', quality=82, method=6)
print(out, im.size, os.path.getsize(out))
