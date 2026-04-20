const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });

// Store connected clients by their 9-digit ID
const clients = new Map();

wss.on('connection', (ws) => {
    ws.on('message', (message) => {
        const data = JSON.parse(message);

        if (data.type === 'register') {
            clients.set(data.id, ws);
            console.log(`Client ${data.id} registered.`);
        } 
        else if (data.target && clients.has(data.target)) {
            // Route offers, answers, and ICE candidates to the specific target
            clients.get(data.target).send(JSON.stringify(data));
        }
    });

    ws.on('close', () => {
        // Clean up when someone disconnects
        for (let [id, client] of clients.entries()) {
            if (client === ws) {
                clients.delete(id);
                console.log(`Client ${id} disconnected.`);
                break;
            }
        }
    });
});

console.log("Signaling server running...");