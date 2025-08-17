# 🔒 Configuration de Sécurité - TONTINE_XPRESSE

## Variables d'Environnement Requises

Avant de lancer l'application, configurez les variables d'environnement suivantes :

### Backend (Spring Boot)

```bash
# Base de données
export DB_URL="jdbc:postgresql://localhost:5432/tontine_db"
export DB_USERNAME="votre_username_db"
export DB_PASSWORD="votre_password_db"

# Stripe (remplacez par vos vraies clés)
export STRIPE_SECRET_KEY="sk_test_votre_clé_secrète"
export STRIPE_PUBLIC_KEY="pk_test_votre_clé_publique"
export STRIPE_WEBHOOK_SECRET="whsec_votre_webhook_secret"
```

### Frontend (React)

```bash
# Clé publique Stripe pour le frontend
export VITE_STRIPE_PUBLIC_KEY="pk_test_votre_clé_publique"
```

## Lancement de l'Application

### Option 1 : Variables d'environnement système

1. Configurez les variables d'environnement ci-dessus
2. Lancez l'application normalement

### Option 2 : Fichier .env local (non versionné)

1. Créez un fichier `.env` dans le dossier `BE-tontine-connect/`
2. Ajoutez vos vraies valeurs (ce fichier est ignoré par Git)
3. Lancez l'application

## ⚠️ Important

- **JAMAIS** committer de vraies clés API dans le code
- Utilisez des clés de test Stripe pour le développement
- En production, utilisez des variables d'environnement sécurisées
- Renouvelez régulièrement vos clés API

## 🔐 Clés Stripe

Pour obtenir vos clés Stripe :
1. Connectez-vous à votre [Dashboard Stripe](https://dashboard.stripe.com/)
2. Allez dans "Développeurs" > "Clés API"
3. Copiez vos clés de test ou de production selon l'environnement
