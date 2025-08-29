const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// ---------- CONFIG ----------
const CLIENTS = ["matTest-one"]; // Add more client IDs here
const API_ENDPOINT = 'https://api.macrosales.ae/v2/contacts/create';
const API_HEADERS = {
    Authorization: "Bearer YOUR_TOKEN_HERE",
    AppId: "3",
    Host: "api.macrosales.ae"
};
// ----------------------------

function createClient(clientId) {
    const startTime = Date.now() / 1000;

    const client = new Client({
        puppeteer: { args: ['--no-sandbox'] },
        authStrategy: new LocalAuth({ clientId })
    });

    // QR code event
    client.on('qr', qr => {
        console.log(`[${clientId}] QR received`);
        qrcode.generate(qr, { small: true });
    });

    // Client ready
    client.on('ready', () => {
        console.log(`[${clientId}] Client is ready!`);
    });

    // Handle incoming messages
    client.on('message', async message => {
        if (message.timestamp < startTime) return;

        const contact = await message.getContact();
        console.log(`[${clientId}] Message from ${contact.number}:`, message.body);
        console.log(contact)

        // Uncomment this block if you want to send payload to API
        
        try {
            const response = await axios.post("http://127.0.0.1:5000/searchContact",{number:contact.number,message:message.body});
            console.log(`[${clientId}] ✅ API Response:`, response.data);
        } catch (err) {
            console.error(`[${clientId}] ❌ API Error:`, err.response?.data || err.message);
        }
        
    });

    // Handle commands
    client.on('message_create', message => {
        if (message.body.toLowerCase() === 'q dice tu friki') {
            message.reply('Friki sera tu madre!');
        }
    });

    // Handle disconnected / session invalid
    client.on('disconnected', async reason => {
        console.log(`[${clientId}] Disconnected:`, reason);

        const sessionPath = path.join(__dirname, `.wwebjs_auth/session-${clientId}`);
        try {
            await client.destroy(); // 🔥 ensure Puppeteer closes
            fs.rmSync(sessionPath, { recursive: true, force: true });
            console.log(`[${clientId}] Session folder deleted.`);
        } catch (err) {
            console.error(`[${clientId}] Could not delete session:`, err);
        }

        // Recreate client to allow new QR scan
        console.log(`[${clientId}] Re-initializing client for new QR...`);
        createClient(clientId);
    });

    client.initialize();
    return client;
}

// Initialize all clients
CLIENTS.forEach(id => createClient(id));

