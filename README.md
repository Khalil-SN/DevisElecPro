# Devis Élec Pro (PWA — FCFA)

Application web progressive (PWA) mobile-first pour les électriciens et techniciens : chiffrage sur chantier, catalogue électrique en FCFA, bascule Rouleau (100 m) / Mètre (m), gestion des clients, devis, factures, aperçu PDF A4 et partage WhatsApp.

## Démarrage local

```bash
npm install
npm run dev
```

Créer une version de production :

```bash
npm run build
npm run preview
```

## Déploiement sur GitHub Pages

1. Placez le contenu de ce dossier à la racine du dépôt GitHub.
2. Dans **Settings → Pages**, choisissez **GitHub Actions** comme source de déploiement.
3. Envoyez le projet sur la branche `main` ou lancez le workflow **Deploy DevisElecPro to GitHub Pages** depuis l'onglet Actions.
4. Après la réussite du workflow, ouvrez l'URL GitHub Pages indiquée dans le déploiement.

La configuration Vite détecte automatiquement le nom du dépôt pendant le workflow et configure le chemin de base pour les dépôts de projet. Les sites utilisateur/organisation `*.github.io` restent servis à la racine.

## Données, compte et synchronisation

- Le profil, le catalogue, les clients et les documents sont conservés localement dans le navigateur.
- Après connexion, ces données sont synchronisées avec le projet Supabase configuré dans `src/lib/supabase.js`.
- La table `public.user_data` et ses politiques RLS doivent être créées à partir de `supabase/schema.sql`.
- Chaque compte ne peut lire et modifier que son propre enregistrement grâce aux politiques RLS.
- Une protection compare-and-swap détecte les modifications cloud concurrentes : en cas de conflit, l'application bloque l'écriture automatique plutôt que d'écraser silencieusement les données. La copie locale de récupération est conservée dans le stockage du navigateur.
- La fusion au chargement conserve les devis locaux absents du cloud et déduplique les documents par numéro. Pour deux versions concurrentes du même numéro, la date de modification la plus récente est prioritaire lorsqu'elle est disponible.
- En cas de conflit affiché dans l'application, exportez une sauvegarde avant toute manipulation et ne videz pas les données du navigateur.

Depuis l'onglet **Profil**, utilisez **Exporter une sauvegarde** pour télécharger une copie JSON et **Restaurer une sauvegarde** pour la réimporter. Conservez plusieurs copies dans un emplacement sûr. Une sauvegarde locale ne remplace pas une sauvegarde externe.

## Devis et factures

- Les devis acceptés peuvent être convertis en factures.
- La conversion crée une facture distincte liée au devis d'origine : le devis initial reste dans l'historique.
- Sur chaque facture, enregistrez les paiements partiels ou complets avec date, mode (espèces, Wave, Orange Money, virement, chèque, autre) et note facultative.
- Le tableau de bord calcule le reste à encaisser. Les montants reçus et le solde restant apparaissent également dans le PDF de facture.
- Les paiements sont plafonnés au solde restant pour empêcher un encaissement supérieur au montant de la facture.
- Les documents partagent le même moteur de génération PDF pour le téléchargement/impression et le partage WhatsApp.
- Les numéros de documents sont générés par type et par année. Vérifiez les numéros avant émission si plusieurs appareils créent des documents simultanément.

## Notes importantes

- Une nouvelle installation démarre avec un catalogue électrique, mais sans faux clients ni faux devis.
- Les prix du catalogue sont des valeurs initiales à vérifier et adapter selon les fournisseurs et le chantier.
- Les estimations de câbles et conduits de l'assistant sont indicatives : elles doivent être vérifiées sur plan et sur site par un professionnel qualifié.
- Le taux de TVA affiché dans l'application est de 18 % lorsqu'il est activé. Vérifiez le régime fiscal applicable avant émission d'un document commercial.
- Le mode hors connexion permet de travailler avec les données locales ; la synchronisation cloud nécessite une connexion internet.
