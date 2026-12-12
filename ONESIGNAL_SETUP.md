# Configuration OneSignal — Mon Cycle AI

L'intégration du SDK et du planificateur de rappels est dans le dépôt. Elle ne peut envoyer de Push qu'après la configuration du compte OneSignal et de Cloudflare.

## 1. Créer l'application OneSignal

1. Créer un compte sur https://onesignal.com/.
2. Créer une application et choisir **Web Push**.
3. Configurer le site avec l'URL HTTPS exacte du site Mon Cycle AI (domaine Cloudflare de production).
4. Choisir l'intégration **Typical site** / site web et terminer l'assistant de configuration.
5. Dans les paramètres de l'application, copier l'**App ID** et créer/copier une **REST API Key**.

Ne jamais mettre la REST API Key dans le dépôt GitHub, dans le HTML ou dans un message public.

## 2. Ajouter les variables Cloudflare

Dans Cloudflare Dashboard → Workers & Pages → Worker Mon Cycle → Settings → Variables and Secrets, ajouter :
- `ONESIGNAL_APP_ID` : App ID OneSignal.
- `ONESIGNAL_REST_API_KEY` : REST API Key OneSignal, en tant que **Secret**.

Faire ensuite un nouveau déploiement du Worker.

## 3. Appliquer la migration D1

Depuis le terminal du projet, exécuter :

```bash
npx wrangler d1 migrations apply mon-cycle-db --remote
```

La migration `0002_push_reminders.sql` crée la table des rappels programmés.

## 4. Déployer

```bash
npx wrangler deploy
```

Le Worker lance un contrôle toutes les cinq minutes et transmet à OneSignal les rappels arrivés à échéance.

## 5. Activer sur les appareils

- Android : ouvrir Mon Cycle AI en HTTPS dans Chrome, se connecter, puis Profil → Notifications & rappels → Activer.
- iPhone/iPad : iOS/iPadOS 16.4 minimum, ouvrir le site dans Safari, utiliser Partager → Ajouter à l'écran d'accueil, lancer l'icône installée, se connecter puis activer les notifications.

Le navigateur doit autoriser les notifications. Sur iOS, Web Push nécessite une web app ajoutée à l'écran d'accueil.

## Données et limites

Le serveur ne reçoit pas les données détaillées du journal ou les symptômes. Il conserve seulement le type de rappel, son heure d'envoi, un texte de notification et l'identifiant interne du compte. Les prévisions de cycle restent indicatives. Les notifications programmées dépendent du bon fonctionnement de OneSignal, de Cloudflare Cron et des autorisations de l'appareil.
