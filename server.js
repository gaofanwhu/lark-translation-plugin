require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const path = require('path');
const { OpenAI } = require('openai');

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');

app.use(express.json());
app.use(express.static(publicDir));

app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Middleware to verify Lark SDK signature
function generateSignature(url, timestamp, nonce) {
  const appSecret = process.env.LARK_APP_SECRET;
  const str = `${timestamp}${nonce}${appSecret}`;
  return crypto.createHash('sha256').update(str).digest('hex');
}

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

// API endpoint to get SDK signature
app.get('/api/signature', (req, res) => {
  const url = req.query.url;
  const appId = process.env.LARK_APP_ID;
  const appSecret = process.env.LARK_APP_SECRET;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  if (!appId || !appSecret) {
    return res.status(500).json({ error: 'Lark app credentials are not configured' });
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = crypto.randomBytes(16).toString('hex');
  const signature = generateSignature(url, timestamp, nonce);

  res.json({
    data: {
      appId,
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
    const openai = getOpenAIClient();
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
  res.json({
    status: 'ok',
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    larkConfigured: Boolean(process.env.LARK_APP_ID && process.env.LARK_APP_SECRET)
  });
});

if (process.env.VERCEL) {
  module.exports = app;
} else {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}
