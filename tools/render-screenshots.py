#!/usr/bin/env python3
"""Render the four screenshots from the same scene constants as
game/snowfield.js: pale matte snow, soft wash stains with clean
edges, footprints and shadows as the only traces, and every
number confined to the bottom strip. Nothing floats over the
playfield."""
import math
import os
from PIL import Image, ImageDraw, ImageFont

W, H, TOP, BOTTOM = 1024, 640, 56, 96
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SERIF_R = "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"
COVER = [(120, 300, 150, 34), (420, 190, 170, 34), (660, 470, 190, 34),
         (250, 500, 130, 30), (820, 300, 34, 150), (520, 380, 34, 130)]
FOOTER = ("40 gardens x 4 winds = 160 levels · 480 medals · "
          "9 warden kinds · bot 160/160 unseen, worst peak 65.9%")
DECISION = ("Sprint the edge free  ·  wash $16, lose the medal  ·  "
            "cedar $22, they sneeze")


def font(size, bold=True):
    return ImageFont.truetype(SERIF if bold else SERIF_R, size)


def wash(img, x, y, facing, arc, rng, hot=False):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    for i in range(5, 0, -1):
        r = rng * (0.82 + i * 0.045)
        a0 = math.degrees(facing - arc)
        a1 = math.degrees(facing + arc)
        colour = (214, 69, 65, int(27 * i)) if hot else (232, 164, 65, int(25 * i))
        d.pieslice([x - r, y + 18 - r, x + r, y + 18 + r], a0, a1, fill=colour)
    img.alpha_composite(overlay)
    d = ImageDraw.Draw(img)
    r = rng * 0.86
    d.arc([x - r, y + 18 - r, x + r, y + 18 + r],
          math.degrees(facing - arc), math.degrees(facing + arc),
          fill=(190, 50, 45) if hot else (196, 128, 40), width=2)
    for s in (-arc, arc):
        pass  # clean edge: arc only, no spoke lines


def prints(d, pts, colour):
    for (x, y, a) in pts:
        for off in (-7, 8):
            px = x + math.cos(a) * off
            py = y + math.sin(a) * off + (5 if off > 0 else 0)
            d.ellipse([px - 7, py - 3.4, px + 7, py + 3.4], fill=colour)


def trail(x, y, a, n, step=26):
    return [(x - math.cos(a) * step * i, y - math.sin(a) * step * i, a)
            for i in range(n)]


def warden(d, x, y, coat, hat, facing):
    d.ellipse([x - 24, y + 30, x + 116, y + 64], fill=(196, 210, 224))
    d.polygon([(x - 37, y + 46), (x - 25, y - 46), (x, y - 57),
               (x + 25, y - 46), (x + 37, y + 46)], fill=coat)
    d.ellipse([x - 20, y - 83, x + 20, y - 43], fill=(242, 201, 160))
    if hat == "wide":
        d.rectangle([x - 35, y - 85, x + 35, y - 74], fill=(35, 35, 46))
    elif hat == "crown":
        d.polygon([(x - 22, y - 79), (x - 11, y - 106), (x, y - 82),
                   (x + 12, y - 108), (x + 23, y - 79)], fill=(29, 29, 43))
    else:
        d.rectangle([x - 18, y - 108, x + 18, y - 79], fill=(35, 35, 46))
    d.ellipse([x - 23, y - 52, x + 23, y - 33], fill=(244, 247, 250))
    nx, ny = x + math.cos(facing) * 27, y - 60 + math.sin(facing) * 11
    d.ellipse([nx - 7, ny - 7, nx + 7, ny + 7], fill=(192, 57, 43))


def hedge(d, x, y, w, h):
    d.ellipse([x, y + h - 4, x + w + 24, y + h + 16], fill=(196, 210, 224))
    d.rounded_rectangle([x, y, x + w, y + h], 16, fill=(46, 93, 75))
    d.rounded_rectangle([x + 4, y - 7, x + w - 4, y + 9], 8, fill=(255, 255, 255))


