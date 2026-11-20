# Illusion de texte 3D

Générateur Python de deux mots lisibles sous deux angles espacés de 90 degrés, et convertisseur du format TJS historique vers STL.

## Organisation

- scripts/ contient le générateur actuel et le convertisseur.
- references/ contient le modèle TJS fourni, sa conversion STL et les vues d'analyse.
- exports/ contient les deux modèles Joueur / Vie actuels.
- apercus/ contient la comparaison des deux vues du modèle actuel.
- archives/ conserve les essais précédents. Le fichier illusion.stl est un export antérieur dont les mots ne sont pas identifiés.

## Installation

Depuis ce dossier, dans PowerShell, installer les dépendances du générateur.

    python -m pip install -r requirements.txt

Le convertisseur TJS utilise uniquement la bibliothèque standard Python.

## Génération

    python scripts/generer_illusion.py Joueur Vie -o exports/Joueur_Vie_socle.stl socle
    python scripts/generer_illusion.py Joueur Vie -o exports/Joueur_Vie_sans_socle.stl "non socle"

Le mode socle est activé par défaut. La forme non socle sans guillemets fonctionne aussi. Les dimensions sont exprimées en millimètres.

Les options --height, --base et --font règlent la hauteur de référence des lettres, l'épaisseur du socle et le chemin d'une police TTF/OTF.

Les groupes conservent leurs proportions. Leurs placements dans les deux directions sont indépendants. Chaque glyphe est posé sur la ligne de base. Les composantes sans contact avec le plan d'impression ou le socle sont supprimées.

## Conversion TJS vers STL

    python scripts/tjs_vers_stl.py references/dual_text_illusion.tjs -o exports/reference_convertie.stl

Le convertisseur conserve les unités et accepte --scale pour changer l'échelle. Il traite les géométries JSON Three.js historiques contenant vertices et faces.

## État et limites connues

Les exports actuels ont été vérifiés comme volumes fermés. Joueur_Vie_socle.stl forme une seule pièce. Joueur_Vie_sans_socle.stl contient six pièces qui touchent toutes le plan Z=0.

Le point du i manque dans Joueur / Vie, car les lettres de l'autre vue ne couvrent pas sa hauteur dans le groupe correspondant. La suppression des zones flottantes peut également retirer des points, des accents ou des fragments selon les mots. Les surplombs peuvent nécessiter des supports. Aucun essai d'impression physique n'a été réalisé.

La conversion du modèle TJS fourni conserve les défauts de fermeture de son maillage source.

Les modèles Stanislas se trouvent dans le dossier parent Modele et les ressources existantes du projet Obj3D.
