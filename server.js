import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const openRouterKey = process.env.OPENROUTER_API_KEY;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/openrouter-chat', async (req, res) => {
  if (!openRouterKey) {
    return res.status(500).json({ error: 'OPENROUTER_API_KEY is not configured.' });
  }

  const { messages } = req.body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Missing messages array in request body.' });
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openRouterKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: 'fallback',
        models: [
          'nvidia/nemotron-3-super-120b-a12b',
          'google/gemma-4-31b-it',
          'openai/gpt-oss-20b',
        ],
        max_tokens: 512,
        temperature: 0.7,
        messages,
      }),
    });

    const responseText = await response.text();
    let data = null;
    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = null;
    }

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message ?? data?.error ?? `OpenRouter returned status ${response.status}`,
        raw: responseText,
      });
    }

    if (!data) {
      return res.status(502).json({
        error: 'OpenRouter returned invalid JSON or empty response.',
        raw: responseText,
      });
    }

    return res.json(data);
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

app.listen(port, () => {
  console.log(`OpenRouter proxy listening on http://localhost:${port}`);
});