def scene(wardens, player, plume_dir, headline, numbers):
    img = Image.new("RGBA", (W, H), (238, 242, 245, 255))
    d = ImageDraw.Draw(img)
    for i in range(46):
        x, y = (i * 173) % W, TOP + ((i * 97) % (H - TOP - BOTTOM))
        d.ellipse([x - 42, y - 9, x + 42, y + 9], fill=(222, 231, 238))
    for w in wardens:
        wash(img, w[0], w[1], w[4], w[5], w[6], w[7])
    d = ImageDraw.Draw(img)
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for i in range(1, 10):
        f = i / 9
        px = player[0] + plume_dir[0] * 170 * f + math.sin(f * 5) * 14 * f
        py = player[1] + plume_dir[1] * 170 * f + math.cos(f * 4) * 14 * f
        r = 8 + 34 * f
        od.ellipse([px - r, py - r, px + r, py + r],
                   fill=(150, 90, 180, int(52 * (1 - f * 0.7))))
    img.alpha_composite(overlay)
    d = ImageDraw.Draw(img)
    for c in COVER:
        hedge(d, *c)
    d.arc([908, 106, 996, 194], 180, 360, fill=(138, 109, 59), width=7)
    d.line([908, 150, 908, 196], fill=(138, 109, 59), width=7)
    d.line([996, 150, 996, 196], fill=(138, 109, 59), width=7)
    d.ellipse([939, 137, 965, 163], fill=(255, 215, 106))
    for w in wardens:
        prints(d, trail(w[0], w[1] + 30, w[4], 6), (157, 180, 198))
    prints(d, trail(player[0], player[1] + 24, player[2], 8), (127, 166, 184))
    for w in wardens:
        warden(d, w[0], w[1], w[2], w[3], w[4])
    px, py = player[0], player[1]
    d.ellipse([px - 16, py + 20, px + 64, py + 42], fill=(196, 210, 224))
    d.polygon([(px - 23, py + 33), (px, py - 44), (px + 23, py + 33)],
              fill=(14, 124, 123))
    d.ellipse([px - 15, py - 55, px + 15, py - 25], fill=(242, 201, 160))
    d.ellipse([px + 11, py - 15, px + 30, py + 4], fill=(255, 215, 106))
    d.rectangle([0, 0, W, TOP], fill=(23, 32, 43))
    d.text((22, 13), headline, font=font(25), fill=(255, 255, 255))
    d.rectangle([0, H - BOTTOM, W, H], fill=(23, 32, 43))
    d.text((22, H - BOTTOM + 10), DECISION, font=font(19), fill=(255, 215, 106))
    d.text((22, H - BOTTOM + 40), numbers, font=font(16, False),
           fill=(223, 232, 239))
    d.text((22, H - BOTTOM + 66), FOOTER, font=font(14, False),
           fill=(159, 180, 196))
    return img.convert("RGB")


SHOTS = [
    ("1-the-snow-remembers-every-step.png",
     [(330, 250, (122, 46, 53), "tall", 0.5, 0.6, 245, False),
      (620, 360, (39, 65, 86), "wide", 2.7, 0.52, 245, False),
      (830, 235, (29, 29, 43), "crown", 2.65, 0.55, 245, True),
      (480, 470, (49, 87, 44), "wide", -0.6, 0.5, 245, False)],
     (245, 420, -0.5), (0, 1),
     "Cross Sable Vane's wash in 4s or the $500 vial is hers",
     "Level 65 Camphor Garden 17 · North wind, veers to East · purse $84 · peak 41% · the snow is quiet"),
    ("2-the-wind-veers-washes-swing.png",
     [(300, 330, (91, 74, 104), "soft", -0.4, 0.7, 225, False),
      (580, 230, (138, 90, 29), "tall", 1.9, 0.58, 245, True),
      (820, 400, (56, 97, 140), "wide", 3.0, 0.52, 245, False)],
     (455, 395, -0.2), (-1, 0),
     "The wind veers east — every wash swings, your scent goes first",
     "Level 66 Camphor Garden 17 · East wind, veers to South · purse $68 · peak 87% · near miss, she smelled you"),
    ("3-cedar-smoke-they-sneeze.png",
     [(360, 240, (109, 59, 71), "soft", 0.9, 0.75, 245, False),
      (660, 330, (61, 52, 139), "tall", 2.4, 0.55, 245, False),
      (860, 210, (29, 29, 43), "crown", -2.8, 0.6, 245, False)],
     (545, 300, 0.1), (1, 0),
     "Cedar smoke for $22 — they sneeze, and search 2s longer after",
     "Level 67 Camphor Garden 17 · South wind, veers to West · purse $46 · peak 58% · behind the hedge, unseen"),
    ("4-out-unseen.png",
     [(280, 380, (39, 65, 86), "wide", 0.2, 0.52, 245, False),
      (560, 260, (122, 46, 53), "tall", 2.9, 0.6, 245, False),
      (760, 450, (49, 87, 44), "wide", -1.8, 0.5, 245, False)],
     (905, 215, -0.9), (0, -1),
     "Out unseen — only your footprints say you were ever here",
     "Level 68 Camphor Garden 17 · West wind, veers to North · purse $84 · peak 63% · never noticed, third medal"),
]

if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "..", "screenshots")
    os.makedirs(out, exist_ok=True)
    for name, wardens, player, plume, headline, numbers in SHOTS:
        img = scene(wardens, player, plume, headline, numbers)
        path = os.path.join(out, name)
        img.save(path, optimize=True)
        print(name, os.path.getsize(path))
