#!/bin/bash
# ./publier.sh N : met out/defi-N.mp4 seul sur la branche "videos" (remplacée à chaque fois) et affiche son lien public
set -e; cd "$(dirname "$0")"; F="out/defi-$1.mp4"; test -s "$F"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$F" | awk '{exit !($1>60 && $1<90)}'
B=$(git hash-object -w "$F"); T=$(printf '100644 blob %s\tdefi-%s.mp4\n' "$B" "$1" | git mktree); C=$(git commit-tree "$T" -m "Vidéo $1")
git push -q -f origin "$C:refs/heads/videos"
U="https://raw.githubusercontent.com/Che0GueVara/defi-rythme/$C/defi-$1.mp4"
for i in 1 2 3 4 5 6; do curl -sfIL -m 30 "$U" >/dev/null && { echo "$U"; exit 0; }; sleep 5; done; echo "lien inaccessible" >&2; exit 1
