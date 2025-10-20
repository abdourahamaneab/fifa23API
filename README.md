# fifa23-api

API RESTful (Node.js + Express + Mongoose) pour le dataset FIFA 23.

Installation rapide :
1. git clone <repo>
2. cd fifa23-api
3. cp .env.example .env -> modifier si nécessaire
4. npm install
5. Placer le fichier data/fifa23.json dans /data
6. npm run import   # importe et normalise les données dans MongoDB local
7. npm run dev      # lance le serveur en dev (nodemon)

Endpoints principaux :
- GET /api/players?page=1&limit=20
- GET /api/players/:id
- GET /api/players/search?q=...
- GET /api/players/stats
- POST /api/players
- PUT /api/players/:id
- DELETE /api/players/:id

Voir /schemas/schema-fifa23_official_data-fifa-standardJSON.json pour le JSON Schema utilisé pour la validation.
