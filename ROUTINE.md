# Routine d'une publication (compte TikTok Moutarde, 4 par jour)

Créneaux, heure d'Espagne (Europe/Madrid) : `AAAA-MM-JJ-12`, `-16`, `-19` et `-21` (midi, 16 h, 19 h, 21 h). Un passage démarre environ 12 min avant son créneau.

1. `git pull`. Lire `journal.json`. Si le créneau actuel y est déjà, quel que soit son état : ne rien publier, s'arrêter.
2. S'il existe une entrée `pret`, prendre celle-ci. N° 2 : prendre `videos/defi-2.mp4`, le copier dans `out/`, légende :
   `Monte le son et joue avec moi. Quel niveau t'a fait craquer ? #defi #rythme #jeu #challenge #pourtoi`
3. Sinon, `node next.js` choisit n, geste et k. Liam veut pousser les yeux (30/12/2026) : 3 vidéos sur 4, la quatrième alterne pieds et mains. Quand le journal compte 56 vidéos à geste unique ou plus, lire d'abord les vues
   (Windsor, `tiktok_organic`, champs `video_caption`, `video_create_datetime`, `video_views_count`, 21 derniers jours), garder les vidéos de plus de 48 h,
   calculer la médiane par geste (#pieds, #mains, #clindoeil) et la passer : `node next.js '{"pieds":…,"mains":…,"yeux":…}'`.
   Si k dépasse le nombre d'accroches (`hooks`) ou de légendes (`caps`) de ce geste dans `daily.js`, en ajouter d'abord 3 nouvelles à la fin de chaque liste
   (français naturel, accroche de 34 caractères maximum, aucune répétition, aucune promesse fausse), puis commit.
4. `node make.js N GESTE K` (environ 90 s, prévoir 10 min de délai). Regarder 4 images de la vidéo : texte lisible, rien de cassé. En cas de défaut, corriger ou s'arrêter.
5. `./publier.sh N` donne le lien public.
6. Écrire l'entrée avec `"etat":"en cours"` et le créneau dans `journal.json`, commit, push sur `main`. **Avant** de publier. Si le push échoue, ne pas publier.
7. Publier UNE fois : `tiktok_organic_create_video_post`, compte `_000WGuxak-3NgJ6FoLLQSKpH2a2xU-p9mE2`, légende de `out/defi-N.txt`, `is_ai_generated: false` (choix de Liam : dessin animé, rien de réaliste).
8. Passer l'état à `poste` (ou `echec`), commit, push. En cas d'erreur ou de doute, ne pas republier : une vidéo en double est pire qu'un créneau vide.

Un seul geste par vidéo (pieds, mains ou yeux), jamais de doigts. Musique toujours créée par `daily.js`, jamais de chanson existante.
Air célèbre : seulement du domaine public, rejoué par nos synthés (`AIRS` dans `daily.js`). Vidéo 6 (yeux) : Grieg, publiée en plus à la demande de Liam le 30/12/2026 ; elle ne compte pour aucun créneau. Vidéo 7 (yeux) : french cancan d'Offenbach, même chose.
