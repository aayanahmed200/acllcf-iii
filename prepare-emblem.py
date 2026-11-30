from PIL import Image

src = Image.open('assets/icon.png').convert('RGBA')
w, h = src.size
out = Image.new('RGBA', (w, h))

low = (72, 120, 172)      # shaded blue for the darkest strokes
high = (219, 236, 252)    # soft white for the highlights

for y in range(h):
    for x in range(w):
        r, g, b, a = src.getpixel((x, y))
        if a == 0:
            continue
        lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
        t = max(0.0, min(1.0, (lum - 0.05) / 0.6))
        out.putpixel((x, y), (
            round(low[0] + (high[0] - low[0]) * t),
            round(low[1] + (high[1] - low[1]) * t),
            round(low[2] + (high[2] - low[2]) * t),
            a,
        ))

out.save('public/emblem.png')
print('public/emblem.png', out.size)
