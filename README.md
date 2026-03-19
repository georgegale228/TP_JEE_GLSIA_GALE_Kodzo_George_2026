# 🏦 EGA Bank - Application Bancaire

Une application bancaire moderne construite avec une architecture complète **Frontend/Backend** permettant la gestion des clients, des comptes bancaires et des transactions.

**Développé par:** Kodzo George  
**Année académique:** 2025-2026

---

## 📋 Table des matières

- [Aperçu du projet](#aperçu-du-projet)
- [Architecture](#architecture)
- [Technologies utilisées](#technologies-utilisées)
- [Structure du projet](#structure-du-projet)
- [Installation et configuration](#installation-et-configuration)
- [Fonctionnalités principales](#fonctionnalités-principales)
- [Guide d'utilisation](#guide-dutilisation)
- [Endpoints API](#endpoints-api)
- [Base de données](#base-de-données)

---

## 🎯 Aperçu du projet

**EGA Bank** est une application de gestion bancaire complète qui permet aux utilisateurs de :
- Se connecter et créer des comptes
- Gérer leurs informations de profil
- Consulter les détails de leurs comptes
- Effectuer des dépôts et des retraits
- Réaliser des virements entre comptes
- Consulter l'historique des transactions
- Télécharger des relevés bancaires en PDF
- Admin : Gérer l'ensemble des clients et comptes

---

## 🏗️ Architecture

Le projet suit une architecture **cliente-serveur** :

```
┌─────────────────────────┐
│    Frontend Angular      │
│  (Port 4200)            │
└────────────┬────────────┘
             │
             │ HTTP REST API
             │
┌────────────▼────────────┐
│  Backend Spring Boot    │
│  (Port 8080)            │
└────────────┬────────────┘
             │
             │ JPA/Hibernate
             │
┌────────────▼────────────┐
│   MySQL Database        │
│  (egabank_db)           │
└─────────────────────────┘
```

---

## 🛠️ Technologies utilisées

### Backend
- **Framework:** Spring Boot 3.2.1
- **Langage:** Java 17
- **Gestion de dépendances:** Maven
- **Base de données:** MySQL
- **Sécurité:** Spring Security + JWT (JJWT 0.11.5)
- **ORM:** JPA/Hibernate
- **Validation:** Spring Validation
- **Génération IBAN:** iban4j 3.2.1
- **Génération PDF:** iText7 7.2.5
- **Utilitaire:** Lombok 1.18.30

### Frontend
- **Framework:** Angular 21
- **Langage:** TypeScript 5.9.2
- **Interface UI:** Angular Material 21
- **Styling:** TailwindCSS 4.1.18
- **Gestion d'état:** RxJS 7.8.0
- **PDF Export:** jsPDF + jsPDF-autotable
- **Tests:** Vitest 4.0.8
- **Package manager:** npm 10.9.3

---

## 📁 Structure du projet

### Arborescence globale

```
TP_JEE_GLSIA_GALE_Kodzo_George_2026/
├── backend/                    # Application Spring Boot
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/example/bankega/
│   │   │   │   ├── BankegaApplication.java
│   │   │   │   ├── controller/           # Contrôleurs REST
│   │   │   │   ├── service/              # Logique métier
│   │   │   │   ├── entity/               # Entités JPA
│   │   │   │   ├── repository/           # Accès aux données
│   │   │   │   ├── dto/                  # Data Transfer Objects
│   │   │   │   ├── mapper/               # Mappage entités <-> DTO
│   │   │   │   ├── config/               # Configuration
│   │   │   │   ├── exception/            # Exceptions personnalisées
│   │   │   │   ├── enums/                # Énumérations
│   │   │   │   └── component/            # Composants métier
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   │       └── java/com/example/bannega/
│   ├── pom.xml                 # Configuration Maven
│   ├── mvnw                    # Maven Wrapper (Linux/Mac)
│   ├── mvnw.cmd                # Maven Wrapper (Windows)
│   └── postman_collection.json # Collection Postman pour tests API
│
└── front/                      # Application Angular
    ├── src/
    │   ├── index.html          # Point d'entrée HTML
    │   ├── main.ts             # Bootstrap Angular
    │   ├── app/
    │   │   ├── app.ts          # Composant racine
    │   │   ├── app.routes.ts   # Routes principales
    │   │   ├── app.config.ts   # Configuration Angular
    │   │   ├── components/     # Composants réutilisables
    │   │   │   ├── app-bar-component/
    │   │   │   ├── depot-component/
    │   │   │   ├── releve-component/
    │   │   │   ├── retrait-component/
    │   │   │   ├── virement-component/
    │   │   │   └── update-client/
    │   │   ├── pages/          # Pages principales
    │   │   │   ├── login-component/
    │   │   │   ├── register-component/
    │   │   │   ├── admin-component/
    │   │   │   ├── compte-component/
    │   │   │   ├── operation-component/
    │   │   │   ├── profile-component/
    │   │   │   └── transaction-component/
    │   │   ├── services/       # Services HTTP et métier
    │   │   │   ├── login/
    │   │   │   ├── compte-service/
    │   │   │   └── transaction/
    │   │   ├── models/         # Modèles TypeScript
    │   │   ├── dto/            # Data Transfer Objects
    │   │   ├── guards/         # Guards de routes
    │   │   │   ├── in-logged-in-guard.ts
    │   │   │   └── admin-guard.ts
    │   │   └── interceptors/   # HTTP Interceptors
    │   │       └── auth-token-interceptor.ts
    │   ├── styles.css
    │   ├── material-theme.scss
    │   └── app/
    ├── angular.json            # Configuration Angular
    ├── package.json            # Dépendances npm
    ├── tsconfig.json           # Configuration TypeScript
    ├── tsconfig.app.json
    └── tsconfig.spec.json
```

---

## ⚙️ Installation et configuration

### Prérequis

- **Java 17+** ou **Java 21 LTS**
- **Node.js 20+** et npm 10+
- **MySQL 8.0+**
- **Git**

### 1️⃣ Cloner le projet

```bash
git clone <repository_url>
cd TP_JEE_GLSIA_GALE_Kodzo_George_2026
```

### 2️⃣ Configuration de la base de données

#### Création de la base de données
```sql
CREATE DATABASE egabank_db;
USE egabank_db;
```

#### Configuration MySQL
Modifier le fichier `backend/src/main/resources/application.properties` :

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/egabank_db
spring.datasource.username=root
spring.datasource.password=votre_mot_de_passe
spring.jpa.hibernate.ddl-auto=update
```

### 3️⃣ Setup Backend

```bash
cd backend

# Option 1: Avec Maven Wrapper (recommandé)
./mvnw clean install
./mvnw spring-boot:run

# Option 2: Avec Maven installé globalement
mvn clean install
mvn spring-boot:run
```

Le serveur backend sera accessible à : `http://localhost:8080`

### 4️⃣ Setup Frontend

```bash
cd front

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm start
# ou
ng serve
```

L'application frontend sera accessible à : `http://localhost:4200`

---

## ✨ Fonctionnalités principales

### 🔐 Authentification & Autorisation
- ✅ Inscription de nouveaux clients
- ✅ Connexion sécurisée avec JWT
- ✅ Refresh token pour la gestion des sessions
- ✅ Rôles utilisateurs (CLIENT, ADMIN)
- ✅ Guards de routes pour protéger l'accès

### 👤 Gestion des clients
- ✅ Voir profil personnel
- ✅ Modifier informations de profil
- ✅ Consulter tous les clients (Admin)
- ✅ Gérer clients (Admin)

### 💳 Gestion des comptes
- ✅ Créer un nouveau compte bancaire
- ✅ Consulter liste de ses comptes
- ✅ Voir détails du compte (solde, IBAN, etc.)
- ✅ Générer automatiquement un IBAN unique
- ✅ Gérer tous les comptes (Admin)

### 💰 Transactions
- ✅ **Dépôt** : Ajouter de l'argent à un compte
- ✅ **Retrait** : Retirer de l'argent d'un compte
- ✅ **Virement** : Transférer entre deux comptes (même client ou autre)
- ✅ Consulter l'historique des transactions
- ✅ Filtrer par type de transaction

### 📊 Relevés bancaires
- ✅ Télécharger relevé en PDF
- ✅ Relevé personnalisé (plage de dates)
- ✅ Informations détaillées (solde, IBAN, transactions)

---

## 🚀 Guide d'utilisation

### Démarrage rapide

1. **Démarrer MySQL**
2. **Lancer le backend** (Java) : `./mvnw spring-boot:run`
3. **Lancer le frontend** (Angular) : `npm start`
4. **Accéder à** : `http://localhost:4200`

### Première utilisation

#### Pour un client :
1. Cliquer sur "S'inscrire"
2. Remplir formulaire d'inscription
3. Se connecter avec identifiants
4. Créer un compte bancaire
5. Effectuer des transactions

#### Pour un admin :
1. Se connecter avec compte admin
2. Accéder au tableau de bord admin
3. Gérer les clients et les comptes

### Collection Postman

Un fichier `postman_collection.json` est inclus pour tester les endpoints API.

```bash
# Importer dans Postman :
1. Ouvrir Postman
2. File → Import
3. Sélectionner backend/postman_collection.json
4. Tester les endpoints
```

---

## 📡 Endpoints API

### 🔐 Authentification

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/login` | Connexion utilisateur |
| POST | `/api/auth/register` | Inscription client |
| POST | `/api/auth/refresh` | Rafraîchir token |

### 👤 Clients

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/clients` | Liste tous les clients (Admin) |
| GET | `/api/clients/{id}` | Détails client |
| PUT | `/api/clients/{id}` | Modifier client |
| GET | `/api/profile` | Profil utilisateur connecté |
| PUT | `/api/profile` | Modifier profil |

### 💳 Comptes

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/comptes` | Créer nouveau compte |
| GET | `/api/comptes` | Liste ses comptes |
| GET | `/api/comptes/{id}` | Détails compte |
| GET | `/api/comptes/all` | Tous les comptes (Admin) |
| PUT | `/api/comptes/{id}` | Modifier compte |

### 💰 Transactions

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/transactions/depot` | Effectuer dépôt |
| POST | `/api/transactions/retrait` | Effectuer retrait |
| POST | `/api/transactions/virement` | Effectuer virement |
| GET | `/api/transactions` | Historique transactions |
| GET | `/api/transactions/{compteId}` | Transactions d'un compte |

### 📊 Relevés

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/releves/download` | Télécharger relevé PDF |
| GET | `/api/releves` | Détails relevé |

---

## 🗄️ Base de données

### Entités principales

#### Client
```
- id (PK)
- nom
- prenom
- email
- telephone
- adresse
- dateInscription
- user (FK → User)
```

#### User (Authentification)
```
- id (PK)
- username
- password (hashed)
- role (ENUM: CLIENT, ADMIN)
- enabled
```

#### Compte
```
- id (PK)
- iban (UNIQUE)
- solde
- dateCreation
- client (FK → Client)
```

#### Transaction
```
- id (PK)
- type (ENUM: DEPOT, RETRAIT, VIREMENT)
- montant
- dateTransaction
- description
- compteSource (FK → Compte)
- compteDestination (FK → Compte, nullable pour DEPOT/RETRAIT)
```

### Diagramme Entité-Relation

```
┌─────────────┐          ┌─────────────┐
│    User     │          │   Client    │
├─────────────┤          ├─────────────┤
│ id (PK)     │◄─────────│ id (PK)     │
│ username    │ 1:1      │ nom         │
│ password    │          │ prenom      │
│ role        │          │ email       │
└─────────────┘          └─────────────┘
                                 │
                                 │ 1:N
                         ┌───────▼───────┐
                         │    Compte     │
                         ├───────────────┤
                         │ id (PK)       │
                         │ iban          │
                         │ solde         │
                         └───────────────┘
                                 │
                                 │ 1:N
                         ┌───────▼────────┐
                         │  Transaction   │
                         ├────────────────┤
                         │ id (PK)        │
                         │ type           │
                         │ montant        │
                         │ dateTransaction│
                         └────────────────┘
```

---

## 🧪 Tests

### Backend (JUnit + Mockito)

```bash
cd backend
./mvnw test
```

### Frontend (Vitest)

```bash
cd front
npm test
```

---

## 🔒 Sécurité

- **JWT Tokens** : Authentification basée sur JWT
- **Hachage des mots de passe** : BCrypt
- **CORS** : Configuré pour développement local
- **Validation** : Spring Validation sur tous les inputs
- **Guards de routes** : Protection des pages sensibles
- **Interceptors** : Ajout automatique du token JWT aux requêtes

---

## 📝 Configuration Application

### Backend - application.properties

```properties
# Server
server.port=8080

# Database
spring.datasource.url=jdbc:mysql://localhost:3306/egabank_db
spring.datasource.username=root
spring.datasource.password=6eorge/91
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
```

### Frontend - angular.json

- **Port de développement** : 4200
- **Framework Material** : Activé
- **TailwindCSS** : Configuré
- **Build optimization** : Activée pour production

---

## 🐛 Troubleshooting

### Backend ne démarre pas
```bash
# 1. Vérifier la connexion MySQL
mysql -u root -p
# 2. Vérifier Java version
java -version
# 3. Nettoyer les caches Maven
./mvnw clean
```

### Frontend : Erreur CORS
```bash
# Vérifier que le backend est en cours d'exécution sur port 8080
# Vérifier la configuration CORS dans SecurityConfig du backend
```

### Port déjà utilisé
```bash
# Backend sur port différent
./mvnw spring-boot:run -Dspring-boot.run.arguments="--server.port=8081"

# Frontend sur port différent
ng serve --port 4201
```

---

## 📞 Contact & Support

**Développeur:** Kodzo George  
**Email:** george.kodzo@student.com  
**Année:** 2025-2026

---

## 📄 Licence

Projet académique - Tous droits réservés © 2025-2026

---

## 🔍 Ressources supplémentaires

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Angular Documentation](https://angular.io)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [JWT Authentication](https://jwt.io)
- [REST API Best Practices](https://restfulapi.net)

---

**Dernière mise à jour:** Janvier 2026
