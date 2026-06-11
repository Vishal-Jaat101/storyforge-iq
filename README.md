The app is structured with a pluggable Microsoft Foundry IQ layer. In demo mode it uses local stubs; with valid credentials it connects to a Foundry IQ knowledge base using the recommended agentic retrieval pattern from Microsoft’s docs.

# StoryForge IQ

StoryForge IQ is a creative web app that turns your custom world lore into grounded stories and quests.  
You paste or write the “world bible” for your universe, add a prompt like *“Create a quest where a young mage must find a stolen moonstone”*, and the app generates a story plus the lore snippets it used as context.

> Built for the **Creative Apps – GitHub Copilot** track. Designed to integrate with **Microsoft Foundry IQ** as the intelligence layer for knowledge retrieval.

---

## Features

- ✨ **Lore-aware story generation** – generate stories and quests that stay consistent with user-provided world lore.
- 🧠 **Microsoft IQ–ready architecture** – a pluggable integration layer for **Foundry IQ** knowledge bases and **agentic retrieval**.[web:21][web:26][web:89]
- 💬 **Grounded context display** – shows which lore snippets were used to generate each story.
- 🛠️ **GitHub Copilot–assisted codebase** – project planned, scaffolded, and iteratively refined using Copilot Chat and inline suggestions.

---

## Architecture

- **Frontend**: Minimal HTML + vanilla JavaScript (`frontend/index.html`, `frontend/app.js`)
  - Textareas for world lore and prompt
  - “Generate Story” button calling `/api/generate-story`
  - Displays generated story and context snippets

- **Backend**: Node.js + Express (`backend/server.js`)
  - `POST /api/generate-story`:
    1. Upserts lore into a Microsoft Foundry IQ knowledge base (when enabled).
    2. Queries the knowledge base using agentic retrieval to get relevant snippets.[web:21][web:26]
    3. Calls an LLM (Azure OpenAI) with those snippets to synthesize a grounded story.[web:91]
  - Supports **demo mode** (no external services) for local development.

- **Configuration**: `.env`
  - Controls port, demo vs IQ mode, and (optionally) Foundry IQ / Azure OpenAI endpoints and keys.

---

## Microsoft IQ Integration

StoryForge IQ is designed around the **Foundry IQ** intelligence layer:

- **Knowledge base**: In a real deployment, the user’s lore entries are stored as documents in a Foundry IQ knowledge base backed by Azure AI Search.[web:20][web:26][web:86]
- **Agentic retrieval**: For each prompt, the backend would query the knowledge base using agentic retrieval to select the most relevant passages, following the patterns from Microsoft’s quickstarts.[web:21][web:23][web:91]
- **Grounded generation**: Retrieved snippets are injected into the LLM prompt so generated stories remain consistent with the stored lore and can show which source snippets were used.

In this hackathon version, the code is structured with a **pluggable IQ layer**:

- When `FOUNDRY_IQ_ENABLED=false` (default), the app runs in **demo mode**:
  - `upsertLoreToKnowledgeBase` and `queryKnowledgeBase` are local stubs.
  - The UI still clearly shows a “Context Used (from IQ)” section to demonstrate the concept.
- When `FOUNDRY_IQ_ENABLED=true` and credentials are provided, the commented sections in `server.js` can be completed using:
  - **Foundry IQ knowledge base APIs** for document upsert and querying.[web:21][web:23][web:26]
  - **Azure OpenAI** chat completions for grounded story generation.[web:91]

This design demonstrates a clear path from local demo to a fully grounded Microsoft IQ–powered creative agent.

---

## GitHub Copilot Usage

GitHub Copilot was used throughout development to meet the track requirement:

1. **Plan Mode**
   - Prompt: *“Plan a small web app called StoryForge IQ with a Node.js backend and a simple HTML frontend that integrates (architecturally) with Microsoft Foundry IQ as a knowledge layer.”*
   - Copilot generated an initial project structure and task list, which I adapted into this repo.

2. **Agent / Chat Mode**
   - Generated initial versions of:
     - `backend/server.js` Express setup
     - `frontend/app.js` fetch logic and error handling
   - Prompts like:
     - *“Create an Express route `/api/generate-story` that accepts JSON and returns a story string plus context snippets.”*
     - *“Show a basic HTML page with two textareas and a button to call this endpoint, then render the response.”*

3. **Inline Chat / Refactor**
   - Used on selected code blocks for:
     - Improving error handling around `fetch` calls
     - Adding CORS configuration
     - Cleaning up console logs and comments

Screenshots and conversation snippets with Copilot can be provided to judges on request to demonstrate usage.

---

## Running the Project (Demo Mode)

Requirements:

- Node.js (LTS)
- npm

Steps:

```bash
# 1. Clone repo and install dependencies
npm install

# 2. Create .env file
# (Default demo mode – no external services needed)
echo PORT=3000 > .env
echo FOUNDRY_IQ_ENABLED=false >> .env

# 3. Run backend
node backend/server.js
# -> server.js file is running
# -> StoryForge IQ backend listening on http://localhost:3000
```

Then open `frontend/index.html` in your browser:

- Enter some **world lore** (e.g., info about the Moon Guild and Arka).
- Enter a **prompt** (e.g., *“Create a quest where a young mage must find a stolen moonstone.”*).
- Click **Generate Story** to see a demo story and context snippet.

---

## (Optional) Enabling a Real Foundry IQ + Azure OpenAI Integration

If you have access to Microsoft Foundry and Azure resources (e.g., free student credits or hackathon subscription):

1. Follow Microsoft docs to:
   - Create a Foundry project and **Foundry IQ knowledge base** on Azure AI Search.[web:20][web:26][web:86][web:91]
   - Deploy an Azure OpenAI chat model.

2. Fill `.env`:

```env
FOUNDRY_IQ_ENABLED=true
FOUNDRY_IQ_ENDPOINT=...
FOUNDRY_IQ_KB_ID=...
FOUNDRY_IQ_API_KEY=...
AZURE_OPENAI_ENDPOINT=...
AZURE_OPENAI_API_KEY=...
AZURE_OPENAI_DEPLOYMENT=...
```

1. Complete the commented sections in:
   - `upsertLoreToKnowledgeBase`
   - `queryKnowledgeBase`
   - `generateStoryWithLLM`

using the request shapes from the official Foundry IQ + agentic retrieval and Azure OpenAI documentation.[web:21][web:23][web:26][web:91]

---

## Future Improvements

- Character-specific chat agents grounded in individual character sheets.
- Branching story paths with choices and state tracking.
- MCP server wrapper so GitHub Copilot in VS Code can call StoryForge IQ tools directly from the editor.
