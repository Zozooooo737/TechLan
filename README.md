# TechLAN — Location de matériel informatique

TechLAN permet à des particuliers et à des organisateurs d'événements gaming/cyber (LAN parties, hackathons, CTF) de réserver du matériel informatique : PC, souris, claviers, casques, écrans, consoles, matériel réseau.
Un seul parcours de réservation : **catalogue → panier → validation**. Un event sert uniquement à figer la période des réservations.

**Vidéo de démonstration** : https://youtu.be/AhIVbKn1TEw

Projet du module **Dev Web**. Nous avons choisi le thème 3 : **location de matériel**.
### Groupe BIC-2

- Enzo BOTTURA ([@Zozooooo737](https://github.com/Zozooooo737))
- Lenny MURRAY ([@Bokitoto](https://github.com/Bokitoto))
- Victor LAMOULINE ([@Viqtor78](https://github.com/Viqtor78))

## Stack

| Partie | Technologies |
|---|---|
| Backend | Node.js, Express 5, Sequelize, bcryptjs, JWT, express-validator, helmet, cors |
| Base de données | PostgreSQL 16 (via Docker) |
| Frontend | React, Vite, React Router, axios |
| Tests | `node:test` (natif) |

## Prérequis

- **Node.js 20 ou plus** (testé avec Node 24) et npm
- **Docker Desktop** (ou Docker Engine + Docker Compose)
- Ports libres : `5432` (PostgreSQL), `3000` (API), `5173` (front)

## Lancement du projet

### 1. Cloner le dépôt

```bash
git clone https://github.com/Zozooooo737/TechLan.git
cd TechLan
```

### 2. Démarrer la base de données

```bash
docker compose up -d
```

Cela lance un conteneur PostgreSQL `techlan-db` (base, utilisateur et mot de passe : `techlan`).

### 3. Lancer le backend

```bash
cd backend
npm install
cp .env.example .env          # PowerShell : Copy-Item .env.example .env
```

Dans `backend/.env`, remplacer `JWT_SECRET` par une longue chaîne aléatoire, par exemple générée avec :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Puis remplir la base et démarrer l'API :

```bash
npm run seed
npm run dev
```

> ⚠️ **`npm run seed` efface et recrée toute la base** : toutes les tables sont supprimées puis recréées avec les données de démonstration. Toutes les données existantes (comptes, events, réservations…) sont perdues. À lancer à l'installation, ou pour repartir de zéro.

L'API écoute sur http://localhost:3000/api (vérification : http://localhost:3000/api/health).

### 4. Lancer le frontend (dans un second terminal)

```bash
cd frontend
npm install
npm run dev
```

Le site est disponible sur http://localhost:5173.
Par défaut, le front appelle l'API sur `http://localhost:3000/api`. Pour changer cette adresse, copier `frontend/.env.example` en `frontend/.env` et modifier `VITE_API_URL`.

### 5. Lancer les tests

```bash
cd backend
npm test
```

### Arrêter le projet

```bash
docker compose down       # arrête PostgreSQL, les données sont conservées
docker compose down -v    # arrête PostgreSQL et supprime aussi les données
```

## Comptes de démonstration

Créés par `npm run seed` :

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | `admin@techlan.fr` | `Admin1234` |
| User | `lea.dupont@mail.com` | `User1234` |
| User | `tom.martin@mail.com` | `User1234` |

Le seed crée aussi 10 matériels répartis sur toutes les catégories, un event « LAN Party Hiver » organisé par Léa, et 11 réservations : à venir, en cours, terminée et annulée. Les dates sont calculées à partir du jour où le seed est lancé.

## Scripts npm

| Dossier | Commande | Rôle |
|---|---|---|
| `backend/` | `npm run dev` | API avec rechargement automatique (nodemon) |
| `backend/` | `npm start` | API sans rechargement |
| `backend/` | `npm run seed` | **Efface et recrée toute la base** avec les données de démo |
| `backend/` | `npm test` | Tests unitaires (`node:test`) |
| `frontend/` | `npm run dev` | Front en développement (Vite) |
| `frontend/` | `npm run build` | Build de production dans `frontend/dist/` |

## Entités

L'application repose sur `User` et trois entités métier : `Equipment`, `Event`, `Reservation`.

| Entité | Champs principaux | Rôle |
|---|---|---|
| **User** | nom, prenom, email (unique), password (hashé), role (`user` / `admin`), dateInscription | Compte utilisateur. Le rôle n'est jamais modifiable via l'API : une inscription crée toujours un `user`, l'admin est créé par le seed. |
| **Equipment** | nom, categorie, description, stock, enMaintenance, photo | Matériel du catalogue. Capacité louable = `stock − enMaintenance`. Suppression logique (l'historique des réservations est conservé). |
| **Event** | nom, description, dateDebut, dateFin, lieu, nbParticipants, organisateurId, statut | Événement privé d'un utilisateur, qui fixe la période de ses réservations. |
| **Reservation** | userId, equipmentId, eventId (optionnel), quantite, dateDebut, dateFin, statut, dateCreation | Réservation d'une quantité d'un matériel sur une période, liée ou non à un event. |

Catégories de matériel : `pc`, `souris`, `clavier`, `casque`, `ecran`, `console`, `reseau`.

### Relations

```
User (1) ───< (N) Reservation
User (1) ───< (N) Event            [en tant qu'organisateur]
Equipment (1) ───< (N) Reservation
Event (1) ───< (N) Reservation     [optionnel, eventId nullable]
```

## Structure du dépôt

```
techlan/
├── docker-compose.yml        # PostgreSQL
├── backend/
│   ├── .env.example          # modèle du .env (le .env n'est jamais commité)
│   ├── tests/                # tests node:test
│   └── src/
│       ├── server.js         # démarrage
│       ├── app.js            # Express, middlewares globaux, routes
│       ├── config/           # connexion Sequelize
│       ├── models/           # modèles et associations
│       ├── routes/           # définition des routes REST
│       ├── controllers/      # logique des routes
│       ├── middlewares/      # authentification, validation, erreurs
│       ├── services/         # calcul de disponibilité
│       ├── utils/            # petites fonctions partagées (dates)
│       └── seed.js           # données de démonstration
└── frontend/
    └── src/
        ├── api/              # client axios
        ├── context/          # authentification, panier
        ├── components/       # composants génériques et mise en page
        ├── pages/            # pages de l'application
        └── App.jsx           # déclaration des routes
```
