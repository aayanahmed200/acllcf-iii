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

box = out.getbbox()
if box:
    pad = round(max(box[2] - box[0], box[3] - box[1]) * 0.06)
    box = (
        max(0, box[0] - pad),
        max(0, box[1] - pad),
        min(w, box[2] + pad),
        min(h, box[3] + pad),
    )
    side = max(box[2] - box[0], box[3] - box[1])
    square = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    cropped = out.crop(box)
    square.alpha_composite(cropped, ((side - cropped.width) // 2, (side - cropped.height) // 2))
    out = square.resize((512, 512), Image.LANCZOS)

out.save('public/emblem.png')
print('public/emblem.png', out.size)
