# CLAUDE.md — Gus&Co

## Projet

Site vitrine de **Gus&Co**, marque de streetwear indépendante. Slogan : « Shine like a star, live with your HEART. »
En ligne : https://gus-and-co.com · Instagram : https://www.instagram.com/gusandcobrand/

- Marque française créée par Augustin en 2025 (ne pas publier d'autres informations personnelles : ville, etc.).
- Produit actuel : **Le Bonnet**, 20,00 €, taille unique, 2 coloris, 50 % laine / 50 % acrylique anti-boulochage, fabriqué en Chine.
- Livraison avec suivi ; délais et tarifs affichés sur Shopify. Retours : 14 jours, via Instagram. Contact : Instagram uniquement.
- Le site ne vend pas directement : « Acheter » renvoie vers la boutique Shopify, un produit par coloris :
  `https://drgj8a-g1.myshopify.com/products/bonnet-blanc-noir` (Blanc / Noir) et `…/products/bonnet-noir-et-blanc` (Noir / Blanc).
- Une seule personne maintient le site. **Il est en production : `main` = ce qui est en ligne.**
- **La v3 doit apparaître le 1er décembre 2026 à 20 h** (heure de Paris), avec le drop des bonnets : publiée à l'avance, elle se dévoile toute seule (voir « Drop et écran d'attente »). Tant que `feat/redesign-v3` n'est pas fusionnée, c'est la v2 qui apparaîtrait.

## Stack

- HTML / CSS / JS natifs, **sans build ni npm**.
- Aucune bibliothèque JS : `assets/js/main.js` gère l'en-tête de l'accueil, les apparitions, le film, le sélecteur de coloris et la visionneuse photo.
- Google Fonts : Playfair Display (titres) et Space Grotesk (texte, infos), les polices d'origine du site. Logo : `assets/img/brand/logo-wordmark.svg` (à empattements).

## Structure

```
index.html                     Accueil (paysage, duos, 2 coloris, trio, film, manifeste, infos)
produits.html                  Bonnets (bandeau paysage + 2 coloris)
product-bonnet.html            Fiche produit (galerie par coloris, panneau fixe, détails dépliables)
histoire.html                  Manifeste d'Augustin + sens de l'emblème et du nom
mentions-legales.html          Mentions légales (obligatoires)
404.html                       Page introuvable (chemins depuis la racine `/`)
sitemap.xml                    Pages à indexer, à compléter à chaque nouvelle page
assets/css/main.css            Styles partagés (variables de thème dans :root)
assets/js/main.js              JS partagé : chaque bloc vérifie que ses éléments existent
assets/img/brand/              Logo (SVG, PNG pour les données structurées), emblème, icônes
assets/img/landscapes/         Paysages de montagne, <nom>-<largeur>.jpg
assets/img/products/<produit>/ Photos produit, plus une variante -640 pour srcset
assets/img/og-cover.jpg        Image de partage réseaux sociaux (1200×630)
assets/video/                  Film de la campagne (hero-campaign), film de l'écran d'attente (standby), images d'attente
archive/                       Assets inutilisés conservés, NON publiés
CNAME, google*.html            Domaine personnalisé, vérification Google Search Console
_config.yml                    Config Jekyll de GitHub Pages (fichiers exclus de la publication)
```

Les pages HTML restent à la racine : leurs URL sont publiques (liens partagés, Google). Ne pas les renommer ni les déplacer sans plan de redirection.

## Direction artistique (v3)

