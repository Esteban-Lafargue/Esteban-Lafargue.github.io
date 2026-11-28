# Portfolio d'Esteban Lafargue — notes pour Claude

Site statique (HTML/CSS/JS à la main, sans framework) publié par GitHub Pages depuis `main`, à la racine :
https://esteban-lafargue.github.io — dépôt `Esteban-Lafargue/esteban-lafargue.github.io` (ancienne adresse katarn34.github.io, sans redirection).

Esteban est Technical Designer sous Unreal Engine 5 (Montpellier). Il me parle en **français** ;
le site est en **anglais d'abord**, puis traduit en français dans `/fr/` (généré).

> Ce fichier est public (le site sert tout le dépôt). N'y mettre aucune info privée ni détail sous NDA.

## Règles de contenu (non négociables)
- **Aucun chiffre ni fait inventé.** Seulement ce qu'Esteban a confirmé. Dans le doute, demander.
- **WolfPeak Studio est sous NDA :** nom du studio citable, jeu « multijoueur non annoncé ». Illustrations génériques, clairement signalées comme telles.
- Vocabulaire : « refactorisation / refactorisé », jamais « refonte / refondu ». Gameplay Tags = liste UE5, pas « data-driven ».
- Chaîne YouTube : https://youtube.com/@estebanlafargue
- Chiffres validés pour l'accueil : nouvel objet en **< 1 min** sans programmeur · **8 effets** créés sans C++ · **5 outils de debug** IA · **60+ étudiants**. Pitch : « I build gameplay & AI systems Designers can tune without waiting for code. »
- Ton : phrases courtes, concrètes ; un recruteur lit en 30 s.

