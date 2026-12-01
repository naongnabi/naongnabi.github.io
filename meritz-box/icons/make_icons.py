#!/usr/bin/env python3
"""메리츠 이미지 보관함 아이콘 생성 (192/512/apple-touch/favicon).

Pillow로 그립니다. 앱 색(메리츠 레드 #D6223C) 위에 흰 '사진 카드' 모양을 올려
이미지 보관함이라는 성격이 한눈에 보이게 했습니다. 가운데 80% 안에만 그림을 두어
maskable 아이콘으로도 잘리지 않습니다.
"""
from PIL import Image, ImageDraw

RED = (214, 34, 60)
RED_DEEP = (174, 23, 48)
WHITE = (255, 255, 255)
CREAM = (255, 247, 244)
SS = 4  # supersampling


def rounded(draw, box, radius, fill):
    draw.rounded_rectangle(box, radius=radius, fill=fill)


def make(size):
    s = size * SS
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # 배경: 라운드 사각형 + 위쪽이 밝은 느낌의 두 겹
    rounded(d, (0, 0, s - 1, s - 1), int(s * 0.22), RED_DEEP)
    rounded(d, (0, 0, s - 1, int(s * 0.86)), int(s * 0.22), RED)

    # 뒤에 살짝 비껴 놓인 카드(쌓여 있는 느낌)
    w = int(s * 0.50)
    h = int(s * 0.60)
    cx, cy = s // 2, int(s * 0.52)
    back = (cx - w // 2 + int(s * 0.055), cy - h // 2 - int(s * 0.045),
            cx + w // 2 + int(s * 0.055), cy + h // 2 - int(s * 0.045))
    rounded(d, back, int(s * 0.075), (255, 214, 208, 210))

    # 앞 카드(흰 사진)
    front = (cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2)
    rounded(d, front, int(s * 0.075), WHITE)

    # 사진 안: 해 + 산
    pad = int(s * 0.055)
    inner = (front[0] + pad, front[1] + pad, front[2] - pad, front[3] - pad)
    sun_r = int(s * 0.030)
    d.ellipse((inner[0] + sun_r, inner[1] + sun_r,
               inner[0] + sun_r * 3, inner[1] + sun_r * 3), fill=RED)

    base = inner[3]
    d.polygon([(inner[0], base),
               (inner[0] + (inner[2] - inner[0]) * 0.42, inner[1] + (base - inner[1]) * 0.40),
               (inner[0] + (inner[2] - inner[0]) * 0.72, base)], fill=(228, 87, 106))
    d.polygon([(inner[0] + (inner[2] - inner[0]) * 0.50, base),
               (inner[0] + (inner[2] - inner[0]) * 0.74, inner[1] + (base - inner[1]) * 0.55),
               (inner[2], base)], fill=RED)

    return img.resize((size, size), Image.LANCZOS)


def main():
    out = __file__.rsplit("/", 1)[0]
    for name, size in [
        ("icon-192.png", 192),
        ("icon-512.png", 512),
        ("apple-touch-icon.png", 180),
        ("favicon.png", 64),
    ]:
        make(size).save(f"{out}/{name}")
        print(name, size)


if __name__ == "__main__":
    main()
