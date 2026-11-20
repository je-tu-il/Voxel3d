import sys
import os
import trimesh

def convert_file(filepath):
    if not filepath.lower().endswith('.glb'):
        return

    scene = trimesh.load(filepath)
    meshes = []
    
    if isinstance(scene, trimesh.Scene):
        for name, geom in scene.geometry.items():
            # Exclusion de la skybox basée sur ses dimensions
            if max(geom.bounding_box.extents) < 900:
                meshes.append(geom)
        mesh = trimesh.util.concatenate(meshes)
    else:
        mesh = scene

    base_path = os.path.splitext(filepath)[0]
    mesh.export(f"{base_path}_clean.obj")
    mesh.export(f"{base_path}_clean.stl")

if __name__ == "__main__":
    for file_arg in sys.argv[1:]:
        convert_file(file_arg)