"""Compile cutouts from the project's Oikia illustrations. Requires Pillow.
Coordinates refer to a 640 × 360 study of each illustration. The master images
are read-only. Polygon masks remove neighboring floor, furniture and walls.
"""

import json
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[2]
from oikia_sources import illustration
output = root / "public/assets/world"
frames = {}
pictures = []


def cut(name, room, contour, *, quad=False):
    points = [tuple(map(int, pair.split(","))) for pair in contour.split()]
    with Image.open(illustration(room)) as master:
        # Sample at double the working resolution before the final reduction.
        sample = master.convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS)
    coords = [(2 * x, 2 * y) for x, y in points]
    if quad:
        # Corners listed TL, BL, BR, TR. Remove the concept's perspective
        # before fitting the textile into the walkable plane in Phaser.
        w, h = points[2][0] - points[1][0], points[1][1] - points[0][1]
        sprite = sample.transform(
            (w, h), Image.Transform.QUAD, sum(coords, ()), Image.Resampling.BICUBIC
        ).convert("RGBA")
    else:
        mask = Image.new("L", sample.size)
        pen = ImageDraw.Draw(mask)
        if len(points) == 2:
            pen.rectangle(coords, fill=255)
        else:
            pen.polygon(coords, fill=255)
        sample.putalpha(mask)
        sprite = sample.crop(mask.getbbox())
        sprite.thumbnail(
            ((sprite.width + 1) // 2, (sprite.height + 1) // 2),
            Image.Resampling.LANCZOS,
        )
    pictures.append((name, sprite))


# Textiles and architectural focal points.
cut("rug-entry", "ingresso", "224,219 211,306 427,306 414,219", quad=True)
cut("rug-stairs", "scale", "225,265 223,330 418,330 416,265", quad=True)
cut("rug-night", "notte", "76,185 73,232 616,232 614,185", quad=True)
cut("rug-bath", "bagno1", "247,230 242,297 399,297 397,230", quad=True)
cut("rug-blue", "camera1", "212,183 204,271 437,271 431,183", quad=True)
cut("rug-workout", "camera2", "280,214 275,260 484,260 475,214", quad=True)
cut("rug-mist", "bagno3", "228,180 225,218 341,218 339,180", quad=True)
cut("runner-club", "corridoio", "286,139 264,357 377,357 352,139", quad=True)
cut(
    "portone",
    "ingresso",
    "248,180 249,54 257,33 279,14 305,6 338,6 364,15 382,34 391,53 390,180 374,180 371,168 270,168 268,180",
)
cut(
    "club-door",
    "corridoio",
    "259,125 261,61 274,39 297,25 319,20 347,28 365,42 378,60 378,129 362,129 361,125",
)
cut(
    "bedroom-door",
    "notte",
    "71,264 143,264 143,272 138,273 138,355 75,355 75,273 71,272",
)
cut(
    "painting",
    "salotto",
    "222,94 222,47 229,29 257,10 295,2 333,3 363,13 385,31 390,46 390,94",
)
cut(
    "stairs-case",
    "scale",
    "217,193 216,153 217,103 228,97 238,68 243,0 396,0 400,71 410,97 424,102 424,195",
)
cut(
    "banner",
    "piacere",
    "216,1 426,1 424,38 419,45 421,151 405,157 392,143 365,148 353,143 342,149 297,149 270,143 248,149 233,146 216,155",
)
cut(
    "star-window",
    "notte",
    "80,19 196,19 195,25 190,25 190,120 179,123 172,109 107,109 100,125 84,123 86,26 80,26",
)
cut(
    "day-window",
    "camera1",
    "98,4 199,4 198,12 193,12 193,92 182,96 175,88 120,89 113,98 101,94 103,12 98,12",
)
cut(
    "frost-window",
    "bagno1",
    "251,17 386,17 387,131 391,132 390,150 250,150 249,133 252,132",
)
cut("arched-window", "corridoio", "14,246 14,86 21,59 36,44 48,41 63,49 69,63 69,209")
cut("radiator", "camera1", "123,96 175,96 178,99 176,125 174,129 126,129 123,125")
cut("night-board", "notte", "549,56 632,56 631,119 550,119")
cut("noticeboard", "ingresso", "399,93 490,93 490,149 399,149")
cut(
    "coat-hooks",
    "ingresso",
    "528,62 538,62 538,57 542,57 545,62 618,62 619,78 605,80 609,133 601,141 587,141 580,90 576,136 567,139 554,134 551,108 547,143 538,145 526,136 534,79 528,77",
)
cut(
    "shoes",
    "ingresso",
    "404,152 497,152 497,204 491,207 488,203 413,204 411,207 406,206",
)
cut(
    "umbrella",
    "ingresso",
    "498,199 495,159 502,151 497,135 501,129 507,131 511,150 510,129 515,124 519,128 515,150 521,141 528,141 528,146 522,146 519,155 524,157 523,194 517,200",
)
cut(
    "flower-table",
    "ingresso",
    "30,194 32,145 45,144 40,125 50,115 63,116 74,110 88,117 91,128 106,130 119,127 125,131 124,144 139,145 138,197 130,197 129,180 43,180 40,198",
)
cut("clock-picture", "ingresso", "69,69 116,69 118,115 68,115")
cut(
    "lamp-brass",
    "ingresso",
    "219,40 226,31 229,27 233,32 242,40 238,47 236,62 230,68 224,62 223,48",
)
cut(
    "violet-lamp",
    "corridoio",
    "219,67 216,57 217,47 222,42 220,36 215,39 211,52 207,52 208,38 213,32 221,29 227,35 229,43 235,49 234,60 229,70",
)
cut(
    "mirror-crack",
    "bagno3",
    "245,99 246,27 256,22 267,18 281,9 301,17 315,20 323,27 321,99",
)
cut(
    "mirror-glass",
    "bagno2",
    "147,18 265,18 265,26 261,27 262,79 264,80 264,85 147,85 147,79 151,78 151,26 147,25",
)
cut(
    "bath-towels",
    "bagno1",
    "411,85 502,85 505,93 501,99 497,98 496,134 473,135 471,101 467,101 463,158 428,161 422,155 422,98 413,98",
)
cut(
    "bath-boiler",
    "bagno4",
    "541,0 604,0 606,59 597,68 591,79 580,85 545,85 543,79 578,77 582,66 557,64 550,56 550,24 543,25 539,32 535,29",
)
cut(
    "pipe-valve",
    "bagno4",
    "396,60 396,31 403,23 478,23 487,16 501,15 510,23 534,23 537,16 538,1 546,1 546,20 541,31 512,33 501,40 497,48 491,47 491,40 480,32 410,33 405,39 405,60",
)
cut(
    "shower-curtain",
    "bagno2",
    "454,5 575,5 575,20 568,26 568,180 559,185 546,177 543,183 533,181 529,174 545,101 535,32 458,32 454,24",
)
cut(
    "towel-shelf",
    "bagno4",
    "101,95 104,83 140,82 131,76 136,65 152,61 163,70 162,82 181,82 183,98 180,208 173,210 171,202 110,202 109,211 102,210",
)
cut(
    "laundry",
    "notte",
    "465,104 481,102 484,98 508,101 523,99 533,104 542,106 542,149 534,153 532,166 525,167 522,161 479,161 476,169 469,166 469,154",
)
cut(
    "laundry-basket",
    "bagno3",
    "570,318 568,279 576,266 595,257 609,265 617,280 613,320 605,326 577,324",
)
cut(
    "trophy-shelf",
    "corridoio",
    "79,80 86,80 84,64 90,56 100,58 105,76 112,77 108,58 105,46 111,42 134,41 139,47 136,61 129,66 132,77 145,77 145,59 153,53 162,57 164,78 173,63 181,67 182,88 174,97 167,99 164,91 94,91 91,100 84,98 84,90 77,88",
)
cut(
    "club-board",
    "piacere",
    "105,64 214,64 217,175 209,179 207,164 117,165 113,179 104,178",
)
cut("plan-frame", "piacere", "496,22 600,22 600,98 497,99")
cut(
    "club-bench",
    "corridoio",
    "105,246 113,237 184,234 189,241 193,280 191,294 184,294 181,283 117,283 115,297 107,295",
)
cut(
    "radio",
    "camera2",
    "142,197 144,185 151,184 152,180 171,179 177,184 182,185 182,198 179,202 146,201",
)
cut(
    "weights",
    "camera2",
    "79,217 78,208 84,203 91,203 97,208 108,199 114,202 119,211 117,217 110,219 104,215 99,219 100,225 93,228 86,225 86,219",
)
cut(
    "pack",
    "camera1",
    "439,159 439,139 444,128 450,121 456,120 464,126 471,134 477,151 472,160 449,163",
)
cut(
    "guitar",
    "salotto",
    "208,149 210,137 209,133 215,123 219,118 219,93 217,90 220,82 225,82 227,88 224,95 225,117 232,123 231,131 239,141 237,149 229,154 216,154",
)
cut(
    "desk",
    "camera1",
    "286,98 300,93 305,80 318,68 328,65 338,70 338,78 324,80 315,91 342,95 342,83 374,83 376,97 391,96 394,82 404,84 412,82 420,89 431,87 438,98 437,165 425,167 423,159 352,158 349,176 342,177 341,158 323,159 322,177 315,177 313,156 297,155 297,165 289,164",
)
cut(
    "stove",
    "cucina",
    "196,54 196,45 210,17 237,15 239,0 300,0 302,13 328,14 343,47 343,59 331,63 326,64 324,94 331,104 333,181 213,184 211,123 212,109 224,99 223,61 198,62",
)
cut(
    "counter-food",
    "cucina",
    "405,156 410,149 425,145 442,144 454,150 457,158 573,157 585,193 582,199 578,201 578,243 570,245 568,233 420,235 416,245 409,246 409,200 403,196",
)
cut("blue-cabinet", "cucina", "30,33 109,31 113,38 112,188 29,188")
cut(
    "dining-table",
    "salotto",
    "415,285 418,257 416,231 420,213 418,181 423,151 431,149 436,155 436,175 449,170 450,149 468,150 469,132 497,130 503,134 503,149 527,149 530,174 540,177 543,153 550,151 554,156 558,227 560,287 554,297 550,292 548,272 538,271 538,287 533,290 532,317 525,320 523,295 510,295 510,329 504,335 477,334 473,328 474,294 462,294 461,318 453,320 451,294 443,290 442,270 432,272 431,295 422,300",
)
cut(
    "books",
    "salotto",
    "251,117 267,115 254,102 257,92 268,89 272,80 285,78 296,85 300,100 322,96 334,100 344,94 359,93 369,98 372,108 368,124 365,165 256,167",
)
cut(
    "wardrobe",
    "camera2",
    "92,52 97,47 99,29 107,21 128,18 137,28 144,28 151,20 174,18 181,26 183,46 190,47 185,161 178,169 98,169 94,165",
)
cut(
    "blue-bed",
    "camera1",
    "32,189 35,158 37,87 41,75 49,76 50,83 95,83 99,77 106,80 108,161 111,177 109,200 102,203 100,195 43,196 40,202 32,201",
)
cut(
    "red-bed",
    "camera2",
    "354,99 360,94 366,98 409,98 416,95 420,101 423,163 425,198 418,206 411,203 411,196 365,196 364,203 357,205 354,198",
)
cut(
    "bunk",
    "camera2",
    "454,71 461,74 467,78 530,78 541,71 548,76 553,177 550,182 543,180 540,163 528,163 527,180 519,181 518,165 467,167 466,181 458,182",
)
cut(
    "crate-stack",
    "magazzino",
    "258,52 277,51 277,39 297,38 299,51 315,51 322,61 322,80 261,80",
)
cut(
    "tv",
    "piacere",
    "512,134 526,132 526,103 531,98 571,98 580,102 582,132 595,134 601,140 600,174 594,178 588,175 588,170 524,171 521,179 514,178",
)
cut(
    "records",
    "magazzino",
    "230,287 239,279 247,267 273,268 278,276 286,270 320,268 330,276 346,279 350,255 360,254 367,264 377,269 401,267 410,272 413,285 422,286 419,349 410,352 408,343 244,343 242,353 234,354",
)
cut("cleaning", "scale", "41,55 52,40 52,28 137,27 138,37 135,38 135,157 69,159 43,182")

# Functional fixtures. Use a closed looking glass in the entrance bath so
# the roaming portrait is revealed only by the existing search interaction.
cut(
    "sink-pedestal",
    "bagno1",
    "43,172 55,165 76,163 79,154 86,153 91,162 115,163 117,155 125,155 126,163 148,164 157,173 158,209 151,217 121,220 119,253 123,257 119,264 82,264 80,258 83,251 80,219 53,218 42,208",
)
cut(
    "basin-long",
    "bagno2",
    "94,124 108,108 143,107 149,89 155,89 159,103 174,102 180,94 186,94 190,100 203,97 205,85 211,82 214,88 212,96 228,96 231,89 237,89 240,101 249,100 250,84 259,83 267,94 269,104 275,88 300,87 312,94 310,108 321,111 320,187 314,194 307,193 306,188 110,189 108,195 100,191",
)
cut(
    "basin-slate",
    "bagno3",
    "235,112 249,107 254,104 263,103 271,109 278,105 284,103 291,108 305,107 310,97 318,96 327,102 329,113 333,116 331,138 325,144 325,168 319,173 315,170 315,145 248,146 247,169 241,174 237,170",
)
cut(
    "basin-corner",
    "bagno4",
    "39,209 54,201 61,195 69,195 78,187 83,191 86,181 94,181 101,194 99,255 83,281 71,301 63,300 62,275 41,271 38,254",
)
cut(
    "cistern",
    "bagno1",
    "533,66 537,57 587,55 597,64 594,71 591,73 591,99 584,107 575,109 575,157 585,164 592,178 590,190 583,201 582,220 577,226 558,227 553,221 556,201 546,193 541,180 544,169 552,161 566,158 566,110 539,105 536,99 536,72 533,72",
)
cut(
    "cistern-old",
    "bagno3",
    "48,94 79,91 84,97 80,104 80,116 71,121 69,139 79,143 83,155 80,171 76,177 73,188 59,188 55,181 56,174 50,170 50,155 54,145 63,141 63,121 52,118",
)
cut("shower-tile", "bagno2", "454,5 575,5 575,21 571,23 571,195 453,197")
cut(
    "shower-arch",
    "bagno3",
    "470,199 470,106 477,105 480,80 487,63 502,48 521,40 542,38 560,43 576,54 584,69 585,83 585,200",
)
cut(
    "shower-steel",
    "bagno4",
    "397,82 405,80 409,86 525,85 529,78 536,80 537,224 533,227 401,226",
)
cut(
    "bath-bench",
    "bagno4",
    "550,189 589,187 600,217 610,234 618,236 616,254 625,280 630,297 631,340 625,341 622,315 593,317 591,339 583,341 567,286",
)
cut(
    "nightstand",
    "camera2",
    "305,124 313,124 314,119 321,119 322,110 327,102 333,100 339,106 339,114 336,119 335,122 347,122 349,127 347,162 342,166 337,165 337,160 311,160 310,166 305,164",
)
cut(
    "sofa-red",
    "salotto",
    "17,166 27,143 37,133 57,137 82,139 94,148 97,158 92,191 90,286 84,301 33,307 7,306 10,255",
)
cut(
    "sofa-club",
    "piacere",
    "25,272 30,231 35,202 43,187 53,186 66,192 84,191 93,198 94,267 82,299 35,308 23,302",
)
cut(
    "kitchen-sink",
    "cucina",
    "398,108 419,106 421,98 426,97 428,103 430,89 436,85 442,88 445,98 444,105 452,105 453,96 458,96 460,107 479,108 485,113 484,132 398,134",
)
cut("steel-drawers", "cucina", "113,121 161,120 162,182 157,188 114,187")
cut(
    "storage-shelf",
    "magazzino",
    "247,125 253,120 262,118 264,110 272,106 282,107 289,111 296,108 305,111 307,120 316,123 318,260 310,263 307,257 256,258 253,263 246,259",
)
cut(
    "hall-stool",
    "corridoio",
    "207,181 219,177 229,179 231,185 226,193 229,199 237,204 240,235 236,238 231,218 218,220 217,240 212,242 210,213 207,208 213,202",
)
cut(
    "laptop",
    "salotto",
    "547,65 578,64 580,67 579,83 583,89 582,94 548,94 544,89 549,83",
)
cut(
    "crt-green",
    "magazzino",
    "25,39 31,34 45,33 38,18 40,17 51,32 63,14 65,16 56,32 75,30 81,39 79,65 84,68 85,111 80,118 73,118 71,114 33,115 32,120 27,120 25,115",
)
cut(
    "pot-plant",
    "notte",
    "31,89 40,81 44,83 44,74 52,70 61,79 69,72 75,74 73,87 82,86 87,92 80,104 87,109 84,114 76,114 73,121 66,122 73,132 68,153 63,158 49,158 45,153 40,135 45,128 39,126 33,129 29,121 36,112 28,114 30,105 37,99",
)

# Furnishings and textiles unique to the northern elevation and floor of each model.
cut("range-hood", "cucina", "194,54 193,34 212,14 240,14 240,0 299,0 299,14 326,14 343,33 343,53 338,62 198,62")
cut("glazed-mugs", "cucina", "355,42 360,42 360,31 364,29 375,29 376,34 379,32 388,32 389,25 393,22 404,22 405,28 409,27 417,27 420,31 420,47 355,47")
cut("club-crest", "piacere", "277,0 354,0 353,96 318,116 278,99")
cut("salon-sideboard", "salotto", "41,87 54,85 48,76 44,68 49,63 61,60 77,59 91,63 103,53 105,54 97,67 98,72 92,82 85,86 105,85 105,78 110,75 122,75 129,78 129,86 138,87 137,142 41,142")
cut("workshop-fan", "magazzino", "97,13 104,7 116,5 126,9 134,20 134,30 126,41 122,43 122,58 116,58 115,43 109,42 98,35 94,24")
cut("bedroom-moon", "camera1", "54,18 49,20 46,26 46,30 48,34 53,37 58,37 54,40 47,40 42,37 39,32 39,26 42,21 47,18")
cut("rug-ivory", "camera2", "279,212 276,261 483,261 479,212", quad=True)
cut("rug-blue-bath", "bagno2", "201,210 198,276 352,276 350,210", quad=True)
cut("rug-store", "magazzino", "528,284 540,342 602,342 589,284", quad=True)
cut("rug-steam", "bagno4", "401,239 403,271 506,271 500,239", quad=True)

# A compact variable-size atlas keeps all interiors in one texture.
width = 1024
x = y = row = 1
placements = []
for name, image in sorted(pictures, key=lambda pair: -pair[1].height):
    w, h = image.size
    if x + w + 1 > width:
        x, y, row = 1, y + row + 2, 0
    placements.append((x, y, image))
    frames[name] = {
        "frame": {"x": x, "y": y, "w": w, "h": h},
        "rotated": False,
        "trimmed": False,
        "sourceSize": {"w": w, "h": h},
        "spriteSourceSize": {"x": 0, "y": 0, "w": w, "h": h},
    }
    x += w + 2
    row = max(row, h)
sheet = Image.new("RGBA", (width, y + row + 1))
for x, y, image in placements:
    sheet.paste(image, (x, y))
sheet.save(output / "interiors.png", optimize=True)
(output / "interiors.json").write_text(json.dumps({"frames": frames}, indent=2) + "\n")

# Bake the architectural plane, not the walking surface or the actors.
# Warm pools of light, bounced colour and cast shadows remain one draw call.
import math
import random
from PIL import ImageChops, ImageFilter

rooms = json.loads((root / "content/rooms.json").read_text())
styles = json.loads((root / "content/interiors.json").read_text())
art = dict(pictures)
wall_colors = {
    "ingresso": (213, 183, 141),
    "scale": (188, 166, 135),
    "salotto": (199, 160, 119),
    "cucina": (210, 194, 163),
    "corridoio": (204, 173, 141),
    "piacere": (134, 94, 76),
    "bagno1": (159, 184, 166),
    "bagno2": (208, 190, 154),
    "bagno3": (103, 133, 117),
    "bagno4": (178, 192, 196),
    "magazzino": (153, 139, 112),
    "notte": (173, 162, 151),
    "camera1": (203, 173, 136),
    "camera2": (214, 182, 143),
}


def shift(color, value):
    return tuple(max(0, min(255, round(c + value))) for c in color)


def ellipse_light(image, box, color, blur):
    layer = Image.new("RGBA", image.size)
    ImageDraw.Draw(layer).ellipse(box, fill=color)
    image.alpha_composite(layer.filter(ImageFilter.GaussianBlur(blur)))


def wall_for(name):
    style = styles[name]
    finish = style["finish"]
    w, h = rooms[name]["width"], round(rooms[name]["height"] * 75 / 360)
    color = wall_colors[name]
    rng = random.Random(name)
    wall = Image.new("RGBA", (w, h))
    pen = ImageDraw.Draw(wall)
    for y in range(h):
        pen.line(
            (0, y, w, y),
            fill=shift(color, 8 * math.sin(math.pi * y / h) - 9 * (1 - y / h) ** 8),
        )
    # Non-periodic limewash or stone grain over the full elevation.
    for _ in range(w * h // 11):
        x, y = rng.randrange(w), rng.randrange(h)
        pen.line(
            (x, y, x + rng.choice([0, 1, 2]), y),
            fill=shift(color, rng.choice([-11, -6, 5, 11])),
        )
    if finish in ("ceramic", "mosaic", "slate", "brick", "stone"):
        top = h // 3 if finish in ("ceramic", "mosaic", "slate") else 8
        tw, th = {
            "ceramic": (24, 18),
            "mosaic": (12, 10),
            "slate": (35, 19),
            "brick": (42, 17),
            "stone": (53, 24),
        }[finish]
        for row, y in enumerate(range(top, h, th)):
            offset = tw // 2 * (row % 2) if finish in ("slate", "brick", "stone") else 0
            for x in range(-offset, w, tw):
                c = shift(color, rng.randrange(-19, 12))
                pen.rectangle((x, y, x + tw - 1, y + th - 1), fill=c)
                pen.line(
                    (x, y + th - 1, x + tw - 1, y + th - 1, x + tw - 1, y),
                    fill=shift(c, -25),
                )
                pen.line(
                    (x + 1, y + th - 2, x + 1, y + 1, x + tw - 2, y + 1),
                    fill=shift(c, 13),
                )
                for _ in range(10):
                    u, v = x + rng.randrange(2, tw - 2), y + rng.randrange(2, th - 2)
                    pen.point((u, v), fill=shift(c, rng.choice([-8, 6])))
        if top > 8:
            pen.rectangle((0, top - 5, w, top - 1), fill=shift(color, -44))
            pen.line((0, top - 4, w, top - 4), fill=shift(color, 18))
            for x in range(9, w, 24):
                pen.polygon(
                    [(x - 4, top - 3), (x, top - 6), (x + 4, top - 3), (x, top)],
                    fill="#caab69",
                )
    else:
        wood = (92, 60, 44) if finish == "walnut" else shift(color, -35)
        rail = int(h * 0.72)
        for x in range(-13, w, 57):
            pen.rectangle((x, rail, x + 57, h), fill=wood)
            pen.rectangle(
                (x + 4, rail + 4, x + 53, h - 8), outline=shift(wood, -18), width=2
            )
            pen.line(
                (x + 6, h - 9, x + 6, rail + 6, x + 51, rail + 6), fill=shift(wood, 15)
            )
        pen.rectangle((0, rail - 2, w, rail + 1), fill=shift(wood, -24))
        pen.line((0, rail - 3, w, rail - 3), fill=shift(color, 10))
        if finish == "stars":
            for x in range(17, w, 33):
                y = rng.randrange(16, rail - 11)
                r = rng.choice([2, 3, 4])
                pen.polygon(
                    [
                        (x, y - r),
                        (x + 1, y - 1),
                        (x + r, y),
                        (x + 1, y + 1),
                        (x, y + r),
                        (x - 1, y + 1),
                        (x - r, y),
                        (x - 1, y - 1),
                    ],
                    fill=rng.choice(["#bc944e", "#788498"]),
                )
    for y, tone in [
        (0, -89),
        (2, -70),
        (5, -24),
        (7, 8),
        (h - 9, -27),
        (h - 7, -62),
        (h - 5, -43),
        (h - 2, -83),
    ]:
        pen.rectangle((0, y, w, y + 1), fill=shift(color, tone))
    for key, cx, baseline, width in style["wall"]:
        obj = art[key]
        height = round(width * obj.height / obj.width)
        obj = obj.resize((width, height), Image.Resampling.LANCZOS)
        x, y = round(cx * w - width / 2), round(baseline * h - height)
        if "lamp" in key:
            ellipse_light(
                wall,
                (x - 26, y - 19, x + width + 26, y + height + 15),
                (255, 212, 129, 105),
                12,
            )
        shadow = Image.new("RGBA", obj.size, (36, 25, 26))
        shadow.putalpha(obj.getchannel("A").point(lambda a: a // 3))
        wall.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(1)), (x + 3, y + 3))
        wall.alpha_composite(obj, (x, y))
    return wall


wall_sheet = Image.new(
    "RGB", (max(r["width"] for r in rooms.values()), sum(round(r["height"] * 75 / 360) + 2 for r in rooms.values()))
)
wall_frames = {}
y = 0
for name in rooms:
    panel = wall_for(name)
    w, h = panel.size
    wall_sheet.paste(panel, (0, y))
    wall_frames[name] = {
        "frame": {"x": 0, "y": y, "w": w, "h": h},
        "rotated": False,
        "trimmed": False,
        "sourceSize": {"w": w, "h": h},
        "spriteSourceSize": {"x": 0, "y": 0, "w": w, "h": h},
    }
    y += h + 2
wall_sheet.save(output / "facades.webp", quality=90, method=6)
(output / "facades.json").write_text(
    json.dumps({"frames": wall_frames}, indent=2) + "\n"
)

# Single translucent texture per cast-light effect. Panes stay soft on a 640px view.
light = Image.new("RGBA", (176, 138))
d = ImageDraw.Draw(light)
for row in range(2):
    for col in range(3):
        x = 9 + col * 32 + row * 19
        y = 8 + row * 48
        d.polygon(
            [(x, y), (x + 28, y), (x + 45, y + 43), (x + 17, y + 43)],
            fill=(255, 225, 164, 92 - row * 18),
        )
light = light.filter(ImageFilter.GaussianBlur(2))
alpha = light.getchannel("A")
for y in range(light.height):
    for x in range(light.width):
        alpha.putpixel((x, y), round(alpha.getpixel((x, y)) * (1 - y / light.height)))
light.putalpha(alpha)
light.save(output / "window-light.png")

# Low-frequency ambient occlusion and light falloff span the room rather than
# repeating at the floor tile interval. One translucent quarter-scale atlas.
shade_atlas = Image.new(
    "RGBA",
    (
        max(r["width"] for r in rooms.values()) // 4,
        sum(
            (r["height"] - round(r["height"] * 75 / 360)) // 4 + 2
            for r in rooms.values()
        ),
    ),
)
shade_frames = {}
y = 0
for name, r in rooms.items():
    top = round(r["height"] * 75 / 360)
    w, h = r["width"] // 4, (r["height"] - top) // 4
    shade = Image.new("RGBA", (w, h))
    for j in range(h):
        for i in range(w):
            corner = min(i, w - i - 1)
            px, py = i * 4, (j * 4 + top)
            darkness = (
                13
                + 31 * math.exp(-j / 9)
                + 25 * math.exp(-corner / 9)
                + 20 * math.exp(-(h - j - 1) / 8)
            )
            darkness += 7 * math.sin(3 * math.pi * i / w + 1.6 * j / h)
            shade.putpixel((i, j), (52, 38, 38, round(darkness)))
    for key, cx, baseline, width in styles[name]["wall"]:
        if "window" in key or "lamp" in key:
            x = cx * w
            ellipse_light(
                shade,
                (x - 8, -9, x + 27, 35),
                (255, 224, 171, 45) if key != "star-window" else (161, 195, 231, 52),
                8,
            )
    shade_atlas.paste(shade, (0, y))
    shade_frames[name] = {
        "frame": {"x": 0, "y": y, "w": w, "h": h},
        "rotated": False,
        "trimmed": False,
        "sourceSize": {"w": w, "h": h},
        "spriteSourceSize": {"x": 0, "y": 0, "w": w, "h": h},
    }
    y += h + 2
shade_atlas.save(output / "ambient.png", optimize=True)
(output / "ambient.json").write_text(
    json.dumps({"frames": shade_frames}, indent=2) + "\n"
)

# A small editorial crop accompanies each exploration panel. Do not expose a
# concealed portrait, clue text, or the inside of a still undiscovered room.
studies = {
    "ingresso": (17, 103, 140, 196),
    "scale": (206, 70, 424, 199),
    "salotto": (218, 0, 390, 95),
    "cucina": (197, 43, 339, 128),
    "corridoio": (74, 40, 186, 100),
    "piacere": (235, 20, 401, 138),
    "bagno1": (412, 85, 503, 158),
    "bagno2": (144, 78, 308, 148),
    "bagno3": (463, 36, 590, 133),
    "bagno4": (396, 0, 605, 91),
    "magazzino": (237, 117, 322, 211),
    "notte": (383, 18, 499, 116),
    "camera1": (289, 70, 437, 164),
    "camera2": (60, 175, 201, 245),
}
(out_studies := output / "studies").mkdir(exist_ok=True)
for room, (left, top, right, bottom) in studies.items():
    with Image.open(illustration(room)) as master:
        sw, sh = master.size
        bounds = (
            round(left * sw / 640),
            round(top * sh / 360),
            round(right * sw / 640),
            round(bottom * sh / 360),
        )
        study = master.convert("RGB").crop(bounds)
        study.thumbnail((540, 300), Image.Resampling.LANCZOS)
        study.save(out_studies / (room + ".webp"), quality=86, method=6)
