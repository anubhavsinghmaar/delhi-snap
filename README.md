# SnapDelhi

A local-only, privacy-focused planning tool for photographers and travel enthusiasts in Delhi.

## How to Run
1.  Simply open the `index.html` file in your preferred web browser (Chrome, Firefox, Safari, etc.).
    *   You can double-click the file in your file explorer.
    *   Or right-click -> Open With -> Google Chrome.

## API Keys
SnapDelhi uses **Perplexity AI** for deep web research and **Google Gemini** for reasoning and content generation.
**No API keys are hardcoded.** You must provide your own keys.

1.  **Get a Perplexity API Key**: [https://docs.perplexity.ai/](https://docs.perplexity.ai/)
2.  **Get a Google Gemini API Key**: [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
3.  Open SnapDelhi (`index.html`).
4.  Click the **Settings** (gear icon) in the top right.
5.  Paste your keys and click **Save Keys**.

## Privacy
*   **Local Only**: This website runs entirely on your machine.
*   **Secure Storage**: API keys are stored in your browser's `localStorage` and are never sent to any server other than the official Perplexity and Gemini API endpoints.
