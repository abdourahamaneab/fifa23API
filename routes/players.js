const express = require('express');
const router = express.Router();
const controller = require('../controllers/playerController');

// CRUD basiques + recherche + stats
router.get('/', controller.listPlayers);         // GET /api/players
router.get('/search', controller.searchPlayers); // GET /api/players/search?q=...
router.get('/stats', controller.stats);          // GET /api/players/stats
router.get('/:id', controller.getPlayer);        // GET /api/players/:id
router.post('/', controller.createPlayer);       // POST /api/players
router.put('/:id', controller.updatePlayer);     // PUT /api/players/:id
router.delete('/:id', controller.deletePlayer);  // DELETE /api/players/:id

module.exports = router;