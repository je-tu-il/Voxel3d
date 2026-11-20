"""Genere une illusion de deux mots, lisibles depuis deux vues perpendiculaires.
Installation: python -m pip install numpy matplotlib manifold3d trimesh
Exemple: python generer_illusion.py Joueur Vie -o illusion.stl socle
Sans socle: python generer_illusion.py Joueur Vie "non socle"
Les dimensions sont en millimetres. Lire de face a -45 et +45 degres.
Les mots sont repartis en groupes correspondants sur une seule rangee.
Chaque groupe conserve son rapport largeur/hauteur. Les placements X et Y sont independants.
Les volumes sans liaison au socle ou au plan Z=0 sont supprimes, y compris les points et accents flottants.
"""
import argparse
from pathlib import Path
import time
import unicodedata
import numpy as np
from matplotlib.font_manager import FontProperties, findfont
from matplotlib.ft2font import FT2Font
from matplotlib.textpath import TextPath
import manifold3d as md
import trimesh


def text_section(word, font, height):
    word = unicodedata.normalize("NFC", word.strip())
    if not word:
        raise ValueError("Chaque mot doit contenir des caracteres visibles.")
    available = FT2Font(findfont(font)).get_charmap()
    missing = [c for c in word if not c.isspace() and ord(c) not in available]
    if missing:
        raise ValueError(f"Caracteres absents de la police: {missing}")
    cap = TextPath((0, 0), "H", size=100, prop=font).get_extents().height
    scale = height / cap
    sections = []
    cursor = 0.0
    clusters = []
    for char in word:
        if unicodedata.combining(char) and clusters:
            clusters[-1] += char
        else:
            clusters.append(char)
    for cluster in clusters:
        contours = TextPath((0, 0), cluster, size=100, prop=font).to_polygons()
        if not contours:
            raise ValueError("Le texte ne produit aucune forme.")
        glyph = md.CrossSection(contours, md.FillRule.EvenOdd)
        left, bottom, right, top = glyph.bounds()
        # Chaque glyphe touche la ligne de base, sans etirement.
        glyph = glyph.translate((-left, -bottom)).scale((scale, scale))
        sections.append(glyph.translate((cursor, 0)))
        cursor += (right-left)*scale + height*.10
    section = md.CrossSection.batch_boolean(sections, md.OpType.Add)
    left, bottom, right, top = section.bounds()
    return section.translate((-(left+right)/2, 0))



