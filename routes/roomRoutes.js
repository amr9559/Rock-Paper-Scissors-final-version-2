const express = require('express');
const router = express.Router();
const { getRoom } = require('../controllers/roomController');

router.route('/:roomId').get(getRoom);

module.exports = router;
