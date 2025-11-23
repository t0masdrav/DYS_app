# 🐙 Super DYS World (v12.0)

Super DYS World est une application web éducative interactive conçue pour accompagner les enfants (notamment avec des troubles DYS) dans l'apprentissage du français et des mathématiques. 

Le projet mise sur la **gamification** : l'enfant gagne des coquillages en réussissant des exercices, qu'il peut ensuite dépenser pour décorer et nourrir un aquarium virtuel en 3D.

## 🎮 Fonctionnalités

### 🧠 Modules Éducatifs
* **Français** : Dictée vocale, conjugaison, grammaire, syntaxe, et exercices de lecture (police OpenDyslexic).
* **Mathématiques** : Calcul mental et conversion d'unités.
* **Cognitif** : Jeux de mémoire (Flash), discrimination visuelle/auditive (Sons proches).

### ⭐ Système de Récompense (Gamification)
* **Aquarium 3D Interactif** : Rendu avec Three.js.
* **Boutique** : Achat de poissons et décorations avec la monnaie virtuelle gagnée.
* **Gestion de vie** : Système de faim et de santé pour les poissons (tamagotchi-like) avec persistance des données.

### ♿ Accessibilité & UX
* Police **OpenDyslexic** intégrée nativement.
* Synthèse vocale (TTS) pour lire les consignes et les mots.
* Interface adaptée et colorée (TailwindCSS).

## 🛠️ Stack Technique

* **Langage** : JavaScript (ES6 Modules).
* **Rendu 3D** : Three.js.
* **Styling** : TailwindCSS (via CDN).
* **Audio** : Web Speech API (TTS) & AudioContext (SFX).
* **Stockage** : LocalStorage (sauvegarde automatique de la progression).

## 🚀 Comment lancer le projet

Ce projet utilise des **modules ES6** (`<script type="module">`). Pour des raisons de sécurité (CORS), **vous ne pouvez pas simplement ouvrir le fichier `index.html`** dans votre navigateur.

### Méthode recommandée (VS Code)
1. Installez l'extension **Live Server** sur VS Code.
2. Faites un clic droit sur `index.html`.
3. Choisissez "Open with Live Server".

### Méthode via Python
Si vous avez Python installé :
```bash
# Dans le dossier du projet
python -m http.server 8000
# Ouvrez ensuite http://localhost:8000