def generate(word_a, word_b, output, height=20, base_height=2, font_path=None, with_base=True):
    if height <= 0 or base_height <= 0 or not np.isfinite([height, base_height]).all():
        raise ValueError("Dimensions positives et finies requises.")
    font = FontProperties(fname=font_path) if font_path else FontProperties(family="DejaVu Sans", weight="bold")
    words = [unicodedata.normalize("NFC", word.strip()) for word in (word_a, word_b)]
    if any(not word or any(c.isspace() for c in word) for word in words):
        raise ValueError("Entrer deux mots non vides, sans espaces internes.")
    # Une lettre accentuee constitue une seule unite.
    units = []
    for word in words:
        clusters = []
        for char in word:
            if unicodedata.combining(char) and clusters:
                clusters[-1] += char
            else:
                clusters.append(char)
        units.append(clusters)
    group_count = min(map(len, units))
    groups = []
    for clusters in units:
        boundaries = [round(i * len(clusters) / group_count) for i in range(group_count+1)]
        groups.append(["".join(clusters[boundaries[i]:boundaries[i+1]])
                       for i in range(group_count)])
    # Chaque paire occupe un seul emplacement sur la diagonale.
    # Plusieurs lettres se superposent en profondeur dans la vue du groupe oppose.
    solids = []
    cursor_x = 0.0
    cursor_y = 0.0
    corners = []
    gap = height * .12

    for group_a, group_b in zip(*groups):
        a = text_section(group_a, font, height)
        b = text_section(group_b, font, height)
        width_a = a.bounds()[2] - a.bounds()[0]
        width_b = b.bounds()[2] - b.bounds()[0]
        solid_a = a.extrude(width_b+2).rotate((90, 0, 0)).translate((0, width_b/2+1, 0))
        solid_b = b.extrude(width_a+2).rotate((90, 0, 90)).translate((-width_a/2-1, 0, 0))
        pair = solid_a ^ solid_b
        if pair.is_empty() or pair.status() != md.Error.NoError:
            raise ValueError(f"Intersection impossible pour {group_a} / {group_b}.")
        center_x = cursor_x + width_a/2
        center_y = cursor_y + width_b/2
        elevation = base_height-.15 if with_base else 0.0
        solids.append(pair.translate((center_x, center_y, elevation)))
        corners.extend([(cursor_x, cursor_y), (cursor_x+width_a, cursor_y),
                        (cursor_x+width_a, cursor_y+width_b), (cursor_x, cursor_y+width_b)])
        cursor_x += width_a + gap
        cursor_y += width_b + gap
    length_x = cursor_x-gap
    length_y = cursor_y-gap
    letters = md.Manifold.batch_boolean(solids, md.OpType.Add)
    result = letters
    if with_base:
        footprint = md.CrossSection.hull_points(corners).offset(2, md.JoinType.Round)
        result = footprint.extrude(base_height) + letters
    # Une composante connexe reposant sur Z=0 est liee au plateau ou au socle.
    # Retirer un volume flottant peut supprimer un point ou un accent.
    pieces = result.decompose()
    grounded = [piece for piece in pieces if piece.bounding_box()[2] <= 1e-6]
    removed = [piece for piece in pieces if piece.bounding_box()[2] > 1e-6]
    if not grounded:
        raise ValueError("Aucun volume ne touche le plan d'impression.")
    result = md.Manifold.batch_boolean(grounded, md.OpType.Add)
    result = result.translate((-length_x/2, -length_y/2, 0)).rotate((0, 0, -45))
    print("Mode: " + ("socle" if with_base else "non socle"))
    print(f"Volumes flottants supprimes: {len(removed)} ({sum(p.volume() for p in removed):.2f} mm3)")
    if removed:
        print("Les points, accents ou fragments isoles correspondants sont supprimes du resultat.")
    print(f"{group_count} groupes alignes: " + " | ".join(f"{a}/{b}" for a,b in zip(*groups)))
    if result.status() != md.Error.NoError:
        raise ValueError("Le volume genere est invalide.")
    mesh = result.to_mesh()
    model = trimesh.Trimesh(mesh.vert_properties[:, :3], mesh.tri_verts, process=True)
    if not model.is_volume:
        raise ValueError("Le maillage ne forme pas un volume ferme.")
    output = Path(output)
    model.export(output, file_type="stl")
    reread = trimesh.load(output, force="mesh")
    if not reread.is_volume:
        raise ValueError("La verification du STL exporte a echoue.")
    components = len(result.decompose())
    print(f"STL: {output.resolve()}")
    print("Dimensions: " + " x ".join(f"{v:.2f}" for v in model.extents) + " mm")
    print(f"Volume ferme, {len(model.faces)} triangles, {components} composante(s).")
    if components > 1:
        print("Plusieurs pieces posees sur le plateau. Les surplombs peuvent necessiter des supports.")
    return model


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mot_a")
    parser.add_argument("mot_b")
    parser.add_argument("-o", "--output", default="illusion.stl")
    parser.add_argument("--height", type=float, default=20)
    parser.add_argument("--base", type=float, default=2)
    parser.add_argument("--font", help="Chemin vers une police TTF ou OTF")
    parser.add_argument("mode", nargs="*", help='socle ou non socle (defaut: socle)')
    args = parser.parse_intermixed_args()
    mode = " ".join(args.mode).lower().strip() or "socle"
    if mode not in ("socle", "non socle"):
        parser.error('Le dernier argument doit etre socle ou "non socle".')
    started = time.perf_counter()
    try:
        generate(args.mot_a, args.mot_b, args.output, args.height, args.base, args.font, with_base=(mode == "socle"))
    except (OSError, ValueError, RuntimeError) as error:
        parser.exit(1, f"Erreur: {error}\n")
    print(f"Calcul et export: {time.perf_counter()-started:.2f} s")


if __name__ == "__main__":
    main()
