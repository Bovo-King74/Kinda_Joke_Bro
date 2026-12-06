"""Dieci saluti strumentali originali per la Oikia. Uso: python3 scripts/assets/compose-npc.py CARTELLA."""
from argparse import ArgumentParser
from pathlib import Path
import math
import struct
import subprocess

RATE = 24000
# Note MIDI, durata del passo e armoniche: piccole firme diverse anche a volume basso.
SCORES = {
    'goat': ([53, 60, 65], .21, (.8, .24, .12)),
    'tommaso': ([76, 0, 72, 79], .15, (.8, .10, .26)),
    'ori': ([67, 69, 72, 67, 76], .15, (.9, .34, .12)),
    'jb': ([50, 0, 57, 56, 62], .20, (.75, .35, .14)),
    'rebecca': ([81, 76, 78, 74], .18, (1, .08, .03)),
    'pera': ([48, 55, 48, 60], .20, (.8, .30, .30)),
    'baldi': ([62, 65, 64, 69], .17, (.8, .22, .45)),
    'fosca': ([72, 71, 0, 67], .24, (.9, .17, .11)),
    'spirito': ([55, 62, 67, 66, 62], .18, (.8, .12, .06)),
    'creams': ([64, 67, 71, 69, 64], .16, (.8, .38, .20)),
}


def render(folder, actor, score):
    notes, beat, harmonics = score
    samples = bytearray()
    for i, note in enumerate(notes):
        duration = beat * (1.7 if i == len(notes) - 1 else 1)
        for frame in range(round(duration * RATE)):
            t = frame / RATE
            phase = 2 * math.pi * 440 * 2 ** ((note - 69) / 12) * t
            tone = sum(g * math.sin(n * phase) for n, g in enumerate(harmonics, 1))
            envelope = min(1, t / .008, (duration - t) / .04) * math.exp(-3.2 * t)
            samples.extend(struct.pack('<f', .4 * tone * envelope if note else 0))
    path = folder / ('saluto-' + actor)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE),
                    '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-21:TP=-3:LRA=5',
                    '-ar', str(RATE), path.with_suffix('.wav')], input=samples, check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path.with_suffix('.wav'),
                    '-c:a', 'libvorbis', '-q:a', '5', path.with_suffix('.ogg')], check=True)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    folder = parser.parse_args().folder
    folder.mkdir(parents=True, exist_ok=True)
    for actor, score in SCORES.items():
        render(folder, actor, score)
