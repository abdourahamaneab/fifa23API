/**
 * Usage : node scripts/clean_and_import.js
 * Placer data/fifa23.json avant d'exécuter.
 */
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();
const Player = require('../models/player');

function normalizeKit(kit) {
  if (kit === null || kit === undefined) return null;
  if (typeof kit === 'number') return kit;
  const k = String(kit).trim();
  if (k === '' || k === '—' || k === '-') return null;
  const n = Number(k);
  return isNaN(n) ? null : n;
}

async function main() {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fifa23';
  await mongoose.connect(MONGODB_URI);

  const filePath = path.resolve(__dirname, '../data/fifa23.json');
  if (!fs.existsSync(filePath)) {
    console.error('Fichier data manquant:', filePath);
    process.exit(1);
  }
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  for (const doc of raw) {
    try {
      const obj = {
        ID: doc['ID'] ? Number(doc['ID']) : undefined,
        Name: doc['Name'],
        Age: doc['Age'] ? Number(doc['Age']) : undefined,
        Overall: doc['Overall'] ? Number(doc['Overall']) : undefined,
        Potential: doc['Potential'] ? Number(doc['Potential']) : undefined,
        Club: doc['Club'],
        Nationality: doc['Nationality'],
        Position: doc['Position'],
        Value_raw: doc['Value'],
        Wage_raw: doc['Wage'],
        ReleaseClause_raw: doc['Release Clause'],
        Height: doc['Height'],
        Weight: doc['Weight'],
        PreferredFoot: doc['Preferred Foot'],
        SkillMoves: doc['Skill Moves'] ? Number(doc['Skill Moves']) : undefined,
        WeakFoot: doc['Weak Foot'] ? Number(doc['Weak Foot']) : undefined,
        WorkRate: doc['Work Rate'],
        Special: doc['Special'] ? Number(doc['Special']) : undefined
      };

      await Player.updateOne({ ID: obj.ID }, { $set: obj }, { upsert: true });
    } catch (e) {
      console.error('Erreur sur doc', doc && doc.ID, e.message);
    }
  }

  console.log('Import terminé');
  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});