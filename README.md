# Gérer une relation client difficile · Lorient · 11 décembre 2026

Page d'attentes et d'infos pratiques (HOP' Formation, inter-entreprises).

## Mise en route (10 minutes)

1. Créer un Google Sheet vide, puis Extensions > Apps Script.
2. Coller le contenu de `apps-script/Code.gs`, enregistrer.
3. Exécuter `install` une fois (autoriser l'accès) : crée l'onglet « Attentes » et la purge automatique à 90 jours.
4. Déployer > Nouveau déploiement > Application Web. Exécuter en tant que : moi. Accès : tout le monde. Copier l'URL en `/exec`.
5. Dans `index.html`, remplacer `REMPLACER_PAR_URL_APPS_SCRIPT` par cette URL.
6. GitHub : Settings > Pages > Deploy from a branch > `main` / root.
7. Tester un envoi, vérifier la ligne dans le Sheet.

## Choix techniques

- Envoi en GET avec paramètres d'URL (`e.parameter`), sans CORS à gérer côté script.
- Anti-spam : champ piège, délai minimal de saisie, verrou d'écriture, neutralisation des formules.
- Aucune adresse e-mail ni téléphone de participant sur la page. Salle indiquée à l'accueil le jour J (à confirmer avec HOP').
- Accessibilité : contrastes AA, police 18 px, focus visibles, libellés liés, annonces `aria-live`, navigation clavier.
