import express from "express";
const router = express.Router();
import auth from "../middleware/auth.js";
import Message from "../models/Message.js";

router.get('/', auth, async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: 1 }).limit(100).populate('senderId','name');
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

export default router;
