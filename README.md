# Calendrier des dés — V1.3

Application web progressive autonome (PWA), en français. Aucune dépendance externe et aucune base de données distante.

## Mettre en ligne avec GitHub Pages

1. Décompresser le ZIP.
2. Sur GitHub, créer un dépôt dédié, par exemple `calendrier-des-des`. Sur l'offre GitHub Free, utiliser un dépôt public pour activer Pages. Le code sera public.
3. Depuis la page du dépôt, choisir **Add file → Upload files**. Déposer les **fichiers du ZIP**, pas le ZIP lui-même et pas un dossier parent. `index.html`, `sw.js`, `manifest.webmanifest` et les trois PNG doivent être directement à la racine du dépôt. `.nojekyll` est également fourni ; c'est un fichier masqué sur macOS. Il désactive le traitement Jekyll mais n'est pas indispensable pour les fichiers de ce paquet.
4. Valider le dépôt des fichiers (**Commit changes**).
5. Ouvrir **Settings → Pages**, choisir **Deploy from a branch**, puis la branche `main` (ou la branche où sont les fichiers) et le dossier `/ (root)`. Enregistrer.
6. Attendre la publication. Ouvrir l'adresse affichée dans Pages, en HTTPS. Exemple : `https://TON-PSEUDO.github.io/calendrier-des-des/`.

Documentation : https://docs.github.com/fr/pages/quickstart

## Installer sur l'iPhone

1. Ouvrir l'adresse dans Safari avec une connexion Internet.
2. Dans le menu Partager, choisir **Sur l'écran d'accueil**, puis **Ouvrir comme app web** si l'option apparaît, et **Ajouter**.
3. Fermer Safari, ouvrir le calendrier depuis sa nouvelle icône, toujours avec Internet.
4. Dans **Paramètres → Application**, attendre le statut **Disponible hors ligne**. L'application vérifie que les ressources indispensables sont effectivement en cache.
5. Pour tester, passer en mode avion, fermer puis rouvrir l'application depuis l'icône. Les dés, le chronomètre, les sessions, les paramètres et l'historique ne nécessitent pas Internet.

La première ouverture doit être faite en ligne. Le système peut effacer le cache ou les données locales (par exemple en cas de manque d'espace ou lors de la suppression des données web). Une réouverture en ligne peut reconstituer le cache des fichiers, mais pas les parties effacées.

## Récupérer ses parties V1 / V1.1 / V1.2

Exporter une sauvegarde JSON depuis l'ancienne application, conserver le fichier dans Fichiers ou sur le Mac, puis l'importer dans la V1.3 **depuis l'icône installée** via Historique → Sauvegarde → Importer une sauvegarde. Les sauvegardes V1, V1.1 et V1.2 sont migrées automatiquement vers le format 2. Les exports V1.3 ne peuvent plus être ouverts avec les versions précédentes.

Ne pas déposer les sauvegardes JSON contenant les parties dans le dépôt GitHub public. Les fichiers d'application ne contiennent aucune donnée de jeu personnelle. Les résultats restent dans le stockage local du navigateur/de l'application installée ; aucune synchronisation entre appareils n'est incluse.

## Sessions ponctuelles

Sur la page Partie ou Sessions, toucher **Ajouter une session ponctuelle**. Sélectionner une date dans la partie, renseigner éventuellement un nom, la durée demandée (minutes et secondes) et le temps déjà effectué. On peut enregistrer directement la totalité comme effectuée, ou démarrer un chronomètre ensuite. Les sessions sont modifiables ou supprimables pendant la partie, avec confirmation avant suppression. Les parties clôturées restent en lecture seule.

Les sessions ponctuelles sont enregistrées séparément des dés et des sessions spéciales ; elles participent au temps prévu, effectué, restant, au compteur de rattrapage et au bilan global. Modifier des règles spéciales pour les dates futures ne supprime pas les sessions ponctuelles.

## Actualiser l'application

Publier les futures versions au même emplacement GitHub Pages et à la même adresse. L'application vérifie les mises à jour lors de son ouverture ou de son retour au premier plan, ainsi que via **Paramètres → Application → Vérifier les mises à jour**. Lorsqu'une version attend, un bouton propose de l'activer ; les données sont sauvegardées avant le redémarrage. L'activation manuelle est bloquée pendant une session de chronomètre.

Pour modifier le code soi-même : à chaque nouvelle livraison, mettre à jour le numéro `BUILD` dans sw.js et le même numéro dans `<meta name="app-version">` et `APP_VERSION` dans index.html. Cela permet au nouveau service worker de constituer un cache cohérent puis de supprimer exclusivement les anciens caches de cette application. Éviter de changer la portée ou l'adresse du site.

L'application ne programme pas de notifications et ne garantit pas une alarme sonore sur écran verrouillé : l'horloge de fin permet de recalculer la durée au retour dans l'application.
