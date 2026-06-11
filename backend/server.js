// backend/server.js
console.log('server.js file is running');

const express = require('express');
const fetch = require('node-fetch');
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Simple health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Route: generate grounded story
app.post('/api/generate-story', async (req, res) => {
    try {
        const { loreText, userPrompt } = req.body;

        if (!loreText || !userPrompt) {
            return res.status(400).json({ error: 'loreText and userPrompt are required' });
        }

        // 1) Send loreText to Foundry IQ knowledge base (index/update document)
        await upsertLoreToKnowledgeBase(loreText);

        // 2) Query the knowledge base for relevant context snippets
        const contextSnippets = await queryKnowledgeBase(userPrompt);

        // 3) Call your LLM (Azure OpenAI or other) with context + prompt
        const story = await generateStoryWithLLM(contextSnippets, userPrompt);

        res.json({
            story,
            contextSnippets
        });

    } catch (err) {
        console.error('Error in /api/generate-story:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(PORT, () => {
    console.log(`StoryForge IQ backend listening on http://localhost:${PORT}`);
});

async function upsertLoreToKnowledgeBase(loreText) {
    if (process.env.FOUNDRY_IQ_ENABLED !== 'true') {
        console.log('upsertLoreToKnowledgeBase: demo mode (no external call)');
        return;
    }

    console.log('upsertLoreToKnowledgeBase: would call Foundry IQ here');

    /*
    const response = await fetch(
      `${process.env.FOUNDRY_IQ_ENDPOINT}/knowledgebases/${process.env.FOUNDRY_IQ_KB_ID}/documents`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': process.env.FOUNDRY_IQ_API_KEY
        },
        body: JSON.stringify({
          id: 'user-lore',
          content: loreText
        })
      }
    );
  
    if (!response.ok) {
      const errText = await response.text();
      console.error('Foundry IQ upsert error:', errText);
    }
    */
}

async function queryKnowledgeBase(userPrompt) {
    if (process.env.FOUNDRY_IQ_ENABLED !== 'true') {
        console.log('queryKnowledgeBase: demo mode (returning fake snippet)');
        return [
            {
                id: 'fake-snippet-1',
                text: 'In the ancient city of Arka, the Moon Guild controls the flow of magic.'
            }
        ];
    }

    console.log('queryKnowledgeBase: would call Foundry IQ here');

    /*
    const response = await fetch(
      `${process.env.FOUNDRY_IQ_ENDPOINT}/knowledgebases/${process.env.FOUNDRY_IQ_KB_ID}:query`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': process.env.FOUNDRY_IQ_API_KEY
        },
        body: JSON.stringify({
          query: userPrompt,
          topK: 5
        })
      }
    );
  
    if (!response.ok) {
      const errText = await response.text();
      console.error('Foundry IQ query error:', errText);
      return [];
    }
  
    const data = await response.json();
    return data.results.map(item => ({
      id: item.id,
      text: item.content
    }));
    */
}

async function generateStoryWithLLM(contextSnippets, userPrompt) {
    if (process.env.FOUNDRY_IQ_ENABLED !== 'true') {
        console.log('generateStoryWithLLM: demo mode (local template)');

        const combinedContext = contextSnippets.map(c => c.text).join('\n');
        return `
[DEMO STORY – replace with real LLM output]
Prompt: ${userPrompt}

Using context:
${combinedContext}

Once, in the ancient city of Arka, a young mage discovered that the Moon Guild
had hidden a powerful artifact. Your quest is to find it before it falls into
the wrong hands...
    `.trim();
    }

    console.log('generateStoryWithLLM: would call Azure OpenAI here');

    /*
    const combinedContext = contextSnippets.map(c => c.text).join('\n');
  
    const response = await fetch(
      `${process.env.AZURE_OPENAI_ENDPOINT}/openai/deployments/${process.env.AZURE_OPENAI_DEPLOYMENT}/chat/completions?api-version=YOUR_API_VERSION`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': process.env.AZURE_OPENAI_API_KEY
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are a creative story generator. Use only the provided world lore. If something is not in the lore, say you do not know.'
            },
            {
              role: 'user',
              content: `World lore:\n${combinedContext}\n\nUser prompt:\n${userPrompt}`
            }
          ]
        })
      }
    );
  
    if (!response.ok) {
      const errText = await response.text();
      console.error('Azure OpenAI error:', errText);
      return 'Error generating story.';
    }
  
    const data = await response.json();
    return data.choices[0].message.content;
    */
}