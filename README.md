# Pokédex — Next.js

Application Pokédex migrée de React + Vite vers Next.js App Router et TypeScript.

## Prérequis
- Node.js 20.9 ou supérieur
- npm

## Installation et lancement

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000.

## Production

```bash
npm run build
npm start
```

## Fonctionnalités conservées
- Chargement de la liste Pokémon depuis PokeAPI
- Recherche locale par nom
- Chargement progressif des détails
- Infinite scroll
- Cartes avec types, taille, poids et statistiques
- États de chargement, erreurs et bouton de nouvelle tentative

La liste et les détails continuent d'utiliser l'API publique https://pokeapi.co/api/v2.
