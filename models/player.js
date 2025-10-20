const mongoose = require('mongoose');

function parseCurrencyToNumber(str) {
  if (str == null) return null;
  if (typeof str === 'number') return str;
  const cleaned = String(str).replace(/[€,\s]/g, '').toUpperCase();
  if (cleaned === '' || cleaned === '—' || cleaned === '-') return null;
  let multiplier = 1;
  let numStr = cleaned;
  if (cleaned.endsWith('M')) {
    multiplier = 1_000_000;
    numStr = cleaned.slice(0, -1);
  } else if (cleaned.endsWith('K')) {
    multiplier = 1_000;
    numStr = cleaned.slice(0, -1);
  }
  const n = parseFloat(numStr);
  return isNaN(n) ? null : Math.round(n * multiplier);
}

const PlayerSchema = new mongoose.Schema({
  ID: { type: Number, unique: true, index: true },
  Name: { type: String, required: true, index: true },
  Age: { type: Number, index: true },
  Overall: { type: Number, index: true },
  Potential: { type: Number },
  Club: { type: String, index: true },
  Nationality: { type: String, index: true },
  Position: { type: String, index: true },
  Value_raw: { type: String },
  Value_eur: { type: Number, index: true },
  Wage_raw: { type: String },
  Wage_eur: { type: Number },
  ReleaseClause_raw: { type: String },
  ReleaseClause_eur: { type: Number },
  Height: { type: String },
  Weight: { type: String },
  PreferredFoot: { type: String },
  SkillMoves: { type: Number },
  WeakFoot: { type: Number },
  WorkRate: { type: String },
  Special: { type: Number }
}, { timestamps: true });

// Normalisation automatique avant sauvegarde
PlayerSchema.pre('save', function(next) {
  if (this.Value_raw && !this.Value_eur) this.Value_eur = parseCurrencyToNumber(this.Value_raw);
  if (this.Wage_raw && !this.Wage_eur) this.Wage_eur = parseCurrencyToNumber(this.Wage_raw);
  if (this.ReleaseClause_raw && !this.ReleaseClause_eur) this.ReleaseClause_eur = parseCurrencyToNumber(this.ReleaseClause_raw);
  next();
});

module.exports = mongoose.model('Players', PlayerSchema);