const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.post('/claude', async (req, res) => {
  try {
    const { apiKey, payload } = req.body;
    if (!apiKey) return res.status(400).json({ error: { message: 'API key no proporcionada' } });
    if (!payload) return res.status(400).json({ error: { message: 'Payload vacío' } });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'Tasty Care API' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Tasty Care server running on port ${PORT}`));
