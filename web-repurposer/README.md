# RepurposeAI Web App

A simple, beautiful, client-side web app that turns long-form content into 5 platform-specific social media posts using AI.

## Monetization
- Free: Limited uses or demo mode.
- Pro: $12/month or $99/year — unlimited, brand voice customization, scheduling export, team features.
- Use Stripe Payment Links or Lemon Squeezy for instant checkout.
- Host on Vercel, Netlify, or Cloudflare Pages (free tier sufficient for start).

## Deployment (under 5 minutes)
1. Push this folder to GitHub.
2. Import to Vercel/Netlify → automatic deploy.
3. Add custom domain.
4. Replace the Stripe placeholder link with your real Payment Link.
5. For production: Add a thin backend (Cloudflare Workers or Supabase Edge) to proxy AI calls so users don't need their own keys, and charge for credits.

## AI Agent Automation
- The HTML/JS is fully self-contained.
- An agent can update the prompt, add platforms, improve UI, generate marketing copy, or even auto-post generated content.
- Pair with the Chrome extension for a full suite.

## Revenue Potential
Similar tools (Castmagic, Repurpose.io style) make $10k–$30k+ MRR. Niche down further (e.g., for podcasters only, or real estate agents) for faster traction.

## Next
- Add auth + usage tracking (Supabase free tier).
- Integrate Stripe Checkout + webhooks.
- Add more formats (newsletter, YouTube script, etc.).
