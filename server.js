require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const { OpenAI } = require('openai');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json());
app.use(express.static('public'));

// Middleware to verify Lark SDK signature
function generateSignature(url, timestamp, nonce) {
  const appSecret = process.env.LARK_APP_SECRET;
  const str = `${timestamp}${nonce}${appSecret}`;
  return crypto.createHash('sha256').update(str).digest('hex');
}

// API endpoint to get SDK signature
app.get('/api/signature', (req, res) => {
  const url = req.query.url;
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = crypto.randomBytes(16).toString('hex');
  const signature = generateSignature(url, timestamp, nonce);

  res.json({
    data: {
      appId: process.env.LARK_APP_ID,
      timestamp: timestamp,
      noncestr: nonce,
      signature: signature
    }
  });
});

// API endpoint for translation
app.post('/api/translate', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required' });
    }

    // Call OpenAI API for translation
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: '用最口语最随意的英文翻译这句话，像跟朋友聊天一样。用日常用语，不要正式，可以用缩写。要简单，短句。'
        },
        {
          role: 'user',
          content: text
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    const translation = response.choices[0].message.content.trim();

    res.json({
      success: true,
      translation: translation,
      original: text
    });
  } catch (error) {
    console.error('Translation error:', error);
    res.status(500).json({
      error: 'Translation failed',
      details: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
