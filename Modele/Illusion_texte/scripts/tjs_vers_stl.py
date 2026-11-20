"""Convertit la geometrie JSON Three.js historique (.tjs) en STL binaire.
Usage: python tjs_vers_stl.py fichier.tjs [-o fichier.stl] [--scale 1]
Bibliotheque standard Python uniquement. Les unites du fichier sont conservees.
"""
import argparse
import json
import math
import os
from pathlib import Path
import struct
import tempfile


def read_geometry(source, factor=1.0):
    data = json.loads(Path(source).read_text(encoding="utf-8-sig"))
    if not isinstance(data, dict) or not all(k in data for k in ("vertices", "faces")):
        raise ValueError("Format attendu: geometrie Three.js historique avec vertices et faces.")
    scale = float(data.get("scale", 1))
    if not math.isfinite(scale) or scale <= 0 or not math.isfinite(factor) or factor <= 0:
        raise ValueError("Les echelles doivent etre positives et finies.")
    values = data["vertices"]
    if not values or len(values) % 3:
        raise ValueError("Liste de sommets incomplete.")
    vertices = [tuple(float(v) * factor / scale for v in values[i:i+3])
                for i in range(0, len(values), 3)]
    if not all(math.isfinite(v) for point in vertices for v in point):
        raise ValueError("Coordonnees non finies.")
    stream = data["faces"]
    uv_layers = sum(bool(layer) for layer in data.get("uvs", []))
    offset = 0
    triangles = []
    while offset < len(stream):
        flags = stream[offset]
        if type(flags) is not int or not 0 <= flags <= 255:
            raise ValueError("Indicateur de face invalide.")
        offset += 1
        size = 4 if flags & 1 else 3
        indices = stream[offset:offset+size]
        if len(indices) != size or any(type(i) is not int or not 0 <= i < len(vertices) for i in indices):
            raise ValueError("Indices de face invalides.")
        offset += size
        if flags & 2:
            offset += 1
        if flags & 4:
            offset += uv_layers
        if flags & 8:
            offset += uv_layers * size
        if flags & 16:
            offset += 1
        if flags & 32:
            offset += size
        if flags & 64:
            offset += 1
        if flags & 128:
            offset += size
        if offset > len(stream):
            raise ValueError("Attributs de face incomplets.")
        if size == 4:
            a, b, c, d = indices
            triangles.extend(((a, b, d), (b, c, d)))
        else:
            triangles.append(tuple(indices))
    if not triangles:
        raise ValueError("Aucune face.")
    return vertices, triangles


def convert(source, destination, factor=1.0):
    vertices, triangles = read_geometry(source, factor)
    destination = Path(destination)
    if Path(source).resolve() == destination.resolve():
        raise ValueError("La sortie doit etre differente de la source.")
    records = bytearray()
    skipped = 0
    for triangle in triangles:
        a, b, c = [vertices[i] for i in triangle]
        u = [b[i]-a[i] for i in range(3)]
        v = [c[i]-a[i] for i in range(3)]
        normal = (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])
        length = math.hypot(*normal)
        if length == 0:
            skipped += 1
            continue
        records.extend(struct.pack("<12fH", *(n/length for n in normal), *a, *b, *c, 0))
    count = len(records)//50
    if not count:
        raise ValueError("Toutes les faces sont degenerees.")
    with tempfile.NamedTemporaryFile(dir=destination.parent, delete=False) as handle:
        temporary = Path(handle.name)
        handle.write(b"TJS Three.js geometry converted to STL".ljust(80, b" "))
        handle.write(struct.pack("<I", count))
        handle.write(records)
    try:
        os.replace(temporary, destination)
    finally:
        temporary.unlink(missing_ok=True)
    return count, skipped


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("-o", "--output", type=Path)
    parser.add_argument("--scale", type=float, default=1)
    args = parser.parse_args()
    try:
        output = args.output or args.source.with_suffix(".stl")
        count, skipped = convert(args.source, output, args.scale)
    except (OSError, ValueError, KeyError, TypeError, OverflowError, struct.error) as error:
        parser.exit(1, f"Erreur: {error}\n")
    print(f"{output.resolve()} | {count} triangles | {skipped} faces nulles ignorees")


if __name__ == "__main__":
    main()
