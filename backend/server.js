import dotenv from "dotenv";
import express from "express";
import http from "http";
import cors from "cors";
import connectDB from "./config/db.js"
import authRoutes from "./routes/auth.js";
import messageRoutes from "./routes/messages.js";
import Message from "./models/Message.js"
import jwt from "jsonwebtoken";
import {Server} from "socket.io";

const app = express();
dotenv.config();
const server = http.createServer(app);


const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI);

app.use(express.json());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000'
}));

app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);



io.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token;
  if (!token) return next(new Error('Auth token missing'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded; 
    next();
  } catch (err) {
    next(new Error('Invalid token'));
  }
});



io.on('connection', (socket) => {
  console.log('user connected', socket.user?.name);



  socket.broadcast.emit('user:joined', { id: socket.user.id, name: socket.user.name });



  socket.on('message:send', async (payload) => {
    const text = (payload.text || '').trim();

    if (!text) return;
    if (text.length > 500) return; 
    try {
      const msg = new Message({
        senderId: socket.user.id,
        senderName: socket.user.name,
        text
      });
      await msg.save();
      const msgToEmit = {
        _id: msg._id,
        senderId: msg.senderId,
        senderName: msg.senderName,
        text: msg.text,
        createdAt: msg.createdAt
      };
      io.emit('message:new', msgToEmit); 
    } catch (err) {
      console.error('Error saving message', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('user disconnected', socket.user?.name);
    socket.broadcast.emit('user:left', { id: socket.user?.id, name: socket.user?.name });
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
