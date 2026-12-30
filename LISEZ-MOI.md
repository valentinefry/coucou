# Éclore, application iPhone

## 1. Remplir ses informations
Ouvre `app.config.json` et remplace :
- `identifiant` : unique et définitif, par exemple `com.tonnom.eclore` (lettres, chiffres, points, tirets)
- `editeur` : ton nom légal, affiché dans la politique de confidentialité
- `contact` : une adresse e-mail dédiée, car elle sera publique

Mets le même identifiant dans `codemagic.yaml` (ligne `bundle_identifier`).

## 2. Mettre le projet sur GitHub
Crée un dépôt sur github.com et envoie tout le contenu de ce dossier, y compris le dossier caché `.github`. GitHub Desktop le fait par glisser-déposer.

**Vérifier la compilation :** onglet Actions, « Vérification iOS », Run workflow. Une coche verte veut dire que le projet se compile. À faire avant de payer Apple.

**Pages publiques :** Settings, Pages, branche `main`, dossier `/docs`. Tu obtiens les deux adresses demandées par Apple : la page d’aide, et `/confidentialite.html`. Ces fichiers sont recréés par `npm run build` : après avoir rempli `app.config.json`, lance cette commande une fois sur un ordinateur (Node 24), ou demande à Claude de le faire, puis renvoie le dossier `docs`.

## 3. S’inscrire chez Apple
developer.apple.com/programs, en tant que particulier. Ton nom légal apparaîtra comme vendeur sur l’App Store.
Puis :
1. Certificates, Identifiers & Profiles, Identifiers : crée l’App ID avec ton identifiant.
2. App Store Connect, Apps, + : crée l’application (iOS, français, ton identifiant). C’est ici que tu sauras si le nom est libre.
3. Utilisateurs et accès, Intégrations : crée une clé API avec le rôle App Manager et télécharge le fichier `.p8` (une seule fois possible). Ne la mets jamais dans GitHub.

## 4. Construire sans Mac avec Codemagic
1. Crée un compte sur codemagic.io et ajoute ton dépôt.
2. Team integrations, Developer Portal : ajoute la clé API sous le nom `cle-apple`.
3. Code signing identities : fais générer un certificat « Apple Distribution », puis récupère le profil App Store de ton identifiant.
4. Lance « iPhone vers TestFlight ». Le build arrive dans App Store Connect, onglet TestFlight.

## 5. Tester sur un vrai iPhone
Installe l’app TestFlight et ajoute-toi comme testeuse interne. Vérifie au moins :
- premier lancement, puis fermeture complète et réouverture : tout est encore là
- une photo depuis la galerie, une autre avec l’appareil photo
- un rappel du matin et un rappel de tâche reçus, puis touchés
- Sauvegarder, Tout effacer, Restaurer
- le mode avion

## 6. Déposer
Copie `store/fiche-app-store.md`, ajoute les images de `store/captures` (1320 x 2868), les deux adresses, réponds aux questions, choisis le build et envoie en vérification.
Pour la distribution en Union européenne, Apple demande si tu es « commerçant » (DSA). Si oui, ton adresse, ton téléphone et ton e-mail sont affichés sur la fiche.

## Modifier l’application
- `src/modeles.js` : objectifs, habitudes et mots proposés au départ
- `src/style.css` : couleurs et mise en page
- `src/app.js` : les écrans. `src/store.js` : les données. `src/native.js` : les rappels
- Pour une mise à jour, augmente `version` dans `app.config.json`

Voir l’application dans un navigateur : `npm ci`, `npm run build`, puis `npx serve www`.
