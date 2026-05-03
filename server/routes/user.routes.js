const express = require('express');
const router = express.Router();
const { loginUser, registerUser, getMe, getUsers } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/login', loginUser);
router.post('/register', registerUser);
router.get('/me', protect, getMe);
router.get('/', protect, getUsers);

module.exports = router;
