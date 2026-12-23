# Cybersecurity for Her

## Structure
- index.html : en-tête, pied de page, chargement des scripts
- css/style.css : couleurs et mise en page
- js/config.js : URL et clé « anon » Supabase (le seul fichier à remplir)
- js/api.js : accès aux données (Supabase ou mode essai)
- js/app.js : pages et navigation
- js/attestation.js : dessin de l'attestation
- js/signature.js : signature de la fondatrice
- supabase/schema.sql : tables et règles d'accès

## Feuille de route
1. Essai local : ouvrir index.html, créer un département, s'inscrire avec les deux liens. Fini quand l'attestation se télécharge.
2. Contenu : textes, noms des pôles, logo, contact.
3. Base de données : créer le projet Supabase, exécuter schema.sql, créer le compte admin, l'ajouter à la table admins, remplir config.js.
4. Mise en ligne : déposer le dossier sur Netlify, puis tester depuis deux téléphones.
5. Sécurité, avant d'ouvrir au public : désactiver l'auto-inscription dans Supabase Auth, vérifier qu'un visiteur ne peut pas lire la table membres, ajouter un captcha contre les inscriptions en masse, rédiger une politique de confidentialité.
6. Pilote : une seule université et son responsable.
7. Ensuite : connexion des membres par e-mail, vérification publique des attestations (QR code), newsletter, version anglaise.
