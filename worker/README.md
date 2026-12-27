# CICAN Redbubble Studio — AI vision setup

The public site remains on GitHub Pages. Image-to-SEO runs through a separate Cloudflare Worker so the OpenAI API key is never placed in browser code.

## One-time setup

1. Create a Cloudflare account and open **Workers & Pages**.
2. Install Node.js, then from this repository's `worker` directory run:
   ```bash
   npx wrangler login
   npx wrangler secret put OPENAI_API_KEY
   npx wrangler deploy
   ```
3. When prompted for the secret, paste an OpenAI API key created in the OpenAI API dashboard. API usage is billed separately from a ChatGPT subscription. Never commit the key to GitHub or paste it into the website.
4. Copy the deployed Worker URL (it will look like `https://cican-redbubble-seo.<your-subdomain>.workers.dev`).
5. Open CICAN Redbubble Studio, paste that Worker URL into **AI service connection**, and save it in your browser if desired. The page currently keeps it in the field only; it is not transmitted except when making the generation request.

## Protection and limits

- The Worker accepts requests only from the CICAN GitHub Pages origin.
- It accepts PNG, JPEG and WebP images up to 8 MB.
- It applies a per-IP limit of 10 requests per 60 seconds.
- The OpenAI API key is stored as a Cloudflare Worker secret.
- Do not remove the rate limit or origin check. Monitor API usage and set a spending limit/budget alert in the OpenAI platform.

## Model behaviour

The Worker uses GPT-4.1 mini with image input. It requests a JSON title, one main tag, exactly 14 distinct additional tags and a product description. It checks the response shape before returning it to the browser. Always review the generated listing for accuracy before publishing.

## Deployment

Deploy Worker changes from this directory with `npx wrangler deploy`. The GitHub Pages workflow deploys the static website independently.
