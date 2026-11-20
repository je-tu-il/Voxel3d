import json
import sys
import os

def get_unique_filename(base_name):
    """Génère un nom de fichier unique pour éviter d'écraser les existants."""
    output_file = f"{base_name}.obj"
    counter = 1
    while os.path.exists(output_file):
        output_file = f"{base_name}({counter}).obj"
        counter += 1
    return output_file

def convert_tjs_to_obj(input_file):
    base_name = os.path.splitext(input_file)[0]
    output_file = get_unique_filename(base_name)

    try:
        with open(input_file, 'r') as f:
            data = json.load(f)
    except FileNotFoundError:
        print(f"❌ Erreur : Le fichier '{input_file}' est introuvable.")
        return
    except json.JSONDecodeError:
        print(f"❌ Erreur : '{input_file}' n'est pas un fichier JSON valide.")
        return

    vertices = data.get('vertices', [])
    faces = data.get('faces', [])

    if not vertices or not faces:
        print(f"⚠️ Attention : Aucun sommet ou face trouvé dans '{input_file}'. Ignoré.")
        return

    with open(output_file, 'w') as f:
        # Écrire les sommets (X, Y, Z)
        for i in range(0, len(vertices), 3):
            f.write(f"v {vertices[i]} {vertices[i+1]} {vertices[i+2]}\n")

        # Écrire les faces
        i = 0
        while i < len(faces):
            face_type = faces[i]
            
            isQuad = (face_type & 1) == 1
            hasMaterial = (face_type & 2) == 2
            hasFaceVertexUv = (face_type & 8) == 8
            hasFaceNormal = (face_type & 16) == 16
            hasFaceVertexNormal = (face_type & 32) == 32
            hasFaceColor = (face_type & 64) == 64
            hasFaceVertexColor = (face_type & 128) == 128

            if not isQuad: # Triangle
                v1, v2, v3 = faces[i+1]+1, faces[i+2]+1, faces[i+3]+1
                f.write(f"f {v1} {v2} {v3}\n")
                step = 4
            else: # Quad (Carré)
                v1, v2, v3, v4 = faces[i+1]+1, faces[i+2]+1, faces[i+3]+1, faces[i+4]+1
                f.write(f"f {v1} {v2} {v3} {v4}\n")
                step = 5
            
            if hasMaterial: step += 1
            if hasFaceVertexUv: step += (4 if isQuad else 3)
            if hasFaceNormal: step += 1
            if hasFaceVertexNormal: step += (4 if isQuad else 3)
            if hasFaceColor: step += 1
            if hasFaceVertexColor: step += (4 if isQuad else 3)
            
            i += step

    print(f"✅ Succès ! '{input_file}' converti en : {output_file}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Utilisation : Glissez-déposez un ou plusieurs fichiers .tjs sur ce script.")
    else:
        # sys.argv[1:] récupère TOUS les fichiers glissés-déposés
        for file_path in sys.argv[1:]:
            convert_tjs_to_obj(file_path)