- Inspirée des marques de montagne : fond clair, grandes photos bord à bord, paysages et produit en alternance, peu de texte, pas d'effets.
- Paysages en couleur, un peu désaturés (`.scape`) ; produit en noir et blanc (`.bw`). Rouge de la marque en accent discret (`--red`).
- Ne pas copier un site existant (logo, textes, mise en page à l'identique) ; pas de faux montages du bonnet dans un paysage.
- Éviter de répéter une même photo sur une page.

## Drop et écran d'attente

- `assets/js/drop.js`, chargé dans le `<head>` de chaque page, contient **la seule définition de l'heure du drop** (`DROP_AT`).
- Avant cette heure, selon `<html data-standby>` : `screen` (accueil) montre l'écran d'attente ; `redirect` (Bonnets, fiche produit, L'histoire) renvoie vers l'accueil ; sans attribut (mentions légales, 404), la page s'affiche.
- À l'heure du drop, `main.js` retire l'écran d'attente sans recharger la page.
- `?apercu` montre le vrai site avant l'heure (mémorisé pour l'onglet). Sur `localhost`, l'écran d'attente est ignoré ; `?attente` permet de le tester.
- Après le drop : PR de nettoyage (bloc `.standby`, styles, code du compte à rebours, `data-standby`, `standby.mp4`).

## Lancer en local

```bash
python3 -m http.server 8000
```

Puis http://localhost:8000. Après un déplacement de fichiers, recharger sans cache (navigation privée ou Cmd+Shift+R).

## Déploiement

- GitHub Pages, « Deploy from a branch » : `main`, dossier racine. Chaque push sur `main` est en ligne en ~1 min.
- Pages passe par Jekyll : les fichiers et dossiers commençant par `_` ou `.` ne sont pas publiés, ni ceux listés dans `exclude` de `_config.yml`. **Tout nouveau fichier interne (docs, scripts) doit y être ajouté.**
- GitHub Pages est sensible à la casse, macOS non : noms en minuscules, chemins identiques à la casse près.
- DNS et proxy Cloudflare (enregistrements A vers GitHub). Si des assets sont renommés ou supprimés : purger le cache Cloudflare après la mise en ligne.
- Pas d'environnement de préproduction : tout se vérifie en local avant le merge.

## Conventions

- Noms de fichiers : anglais, minuscules, kebab-case. Photos : `assets/img/products/<produit>/<produit>-<description>.jpeg`.
- Chemins relatifs sans `/` initial (`assets/css/main.css`), sauf dans `404.html`, servie à n'importe quelle adresse.
- Tout le CSS dans `main.css` ; pas de `<style>` ni d'attribut `style` dans les pages.
- Les liens vers `main.css`, `main.js` et `drop.js` portent un numéro de version (`?v=3.0.2`) : le changer dans les 6 pages (404 comprise) à chaque modification de ces fichiers, sinon navigateurs et Cloudflare peuvent servir l'ancienne version jusqu'à 10 min.
- JS : un seul `main.js`, sans dépendance ; tout bloc propre à une page commence par vérifier que ses éléments existent.
- En-tête et pied de page sont copiés dans chaque page : toute modification doit être reportée dans les 6 pages.
- Si une bibliothèque CDN devient nécessaire : version exacte, jamais `latest`.
- Textes : courts et factuels, sans formules creuses (« Pas X. Pas Y. Z. ») ; ne jamais inventer un fait (matière, délai, origine).
- Un fait inconnu s'écrit `<mark class="todo">[À compléter : …]</mark>` (surligné en jaune). **Aucune page contenant `class="todo"` ne part en production** : vérifier avec `grep -rn 'class="todo"' *.html`.
- Images : **retirer les métadonnées EXIF (GPS) avant tout commit** ; viser ≤ 1600 px de large et < 300 Ko ; `alt` descriptif en français.
- Contenu du site en français ; code, noms de fichiers et messages de commit en anglais.

## Git

- Jamais de travail direct sur `main`. Une branche par sujet : `feat/…`, `fix/…`, `chore/…`, `docs/…`.
- Commits petits et atomiques, format Conventional Commits : `feat:`, `fix:`, `refactor:`, `perf:`, `style:`, `docs:`, `chore:`.
- Déplacer les fichiers avec `git mv` pour garder l'historique.
- Fusion vers `main` par Pull Request (checklist dans `.github/pull_request_template.md`), méthode « Rebase and merge ».
- Un tag par version du site : `vMAJEUR.MINEUR.CORRECTIF` (`v1.1.0` = nouveau produit ou fonctionnalité, `v1.0.1` = correction).
- Jamais de secrets (clés API, tokens, `.env`) dans le dépôt.

## Règles de travail avec Claude

- Répondre en français.
- Avancer étape par étape ; résumer à la fin de chaque étape et attendre le feu vert.
- Aucune modification, aucun déplacement ni aucune suppression de fichier sans plan écrit validé.
- Une réorganisation ne doit changer ni le rendu ni le comportement du site. En cas de doute sur un fichier (utilisé ou non), demander.
- Ne jamais pousser, merger ni mettre en production sans demande explicite.
- Décision structurante (framework, build, hébergement) : proposer 2-3 options avec avantages et inconvénients, laisser choisir.
- Signaler immédiatement tout secret repéré dans le dépôt ou son historique.
- Nouvelle fonctionnalité : reformuler et poser les questions → plan court (fichiers, approche, risques) et accord → branche `feat/<nom>`, commits atomiques → test local et explication pour vérifier → message de PR, puis feu vert avant tout merge.

## Points connus (novembre 2026)

- Mentions légales incomplètes : l'éditeur du site (nom, statut, adresse, SIRET, contact, directeur de la publication) n'y figure pas encore, à la demande du propriétaire. C'est une obligation légale en France : à compléter dès que possible.
- `emblem.png` a été extrait du visuel « Identité de marque » (traits rouges retirés) : le remplacer par le fichier source (SVG) dès que possible.
- Identité : étoile = « Shine like a star », cœur = « Live with your heart », Gus = surnom d'Augustin, &Co = « compagnie » (toutes les personnes qui ont participé). Couleur d'accent des visuels : rouge. Le ® ne s'affiche que si la marque est déposée (non confirmé).
- Les films de campagne viennent d'Instagram (recompressés, carton final coupé, bande-son retirée car la musique Instagram n'est pas utilisable sur le site) : à remplacer par les fichiers originaux du créateur. Fichiers bruts à déposer dans `assets/_inbox/` (ignoré par Git et non publié).
- Paysages 5717 et 5718 fournis en petit format : demander les originaux. Aucune photo du bonnet en montagne pour l'instant.
- Pas de WebP (seulement JPEG + `srcset`).
- Polices chargées depuis Google Fonts (adresse IP transmise à Google) : les héberger sur le site serait préférable pour le RGPD.
- Conditions de vente introuvables aux adresses habituelles de la boutique Shopify (`/policies/…`, 404 le 29 novembre 2026).