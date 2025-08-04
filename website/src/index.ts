import express from 'express';
import axios from 'axios';
import { Server } from 'socket.io';
import http from 'http';

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));
app.use(express.json());

// Socket.IO client sẽ gửi message, Node.js chuyển đến Rasa và trả lại
io.on('connection', (socket) => {
  console.log('Client connected');

  socket.on('user_message', async (msg) => {
    try {
      const response = await axios.post('http://localhost:5005/webhooks/rest/webhook', {
        sender: 'user',
        message: msg,
      });

      for (const res of response.data) {
        socket.emit('bot_response', res.text);
      }
    } catch (err) {
      console.error(err);
      socket.emit('bot_response', 'Có lỗi xảy ra.');
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server listening at http://localhost:${PORT}`);
});
