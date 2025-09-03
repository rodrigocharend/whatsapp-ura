require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();
app.use(bodyParser.json());

const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;

// Rota de verificação do webhook (GET)
app.get('/webhook', (req, res) => {
  const verify_token = "meu_token_verificacao"; // Token que você define
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token === verify_token) {
    console.log('Webhook verificado com sucesso');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Rota principal do webhook (POST)
app.post('/webhook', async (req, res) => {
  try {
    const data = req.body;
    if (data.entry) {
      const messages = data.entry[0].changes[0].value.messages;
      if (messages) {
        for (let message of messages) {
          const from = message.from;
          const text = message.text?.body?.toLowerCase() || "";

          let reply = "👋 Olá! Digite: 1 - Vendas | 2 - Suporte | 3 - Financeiro";

          if (text === "1") reply = "Você escolheu Vendas. Deseja falar com um atendente humano?";
          else if (text === "2") reply = "Suporte técnico: descreva seu problema.";
          else if (text === "3") reply = "Financeiro: deseja 2ª via de boleto ou falar com o setor?";

          await axios.post(`https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`, {
            messaging_product: "whatsapp",
            to: from,
            type: "text",
            text: { body: reply }
          }, {
            headers: { Authorization: `Bearer ${TOKEN}` }
          });
        }
      }
    }
    res.sendStatus(200);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

// Inicia servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Webhook rodando na porta ${PORT}`));