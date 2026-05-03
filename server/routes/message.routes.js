const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, markAsRead } = require('../controllers/message.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/', protect, sendMessage);
router.get('/', protect, getMessages);
router.put('/read', protect, markAsRead);

module.exports = router;
