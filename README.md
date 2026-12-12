# Mon Cycle AI — Glodi AI

Application web de suivi du cycle menstruel avec un assistant conversationnel local et hybride.

## Modules de l'assistant

- `mon-cycle-french-engine.js` : français, conjugaison, grammaire, vocabulaire, calculs simples et connaissances générales.
- `mon-cycle-health-knowledge.js` : informations éducatives de santé menstruelle et repérage prudent des situations nécessitant une aide médicale.
- `mon-cycle-user-memory.js` : préférences, habitudes et connaissances explicitement enseignées, conservées dans le stockage local du navigateur.
- `glodi-ai-guide.js` : guide intégré et références du projet.
- `glodi-ai-reasoning.js` : explications causales, comparaisons, liens entre notions et démarches par étapes.
- `glodi-ai-readiness.js` : état des modules et auto-tests non destructifs.
- `sw.js` : cache progressif de l'application et de ses fichiers pour permettre la réouverture hors ligne.
- `worker.js` : worker du modèle neuronal avancé ; son téléchargement initial nécessite Internet.

## Fonctionnement hors ligne

1. Ouvrir l'application avec Internet au moins une fois.
2. Attendre que le service worker installe le cache.
3. Revenir ensuite dans l'application, même sans connexion.

Les réponses issues des bases locales, du moteur français, de la mémoire locale et du raisonnement embarqué peuvent fonctionner sans réseau. Le modèle neuronal avancé et les réponses du serveur nécessitent une connexion et ne sont pas garantis hors ligne.

## Diagnostic

Depuis la console du navigateur :

```js
GlodiAIStatus.check()
```

Pour lancer les essais conversationnels non destructifs :

```js
await GlodiAIStatus.selfTest()
```

Les tests doivent être exécutés dans le navigateur après le chargement de l'application. Ils ne remplacent pas un test complet sur les appareils et navigateurs cibles.

## Déploiement

Publier ensemble à la racine du même site : `index.html`, `sw.js`, `worker.js` et tous les fichiers JavaScript référencés. Le service worker doit être servi depuis la racine en HTTPS afin de contrôler l'application entière. Après chaque déploiement, ouvrir l'application en ligne et actualiser une fois pour installer la nouvelle version du cache.

## Confidentialité et limites

La mémoire de Glodi AI est stockée dans le navigateur de l'appareil. Elle peut être perdue si les données du navigateur sont effacées et ne se synchronise pas automatiquement entre appareils. Ne pas enregistrer de secrets, mots de passe ou informations médicales inutilement détaillées.

Les contenus de santé sont éducatifs et ne remplacent pas une consultation, un diagnostic ou les services d'urgence. Les prédictions de cycle et de fertilité sont des estimations.

## Projet

Dépôt : https://github.com/glodiepeni-afk/Mon-cycle-ai
