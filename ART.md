# Sprite sources

The original PNGs in public/sprites are project-supplied. Source files double as runtime assets. The five atlases use row-major frame keys, source rectangles and normalized pivots.

| File | Pixels | Bytes | Anchor |
|---|---|---:|---|
| hero-sheet.png | 256 × 192 | 22270 | bottom center |
| boss-leviathan.png | 384 × 192 | 43662 | center |
| hero-portraits.png | 256 × 64 | 7388 | center |
| ui-pack.png | 144 × 96 | 8250 | center, first frame sliced at 12px |
| props-pack.png | 192 × 48 | 4629 | center |
| citadel-bg.png | 640 × 360 | 42999 | single full scene |

The atlas loader checks bounds and image decoding. The alternate renderer uses a 12-color indexed palette, stepped silhouettes, an articulated scarf, boss tendrils and orbiting rings. Pixel-anims timing and sampling were adapted to the requested interactive TypeScript engine instead of shipping a standalone looping HTML animation.

Canva generated media MAHdl4B6p1s for the share banner. The connector exposed its 200 × 100 thumbnail. The local 1200 × 600 PNG is a nearest-neighbor 6× export. Replace with a full-resolution export under the same name for finer social-preview text.
