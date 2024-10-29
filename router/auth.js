const express = require('express');
const router = express.Router();

const { register } = require('../controllers/auth');

router.post('/register', register);
// router.route('/register').post(register);

module.exports = router;
