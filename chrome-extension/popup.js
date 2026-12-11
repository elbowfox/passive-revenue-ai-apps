document.addEventListener('DOMContentLoaded', async () => {
  const providerSelect = document.getElementById('provider');
  const apiKeyInput = document.getElementById('apiKey');
  const saveBtn = document.getElementById('saveKey');
  const summarizeBtn = document.getElementById('summarize');
  const status = document.getElementById('status');
  const summaryDiv = document.getElementById('summary');

  // Load saved settings
  const data = await chrome.storage.local.get(['provider', 'apiKey']);
  if (data.provider) providerSelect.value = data.provider;
  if (data.apiKey) apiKeyInput.value = data.apiKey;

  saveBtn.addEventListener('click', async () => {
    await chrome.storage.local.set({
      provider: providerSelect.value,
      apiKey: apiKeyInput.value
    });
    status.textContent = 'Settings saved!';
  });

  summarizeBtn.addEventListener('click', async () => {
    const { apiKey, provider } = await chrome.storage.local.get(['apiKey', 'provider']);
    if (!apiKey) {
      status.textContent = 'Please enter and save your API key first.';
      return;
    }
    status.textContent = 'Extracting page text...';
    summaryDiv.textContent = '';

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.body.innerText.slice(0, 15000) // Limit for free tier
      });
      const pageText = results[0].result;
      if (!pageText || pageText.length < 100) {
        status.textContent = 'Not enough text on this page.';
        return;
      }
      status.textContent = 'Summarizing with AI...';
      const summary = await callAI(provider || 'openai', apiKey, pageText);
      summaryDiv.textContent = summary;
      status.textContent = 'Done!';
    } catch (e) {
      status.textContent = 'Error: ' + e.message;
    }
  });
});

async function callAI(provider, apiKey, text) {
  const prompt = `Summarize the following webpage content in 5-7 concise bullet points. Focus on the main ideas, key facts, and takeaways. Be clear and neutral.\n\nContent:\n${text}`;

  if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500
      })
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content || 'No summary returned';
  } else if (provider === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 500,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const data = await res.json();
    return data.content?.[0]?.text || 'No summary';
  } else if (provider === 'grok') {
    const res = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'grok-beta',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500
      })
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content || 'No summary';
  }
  return 'Unsupported provider';
}
