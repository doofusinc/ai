# Marlon AI deployment

## GitHub Pages
Upload `index.html`, `style.css`, `app.js`, and `config.js` to the root of your GitHub repository. Enable GitHub Pages: Settings > Pages > Deploy from a branch > main > /(root).

## Cloudflare Worker
1. Create a Cloudflare Worker at https://dash.cloudflare.com/ and replace its code with `worker.js`.
2. In Worker Settings > Variables and Secrets, add a **Secret** named `OPENROUTER_API_KEY` containing your key.
3. Add a text variable `ALLOWED_ORIGIN` with your exact Pages origin, for example `https://YOUR-USERNAME.github.io` (no trailing slash or repository path).
4. Deploy the Worker and copy its `https://...workers.dev` URL.
5. In GitHub `config.js`, replace `https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev` with that URL, then commit.

## Important security note
The API key is not exposed in GitHub code. However, CORS origin checking is **not authentication**: a malicious client can forge Origin outside a browser. Before opening the site to the public, add real authentication, per-user rate limits and spending limits. Otherwise anyone who discovers your Worker endpoint can potentially use your OpenRouter credits. Set an OpenRouter key spending limit and monitor usage. For private testing only, this simple Worker is a starter.

Chats and memories stay in each visitor's browser, not shared between visitors or devices.
