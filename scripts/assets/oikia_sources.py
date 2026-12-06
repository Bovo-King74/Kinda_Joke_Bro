"""Original illustrations, in their order in the Oikia DOCX."""
from pathlib import Path

MEDIA = Path(__file__).resolve().parents[2] / "docs/source/oikia-media"
ROOM_ORDER = (
    "ingresso", "scale", "salotto", "cucina", "corridoio", "piacere",
    "bagno1", "bagno2", "bagno3", "bagno4", "magazzino", "notte", "camera1", "camera2",
)

def illustration(room):
    return MEDIA / f"image{ROOM_ORDER.index(room) + 2}.png"
