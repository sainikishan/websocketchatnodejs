import http from 'node:http';
import { WebSocketServer } from 'ws';
import fs from 'node:fs/promises';
import path from 'node:path';

const PORT = process.env.PORT || 9000;

const httpServer = http.createServer(async (req, res) => {
    const html = await fs.readFile(
        path.join(process.cwd(), 'index.html'),
        'utf8'
    );

    res.writeHead(200, {
        'Content-Type': 'text/html'
    });

    res.end(html);
});

const wsServer = new WebSocketServer({
    server: httpServer
});

const clients = new Set();

wsServer.on('connection', (socket) => {

    console.log('✅ Client Connected');

    clients.add(socket);

    socket.send(JSON.stringify({
        type: 'system',
        username: 'System',
        message: 'Welcome to Chat',
        time: new Date().toLocaleTimeString()
    }));

    socket.on('message', (data) => {

        try {

            const payload = JSON.parse(data.toString());

            console.log(
                `${payload.username}: ${payload.message}`
            );

            clients.forEach((client) => {

                if (client.readyState === 1) {

                    client.send(JSON.stringify({
                        type: 'chat',
                        username: payload.username,
                        message: payload.message,
                        time: new Date().toLocaleTimeString()
                    }));

                }

            });

        } catch (error) {

            console.log(error.message);

        }

    });

    socket.on('close', () => {

        clients.delete(socket);

        console.log('❌ Client Disconnected');

    });

});

httpServer.listen(PORT, () => {
    console.log(
        `🚀 Server running at http://localhost:${PORT}`
    );
});