## Structure
- Pages EN : `index.html` (accueil), `projects/`, `klappen/`, `klappen/building/`, `wolfpeak/`, `flying-ai/`, `abyss/`, `abyss/tdd/` (Technical Design Document d'Abyss, publié le 28 nov. 2026, lien depuis l'entrée de devlog du 24 oct. ; contenu tiré uniquement de `Docs/TDD.md` du projet Abyss), `about/`, `tutorials/`, `contact/`.
- `fr/…` : **généré, ne jamais modifier à la main.**
- `css/style.css` (tokens, nav, nodes Blueprint, rail, cartes, survols), `css/case.css` (études de cas, thèmes `[data-theme]`), `css/home.css` (accueil + page contact).
- `js/main.js` : apparition au scroll, façade YouTube, vidéos au survol, lightbox, **rail d'exécution** (fil à gauche, arrêts sur `.stitle` et `[data-stop]`), formulaire Web3Forms, bouton lecture de la Demo Reel.
- `js/projects.js` + `data/projects.json` : cartes de projets (`data-projects="featured"` avec `data-layout="bento"`, ou `"all"`). Champs : `title, category, period, team, role, pitch, hook, metric, kind, status, url, thumb, hover, featured, hidden` et bloc `fr` pour la traduction. `data-base` = chemin des données/médias, `data-link-base` = chemin des liens (pour rester dans la bonne langue).
- `js/abyss.js` + `data/abyss.json` : feuille de route et devlog d'Abyss.
- Médias : `assets/img/…`, `assets/video/…` (Demo Reel : `assets/video/reel/demo-reel.mp4`), CV EN/FR en PDF **à la racine**, noms courts pour LinkedIn : `Esteban-Lafargue-CV-EN.pdf` et `Esteban-Lafargue-CV-FR.pdf` (https://esteban-lafargue.github.io/Esteban-Lafargue-CV-EN.pdf). Ne pas les renommer ni les déplacer : ces URL sont partagées sur LinkedIn. Pour mettre à jour un CV, remplacer le fichier sous le même nom.

## Workflow obligatoire à chaque modification
1. Modifier les pages **anglaises** (et `data/*.json` si besoin).
2. Si un CSS/JS change : incrémenter `?v=N` dans **toutes** les pages (`grep -rl 'v=115' --include=*.html . | xargs sed -i 's/v=115/v=116/g'`). Version actuelle : **v=115**.
3. Traductions : `python3 tools/build_fr.py` (nécessite `beautifulsoup4`). Il doit afficher **0 missing**. Sinon, ajouter les clés listées dans `tools/i18n/missing.json` dans un fichier `tools/i18n/fr-NN-sujet.json` (clé = HTML interne anglais, espaces normalisés ; valeur = HTML français), puis relancer.
   - Nouvelle page → l'ajouter à `PAGES` dans `tools/build_fr.py`.
4. Vérifier visuellement (bureau 1440 px + mobile 390 px, pas de défilement horizontal) : `python3 -m http.server` puis capture Playwright ou navigateur.
5. Commit + push sur `main`, puis **vérifier le déploiement** : `gh run list -R Esteban-Lafargue/esteban-lafargue.github.io -L 1`. Si GitHub bloque (« in progress deployment », « syncing files »), relancer ou pousser un commit vide.
   - Auteur des commits : Esteban Lafargue <estebanlafargue34@gmail.com>.

## Abyss (routine)
- `python3 tools/sync_abyss.py <chemin vers Plan.md>` régénère les jalons dans `data/abyss.json` (garde le devlog et `milestone_names_fr`).
- Nouvelle entrée de devlog : l'ajouter dans `data/abyss.json` (EN + bloc `fr`), puis lancer `build_fr.py`.

## Médias
- Vidéo web : `ffmpeg -an -vf scale=1280:-2 -c:v libx264 -preset veryfast -crf 25 -pix_fmt yuv420p -movflags +faststart` (garder l'audio pour la Demo Reel : `-c:a aac -b:a 128k`).
- Images : JPG qualité ≈ 84, largeur max 1920 ; PNG pour les graphes Blueprint.
- Sources vidéo de la Demo Reel : `F:\Portfolio\Video Demo Reel` (PC d'Esteban).

## Design
**Mots d'ordre : satisfaisant, agréable et vivant.** Du *gamefeel* / *juice* comme dans un jeu : chaque action (scroll, survol, clic, arrivée sur une section) donne un retour net et plaisant (pop, onde, lueur, léger rebond), sans gêner la lecture. `prefers-reduced-motion` = **mode doux** (choix d'Esteban) : le site reste vivant (fond ralenti, clics, lueurs, son, compteur, fondus), seuls les gros mouvements sont coupés (tilt, rebonds, glissements, particules). Le site doit paraître vivant (fond animé discret : impulsions sur la grille, lueur sous la souris, onde + impulsions au clic sur la grille vide), sans jamais déconcentrer de la lecture. Ex. : le rail s'arrête pile sur son dernier point et chaque point « pop » ; les chiffres clés comptent ; les titres de section « pop ». Effets regroupés en fin de `css/style.css` (« Alive + juice ») et `js/main.js` §9-14.
Effets validés par Esteban (ne pas en ajouter sans son accord ; « c'est un portfolio, pas un jeu ») : cartes de projets inclinées vers la souris + reflet + écrasement au clic (§12) ; transitions entre pages (§13) : View Transitions natives du navigateur, la page part tout de suite (aucune page figée), l'ancienne glisse vers le haut et s'efface, la nouvelle monte, menu et grille fixes, fil de chargement en haut ; repli fondu + fil sur Firefox ; animation d'entrée (§23, publiée le 25 nov. 2026) : écran « Event BeginPlay » une fois par session, titre qui monte mot par mot (le point « pop »), cascade du premier écran, blocs et cartes de projets qui montent au défilement (classe `fx-done` une fois posés pour rendre les transitions de survol) ; impulsion d'exécution sur l'en-tête des nodes au survol, pins de BP_Esteban en cascade ; en-tête vidéo des études de cas (Kläppen, Building System, Flying AI : boucle de gameplay assombrie `.hero-media`, qui s'allume comme un écran puis s'assombrit au défilement, publié le 24 nov. 2026) ; téléchargement du CV = particules + toast « CV acquired ✓ » sous le bouton (§14) ; son « blip » très léger et varié au clic sur la grille (Web Audio, gamme pentatonique) ; **chasse aux bugs** : de petits bugs marchent sur la grille vide et contournent le contenu (jamais sur le texte), l'explosion du clic les corrige aussitôt (flash rouge de breakpoint, éclats, « pop », bulle « BUG_007 · FIXED »), bug critique doré rare (+3), vagues douces sur la grille toutes les 7-13 s avec un motif différent à chaque fois (balayage, onde, losange, scan glitch) ; compteur « Bugs fixed » en toast en haut à droite, visible seulement 2,6 s après chaque bug corrigé (score gardé en sessionStorage). Devlog d'Abyss (28 nov. 2026, validé) : à l'arrivée d'une entrée, une bande de la couleur du projet balaie son titre une fois puis laisse un fin soulignement ; la plus récente porte un badge « New » 14 jours (`js/abyss.js`, `css/case.css`).
**Veille gamefeel (règle pour toute session) :** quand une modification ajoute ou change un élément du site (nouvelle section, page, bouton, carte, formulaire, média…), vérifier s'il gagnerait à avoir du juice cohérent avec les effets existants. Si oui, ne pas l'ajouter soi-même : finir la tâche, puis proposer à Esteban en une ligne l'idée précise et de la confier au fil « Améliorer le gamefeel du portfolio ». Ne proposer que quand c'est vraiment pertinent (pas à chaque modification).
Procédure gamefeel : un effet = un commit, mis en ligne, puis validé ou annulé (`git revert`) par Esteban. Rappeler Ctrl+F5 page par page (GitHub Pages met les pages en cache 10 min).

Univers du CV : fond très sombre, couleurs par section, « pins » et nodes Blueprint, Poppins + JetBrains Mono.
Tout élément cliquable doit le montrer (survol + bouton visible au repos, utile sur mobile). Lien d'évitement « Skip to content » (`.skip`, visible au premier Tab) en tête de chaque page, cible `<main id="main">` (`#top` sur l'accueil). Vidéos YouTube : miniature locale via `data-poster` sur `.yt` (sinon `hqdefault`). Revue UI du 26 nov. 2026 : cibles tactiles ≥ 44 px et texte ≥ 12 px sur mobile ; un seul bouton principal par en-tête d'étude de cas, couleur du projet (`--pc`) ; une info non cliquable n'a jamais l'air d'un bouton (`.card__cta--note`). Vidéos jouables (règle d'Esteban, 28 nov. 2026) : toute vidéo à regarder (avec son ou commandes) doit avoir le gros bouton lecture centré, comme la Demo Reel : il suffit de lui mettre `controls` (sans `muted`), `js/main.js` §8 ajoute le bouton ; vidéos du devlog Abyss : `js/abyss.js`. Illustration de Kläppen (`assets/img/klappen/card-key-art.jpg`) partout où Kläppen est représenté par une image fixe (carte projet, « Next case study », frise Career path) ; les images de gameplay restent pour les vidéos et les systèmes.
Menu identique partout :
Home · Projects · Tutorials · About · Contact · FR · CV.

## Éléments masqués (gel du portfolio, 23 nov. 2026)
Portfolio gelé jusqu'à la candidature Unknown Worlds (15 mars 2027) : pas de nouvelles pages ni améliorations. Rien n'est supprimé, tout est réversible.
- **Mode WIP** : ajouter `?wip` à n'importe quelle URL réaffiche tout ce qui est masqué (contour pointillé orange + badge en bas à gauche) ; reste actif dans l'onglet ; `?wip=0` ou le badge pour sortir. Les visiteurs ne voient rien.
- **Masquer** : attribut `data-wip hidden` sur l'élément (texte de remplacement éventuel : `data-wip-alt`, caché en mode WIP). Projets : `"hidden": true` dans `data/projects.json`. **Réafficher pour de bon** : retirer `hidden` / `"hidden": true`, puis `build_fr.py`.
- Kläppen (`klappen/`) : bloc des 5 systèmes « soon ».
- Kläppen › Building (`klappen/building/`) : titre « Other systems in Kläppen » + les 5 systèmes « soon ».
- Tutorials : carte « Tiered Blueprint workshops · coming soon ».
- Flying AI : **bac à sable EQS** (`#sandbox`, 28 nov. 2026, à tester par Esteban) : vue de dessus d'un étage de EQS_FlyingAvoidance dans le navigateur (`js/eqs-sandbox.js`, chargé seulement sur cette page ; styles `.eqsbox` dans `css/case.css`). Cible et obstacles déplaçables, panneau « Details » (rayon/espacement de grille, distance de départ, rayon du sphere trace, poids des deux scores, intervalle de tick, banking), points filtrés en bleu, notés du rouge au vert, meilleur point entouré, vaisseau qui y vole avec banking. Valeurs réelles reprises de la page : grille 7000/2000, trace 1500, poids ×1 / ×0,5 ; distance de départ et tick = valeurs d'illustration. Idée d'Esteban : des outils dans le portfolio pour que le lecteur « s'amuse » avec ses systèmes (prochaines pistes : créateur d'objet < 1 min, snapping Kläppen).
- Projets (`data/projects.json`, `hidden`) : VR Musée Fabre, Blueprint Conventions, Interim-14, Splashdown, Tiered Blueprint workshops (cartes « coming soon », sans image).
- WolfPeak : tuile « 0 bugs » et paragraphe « No more bugs » (surestimation) ; liste détaillée des ennemis (NDA) ; 2 mentions de l'écran partagé local (NDA).
- **Chantier « niveau gerlogu »** : publié pour les visiteurs le 25 nov. 2026 (validé par Esteban) : accueil, frise « Career path » (`#path`, une ligne neutre pleine largeur par étape, date à gauche, petit fond estompé à droite propre à chaque étape (`assets/img/career/` : graphe Blueprint, pic WolfPeak, BT/EQS, Kläppen, Fairy Tag, bugs pixel), arrêt du rail sur chaque intitulé ; couleurs vert-jaune et nodes centrés abandonnés le 25 nov.) ; Kläppen, WolfPeak, Flying AI : bloc « Project details » (`#details`) (seulement ce qui n'est pas déjà dans les faits du haut ; l'équipe y est, plus de bloc « The team » séparé) ; About › Experience au même format neutre que la frise (`.seq--career`, date à gauche) ; Kläppen : rôles séparés Technical design / Gameplay-UX design (`.roles--split`, l'ancien bloc unique a été retiré).
- **Immersion** (publiée pour les visiteurs le 25 nov. 2026, validée par Esteban ; plus gardée par `html.is-wip`) : `js/main.js` §16 plongée d'Abyss (eau qui s'assombrit, **pesante dès l'arrivée** : `--murk` déjà à 0,3 en haut, au max à mi-page, tension rouge de 20 % à 65 % du défilement, demandé le 26 nov., reflets, neige marine, jauge « Depth », tension au fond : pulsation rouge, son grave) ; §18 ambiance par projet (lucioles Kläppen, nuages Flying AI, neige WolfPeak) ; §20 son d'ambiance synthétisé, coupé par défaut (volumes Kläppen, Flying AI, WolfPeak et clic WolfPeak baissés le 26 nov.), **continu entre les pages** (tant qu'il joue, un lien interne ouvre la page suivante dans un cadre plein écran `.amb-frame` de la page d'origine, qui garde le son ; URL, titre et Retour suivent ; son coupé = navigation normale) ; bouton icône SVG, rond 44 px icône seule sur mobile, s'écarte au défilement vers le bas avec la jauge Depth ; §21-24 direction artistique par projet, clic propre à chaque page (Flying AI : requête EQS + drone ; Abyss : bancs de poissons, scan en haut, sonar rouge en bas ; au fond, une « présence » : jamais de corps ni de déplacement visible, seulement des yeux qui s'ouvrent lentement à un bord, observent, se ferment et réapparaissent ailleurs (son grave du côté où ils sont, fermés si la souris approche) ; le sonar n'en montre qu'un nuage de points flou (la v2 avec corps et membres a été jugée enfantine) ; le scan a un but : codex 3 entrées dans la jauge (banc de poissons en haut, méduses à mi-profondeur, « signal inconnu » = la présence au sonar), sessionStorage `abyss-codex`) (`css/da.css`, chargé seulement sur les pages projet : Abyss eau profonde, Kläppen forêt cozy, Flying AI ciel HUD, WolfPeak glacier ; sans grille ni bugs sur ces pages).
- Conservés volontairement : liens katarn34.itch.io (compte itch toujours actif), système de cartes de compétences WolfPeak.

## En attente (à demander à Esteban)
- Étude de cas **SplashDown** (rôle, équipe, année 2024 ; sources dans `F:\Portfolio\SplashDown`).
- **Abyss** : avancement actuel + capture ou vidéo (la carte d'accueil n'a pas d'image).
- Genre du jeu WolfPeak, si citable sans casser le NDA ; post-mortem WolfPeak.
- Confirmer le nombre d'arbres/rochers de Kläppen (le CV dit « des milliers ») avant de l'afficher.
- Liens blueprintUE (Kläppen : Get Snap Location, Math Function Snapping, Blueprint to HISM, HISM to Blueprint ; graphes Flying AI).
- Mesures de performance Flying AI ; plateformes (Kläppen, Project Defender, casque VR).
- Témoignages ; infos VR Fabre, Interim-14 ; contenu des ateliers Blueprint à paliers.
- Demo Reel v3 : musique libre de droits, rôle d'Esteban par projet, WolfPeak/Abyss, puis la publier sur YouTube (remettre le lecteur YouTube à la place du MP4 si besoin).
- Plus tard : univers visuel propre à chaque projet.
