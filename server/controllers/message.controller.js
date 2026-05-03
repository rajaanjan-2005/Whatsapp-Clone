const Message = require('../models/Message');

// POST /api/messages — send a message
const sendMessage = async (req, res) => {
  try {
    const { sender, receiver, content } = req.body;

    if (!sender || !receiver) {
      return res.status(400).json({ error: 'Sender and receiver are required' });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content cannot be empty' });
    }

    const message = await Message.create({
      sender,
      receiver,
      content: content.trim(),
    });

    // Return populated message with user details
    const populated = await Message.findById(message._id)
      .populate('sender', 'username')
      .populate('receiver', 'username');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/messages?sender=&receiver= — get conversation
const getMessages = async (req, res) => {
  try {
    const { sender, receiver } = req.query;

    if (!sender || !receiver) {
      return res.status(400).json({ error: 'Sender and receiver IDs are required' });
    }

    const messages = await Message.find({
      $or: [
        { sender, receiver },
        { sender: receiver, receiver: sender },
      ],
    })
      .populate('sender', 'username')
      .populate('receiver', 'username')
      .sort({ timestamp: 1 });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PUT /api/messages/read — mark all messages from sender→receiver as read
const markAsRead = async (req, res) => {
  try {
    const { sender, receiver } = req.body;

    if (!sender || !receiver) {
      return res.status(400).json({ error: 'sender and receiver are required' });
    }

    const result = await Message.updateMany(
      { sender, receiver, read: false },
      { $set: { read: true } }
    );

    res.status(200).json({ updated: result.modifiedCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { sendMessage, getMessages, markAsRead };

