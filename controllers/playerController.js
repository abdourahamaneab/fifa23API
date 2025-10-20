const Player = require('../models/player');
const mongoose = require('mongoose');

exports.listPlayers = async (req, res) => {
  try {
    console.log('Requête listPlayers reçue');
    
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;
    
    // Exécuter la requête
    const docs = await Player.find().sort({ Overall: -1 }).skip(skip).limit(limit);
    console.log(`${docs.length} joueurs récupérés (page ${page}, limite ${limit})`);
    
    res.json(docs);
  } catch (err) {
    console.error('Erreur dans listPlayers:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.getPlayer = async (req, res) => {
  try {
    const id = Number(req.params.id);
    console.log(`Recherche du joueur ID: ${id}`);
    
    const doc = await Player.findOne({ ID: id });
    
    if (!doc) {
      console.log(`Joueur ID ${id} non trouvé`);
      return res.status(404).json({ error: 'Joueur non trouvé' });
    }
    
    console.log(`Joueur trouvé: ${doc.Name}`);
    res.json(doc);
  } catch (err) {
    console.error('Erreur dans getPlayer:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.createPlayer = async (req, res) => {
  try {
    const player = new Player(req.body);
    await player.save();
    res.status(201).json(player);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updatePlayer = async (req, res) => {
  try {
    const updated = await Player.findOneAndUpdate({ ID: Number(req.params.id) }, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: 'Joueur non trouvé' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deletePlayer = async (req, res) => {
  try {
    const result = await Player.findOneAndDelete({ ID: Number(req.params.id) });
    if (!result) return res.status(404).json({ error: 'Joueur non trouvé' });
    res.json({ message: 'Supprimé' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.searchPlayers = async (req, res) => {
  try {
    const q = req.query.q || '';
    const docs = await Player.find({ $text: { $search: q } }).limit(50);
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.stats = async (req, res) => {
  try {
    console.log('Requête stats reçue');

    // Compter le total de documents dans la collection
    const count = await Player.countDocuments();
    console.log(`Nombre total de joueurs: ${count}`);

    if (count === 0) {
      return res.json({ 
        error: "Aucune donnée dans la base", 
        suggestion: "Exécutez 'npm run import' pour importer les données"
      });
    }

    // Détecter les champs disponibles pour adapter l'agrégation
    const hasValueEur = await Player.countDocuments({ Value_eur: { $ne: null } }) > 0;
    const hasOverall = await Player.countDocuments({ Overall: { $ne: null } }) > 0;
    
    // Adapter le pipeline en fonction des données disponibles
    let pipeline = [];
    
    if (hasOverall) {
      // Utiliser Value_eur si disponible, sinon trier uniquement par Overall
      if (hasValueEur) {
        pipeline = [
          { $match: { Overall: { $gte: 70 }, Value_eur: { $ne: null } } },
          { $group: { _id: "$Nationality", avgValue: { $avg: "$Value_eur" }, count: { $sum: 1 }, avgOverall: { $avg: "$Overall" } } },
          { $sort: { count: -1 } },
          { $limit: 20 }
        ];
      } else {
        pipeline = [
          { $match: { Overall: { $gte: 70 } } },
          { $group: { _id: "$Nationality", count: { $sum: 1 }, avgOverall: { $avg: "$Overall" } } },
          { $sort: { count: -1 } },
          { $limit: 20 }
        ];
      }
    } else {
      // Stats basiques si aucun des champs clés n'est disponible
      pipeline = [
        { $group: { _id: "$Nationality", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 20 }
      ];
    }
    
    const agg = await Player.aggregate(pipeline);
    console.log(`${agg.length} résultats d'agrégation récupérés`);
    
    // Si aucun résultat, ajouter une suggestion
    if (agg.length === 0) {
      return res.json({
        error: "Aucun résultat d'agrégation",
        suggestion: "Vérifiez les données ou importez les données avec 'npm run import'"
      });
    }
    
    res.json(agg);
  } catch (err) {
    console.error('Erreur dans stats:', err);
    res.status(500).json({ error: err.message });
  }
};