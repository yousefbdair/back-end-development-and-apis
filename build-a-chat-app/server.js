import http from 'http';
import fs from 'fs';
import { WebSocketServer } from 'ws';

const PORT = 3001;

const server = http.createServer((req, res) => {
  fs.readFile("./public/index.html", (err, data) => {
    if (err) {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("Error loading index.html");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(data);
  });
});

// 2. WebSocket server
const wss = new WebSocketServer({ server });

// Send a message to all connected clients
function broadcast(message) {
  const data = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      // 1 = WebSocket.OPEN
      client.send(data);
    }
  });
}

// 3. Connection listener
wss.on("connection", (socket, req) => {
  // 4. Get username and announce join
  const username = new URL(req.url, "http://localhost").searchParams.get(
    "username",
  );

  broadcast({ type: "system", text: `${username} joined` });

  // 5. Chat messages
  socket.on("message", (raw) => {
    try {
      const { username, text } = JSON.parse(raw.toString());
      broadcast({ type: "chat", username, text });
    } catch (e) {
      console.error("Invalid message received:", e.message);
    }
  });

  // 6. Disconnect
  socket.on("close", () => {
    broadcast({ type: "system", text: `${username} left` });
  });
});

// 7. Start server
server.listen(PORT, () => {
  console.log("Chat server running at http://localhost:3001");
});