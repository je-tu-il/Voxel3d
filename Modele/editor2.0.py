import json
import sys
import os

def merge_tjs_to_single_obj(input_files, base_output_name="fichier_combine"):
    # Gérer l'anti-écrasement pour le fichier final
    output_file = f"{base_output_name}.obj"
    counter = 1
    while os.path.exists(output_file):
        output_file = f"{base_output_name}({counter}).obj"
        counter += 1

    vertex_offset = 0  # Crucial : permet de décaler les index des faces pour les meshs suivants
    
    with open(output_file, 'w') as f_out:
        f_out.write(f"# Fichier OBJ combine depuis {len(input_files)} fichiers TJS\n")

        for input_file in input_files:
            try:
                with open(input_file, 'r') as f_in:
                    data = json.load(f_in)
            except (FileNotFoundError, json.JSONDecodeError):
                print(f"❌ Erreur de lecture sur '{input_file}'. Ignoré.")
                continue

            vertices = data.get('vertices', [])
            faces = data.get('faces', [])

            if not vertices or not faces:
                print(f"⚠️ Aucun sommet/face dans '{input_file}'. Ignoré.")
                continue
            
            f_out.write(f"\no {os.path.basename(input_file)}\n") # Crée un sous-objet nommé comme le fichier

            # Écrire les sommets
            for i in range(0, len(vertices), 3):
                f_out.write(f"v {vertices[i]} {vertices[i+1]} {vertices[i+2]}\n")

            # Écrire les faces avec le décalage (vertex_offset)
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
                    v1 = faces[i+1] + 1 + vertex_offset
                    v2 = faces[i+2] + 1 + vertex_offset
                    v3 = faces[i+3] + 1 + vertex_offset
                    f_out.write(f"f {v1} {v2} {v3}\n")
                    step = 4
                else: # Quad
                    v1 = faces[i+1] + 1 + vertex_offset
                    v2 = faces[i+2] + 1 + vertex_offset
                    v3 = faces[i+3] + 1 + vertex_offset
                    v4 = faces[i+4] + 1 + vertex_offset
                    f_out.write(f"f {v1} {v2} {v3} {v4}\n")
                    step = 5
                
                # Sauts
                if hasMaterial: step += 1
                if hasFaceVertexUv: step += (4 if isQuad else 3)
                if hasFaceNormal: step += 1
                if hasFaceVertexNormal: step += (4 if isQuad else 3)
                if hasFaceColor: step += 1
                if hasFaceVertexColor: step += (4 if isQuad else 3)
                
                i += step
            
            # Mettre à jour le décalage pour le prochain fichier
            # On ajoute le nombre de sommets qu'on vient de traiter (len(vertices) / 3)
            num_vertices_added = len(vertices) // 3
            vertex_offset += num_vertices_added
            
            print(f"➕ Fichier '{input_file}' ajouté au modèle combiné.")

    print(f"\n✅ Terminé ! Tous les fichiers ont été fusionnés dans : {output_file}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Utilisation : Glissez-déposez plusieurs fichiers .tjs sur ce script pour les fusionner.")
    else:
        files_to_merge = sys.argv[1:]
        merge_tjs_to_single_obj(files_to_merge)