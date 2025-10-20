const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');
require('dotenv').config();

const playersRouter = require('./routes/players');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Ajout des en-têtes Content-Security-Policy pour résoudre les erreurs de CSP
app.use((req, res, next) => {
  // Désactiver complètement CSP pour Swagger UI qui en a besoin
  res.setHeader("Content-Security-Policy", "default-src * 'unsafe-inline' 'unsafe-eval'; script-src * 'unsafe-inline' 'unsafe-eval'; connect-src * 'unsafe-inline'; img-src * data: blob: 'unsafe-inline'; frame-src *; style-src * 'unsafe-inline';");
  next();
});

// Routes
app.use('/api/players', playersRouter);

// Route de diagnostic pour vérifier l'état de la base de données
app.get('/api/status', async (req, res) => {
  try {
    const dbStatus = {
      connected: mongoose.connection.readyState === 1,
      state: ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState] || 'unknown',
      dbName: mongoose.connection.name
    };
    
    // Si connecté, récupérer des stats basiques sur les collections
    if (dbStatus.connected) {
      const collections = await mongoose.connection.db.collections();
      dbStatus.collections = {};
      
      for (const collection of collections) {
        const count = await collection.countDocuments();
        dbStatus.collections[collection.collectionName] = { count };
      }
    }
    
    console.log(`Statut API: ${dbStatus.connected ? 'Connectée' : 'Déconnectée'} à ${dbStatus.dbName}`);
    
    res.json({
      status: 'API opérationnelle',
      database: dbStatus
    });
  } catch (error) {
    console.error('Erreur lors de la vérification du statut:', error);
    res.status(500).json({ status: 'Erreur', error: error.message });
  }
});

// Route pour afficher quelques documents 
app.get('/api/samples', async (req, res) => {
  try {
    const Player = mongoose.models.Player;
    if (!Player) {
      return res.status(404).json({ error: 'Modèle Player non trouvé' });
    }
    
    // Obtenir 3 joueurs aléatoires
    const samples = await Player.find().limit(3).lean();
    const count = await Player.countDocuments();
    
    console.log(`Échantillon de ${samples.length} joueurs sur ${count} disponibles`);
    
    res.json({
      count,
      samples
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des échantillons:', error);
    res.status(500).json({ error: error.message });
  }
});

// Route pour gérer les requêtes Chrome DevTools
app.get('/.well-known/appspecific/com.chrome.devtools.json', (req, res) => {
  res.json({});  // Retourner un objet JSON vide
});

// Route racine qui redirige vers la documentation
app.get('/', (req, res) => {
  res.redirect('/docs');
});

// Swagger UI
const apiDocPath = path.join(__dirname, 'docs', 'api-documentation.yaml');
let swaggerDocument;
try {
  swaggerDocument = YAML.load(apiDocPath);
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  console.log('Swagger docs available at /docs');
} catch (e) {
  console.warn('Impossible de charger le fichier Swagger YAML:', e.message);
}

// Connexion MongoDB et démarrage
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fifa23_official_data';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connecté');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('Erreur connexion MongoDB:', err);
    process.exit(1);
  });