// frontend/app.js

const backendBaseUrl = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {
    const loreTextEl = document.getElementById('loreText');
    const userPromptEl = document.getElementById('userPrompt');
    const generateBtn = document.getElementById('generateBtn');
    const statusEl = document.getElementById('status');
    const storyOutputEl = document.getElementById('storyOutput');
    const contextOutputEl = document.getElementById('contextOutput');

    generateBtn.addEventListener('click', async () => {
        const loreText = loreTextEl.value.trim();
        const userPrompt = userPromptEl.value.trim();

        if (!loreText || !userPrompt) {
            alert('Please fill both lore and prompt.');
            return;
        }

        statusEl.textContent = 'Generating...';
        storyOutputEl.textContent = '';
        contextOutputEl.innerHTML = '';

        try {
            const response = await fetch(`${backendBaseUrl}/api/generate-story`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ loreText, userPrompt })
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'Request failed');
            }

            const data = await response.json();
            storyOutputEl.textContent = data.story || '(No story returned)';

            if (Array.isArray(data.contextSnippets)) {
                data.contextSnippets.forEach(snippet => {
                    const div = document.createElement('div');
                    div.className = 'context-item';
                    div.textContent = snippet.text || JSON.stringify(snippet);
                    contextOutputEl.appendChild(div);
                });
            } else {
                contextOutputEl.textContent = '(No context snippets returned)';
            }

            statusEl.textContent = 'Done.';
        } catch (err) {
            console.error(err);
            statusEl.textContent = 'Error.';
            alert('Error generating story: ' + err.message);
        }
    });
});