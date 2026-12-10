# Devis Élec Pro (PWA — FCFA)

Application web progressive (PWA) mobile-first pour les électriciens et techniciens : chiffrage sur chantier, catalogue électrique en FCFA, bascule Rouleau (100 m) / Mètre (m), assistant pièce par pièce, aperçu PDF et partage WhatsApp.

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
2. Vérifiez que la branche par défaut est `main` ou `master`.
3. Dans **Settings → Pages**, choisissez **GitHub Actions** comme source de déploiement.
4. Envoyez le projet sur la branche `main` ou `master`, ou lancez manuellement le workflow **Deploy DevisElecPro to GitHub Pages** depuis l'onglet Actions.
5. Après la réussite du workflow, ouvrez l'URL GitHub Pages indiquée dans le déploiement.

La configuration Vite détecte automatiquement le nom du dépôt pendant le workflow et configure le chemin de base pour les dépôts de projet. Les sites utilisateur/organisation `*.github.io` restent servis à la racine.

## Données et sauvegardes

Les données (profil, catalogue, clients et devis) sont stockées localement dans le navigateur. Elles ne sont pas synchronisées entre appareils. Depuis l'onglet **Profil**, utilisez **Exporter une sauvegarde** pour télécharger une copie JSON et **Restaurer une sauvegarde** pour la réimporter. Conservez plusieurs copies de vos sauvegardes dans un emplacement sûr.

## Notes

- Une nouvelle installation démarre avec un catalogue électrique, mais sans faux clients ni faux devis.
- Les prix du catalogue sont des valeurs initiales à vérifier et adapter selon les fournisseurs et le chantier.
- Les estimations de câbles et conduits de l'assistant sont indicatives : elles doivent être vérifiées sur plan et sur site par un professionnel qualifié.
- Le taux de TVA affiché dans l'application est de 18 % lorsqu'il est activé. Vérifiez le régime fiscal applicable avant émission d'un document commercial.
