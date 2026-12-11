// Import Express.js
const crypto = require('crypto');
const express = require('express');

function calculateHmacSignature(payload, secret) {
  return crypto.createHmac('sha256', secret)
    .update(payload)
    .digest('hex'); // Change to 'base64' if needed
}

// Create an Express app
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Set port and verify_token
const port = process.env.PORT || 3000;
const verifyToken = process.env.VERIFY_TOKEN;

// Route for GET requests
app.get('/', (req, res) => {
  const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': token } = req.query;

  if (mode === 'subscribe' && token === verifyToken) {
    console.log('WEBHOOK VERIFIED');
    res.status(200).send(challenge);
  } else {
    res.status(403).end();
  }
});

// Route for POST requests
app.post('/', (req, res) => {
  console.log('Signature:', req.get('X-Hub-Signature-256'));
  console.log(`Raw data ${JSON.stringify(req.body)}`);
  console.log(`Hash raw ${calculateHmacSignature(req.body)}`);
  console.log(`Hash string ${calculateHmacSignature(JSON.stringify(req.body))}`);
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
  console.log(`\n\nWebhook received ${timestamp}\n`);
  console.log(JSON.stringify(req.body, null, 2));
  res.status(200).end();
});

// Start the server
app.listen(port, () => {
  console.log(`\nListening on port ${port}\n`);
});
