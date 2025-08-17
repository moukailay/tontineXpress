# 📌 Application de Gestion de Tontine

## 🏦 Introduction

L'application **TontineHub** est une plateforme de gestion de tontines permettant aux utilisateurs de créer, gérer et rejoindre des groupes d'épargne collective. Elle offre des fonctionnalités avancées pour organiser des cotisations, effectuer des tirages au sort et suivre l'historique des transactions de manière sécurisée.

---

## 🚀 Fonctionnalités Principales

### 🔹 Gestion des Groupes
- Création et gestion de groupes de tontine.
- Ajout et suppression de membres. (admin du groupe)
- Attribution d'un administrateur au groupe. (automatique a la creation du groupe)

### 🔹 Cotisations et Paiements
- Configuration du montant des cotisations et de la fréquence.
- Intégration des paiements via **Stripe** et **Mobile Money**.
- Suivi des cotisations payées, en attente et en retard.
- Configuration de webhook stripe pour la mise à jour du status de payement en temps reel

### 🔹 Tirage au Sort
- Planification et exécution des tirages au sort.
- Gestion des bénéficiaires des fonds.

### 🔹 Tableau de Bord
- Vue centralisée des groupes actifs.
- Statistiques sur les cotisations et transactions.
- Gestion des profils et paramètres utilisateur.

---

## 🛠️ Architecture du Projet

L'application est divisée en deux parties :

### 🔹 Backend - API REST avec Spring Boot

#### 📌 Technologies utilisées :
- **Java** (Spring Boot)
- **Spring Security** (JWT pour l'authentification)
- **Spring Data JPA** (gestion des bases de données)
- **PostgreSQL** (base de données)
- **Stripe API** (gestion des paiements)
- **Maven** (gestion des dépendances)
- **Docker** (conteneurisation)

#### 📌 Points Clés :
- API sécurisée avec JWT et OAuth2.
- Gestion des groupes, des cotisations et des utilisateurs.
- WebSocket pour des mises à jour en temps réel.
- Système de notifications et suivi des paiements.
- Stockage des fichiers et images avec Amazon S3.

---

### 🔹 Frontend - Interface Utilisateur avec React

#### 📌 Technologies utilisées :
- **React.js** (avec Vite pour le bundling)
- **React Router** (gestion de la navigation)
- **Material UI & TailwindCSS** (design et stylisation)
- **Axios** (communication avec l'API)
- **React Query** (gestion des requêtes API)

#### 📌 Points Clés :
- Interface moderne et **mobile-first**.
- Gestion dynamique des groupes via un tableau de bord interactif.
- Système de modale pour la gestion des membres et paiements.
- Recherche et sélection dynamique d’utilisateurs.

---

## 📂 Structure des Fichiers

### 🔹 Backend (Spring Boot)
backend/ │── src/main/java/com/tontine/ │ ├── controller/ 
# API REST controllers │ ├── service/ 
# Services métiers │ ├── repository/ 
# Accès aux données │ ├── security/ 
# Gestion des authentifications JWT │ ├── dto/
# Objets de transfert de données │ ├── config/
# Configuration globale │── resources/ │ ├── application.properties 
# Configuration du projet


### 🔹 Frontend (React)
frontend/ │── src/ │ ├── components/ │ │ ├── Sidebar.tsx │ │ ├── DashboardHeader.tsx 
│ │ ├── DashboardMainContent.tsx │ │ ├── UserSearch.tsx │ │ ├── GroupList.tsx 
│ │ ├── GroupDetails.tsx │ │ ├── PaymentModal.tsx │ │ ├── AddMemberToGroup.tsx 
│ ├── services/ │ │ ├── Apis.ts # Gestion des appels API │ ├── pages/ │ │ ├── Dashboard.tsx 
│ │ ├── Login.tsx │ │ ├── Register.tsx │ ├── App.tsx # Point d'entrée React │── public/ │ ├── index.html

## 🔧 Installation et Démarrage

### 🛠️ Prérequis
- **Node.js** & **npm** (pour le frontend)
- **Java 17+** & **Maven** (pour le backend)

### 🔹 Lancer le Backend (Spring Boot)
1. Configurer **PostgreSQL** et créer une base de données.
2. Mettre à jour `application.properties` avec vos informations de base de données.
3. Exécuter la commande suivante :
   ```sh
   mvn spring-boot:run

   ## 🔒 Sécurité et Authentification

- **JWT** pour l'authentification **stateless**.
- **Spring Security** avec gestion des rôles :
  - 🛠️ **Admin** : Gestion complète des groupes et des utilisateurs.
  - 👥 **Membre** : Participation aux tontines et cotisations.
  - 🔑 **Utilisateur** : Accès restreint selon les permissions.
- **Protection CSRF** et **validation des requêtes API** pour éviter les attaques.
  
---

## 📌 Roadmap des Améliorations

- ✅ **Intégration des paiements** avec **Stripe** et **Mobile Money**.
- ✅ **Gestion avancée des rôles et permissions**.
- ⏳ **Mise en place d'un chat en temps réel** pour les membres des groupes.
- ⏳ **Application mobile avec Flutter** pour une expérience multiplateforme.

---

## 📞 Contact & Contributeurs

- 👨‍💻 **Développeur Principal** : **Yahaya**
- 📧 **Email** : [contact@tontinehub.com](mailto:contact@tontinehub.com)







