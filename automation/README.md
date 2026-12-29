# AquaNova Daily AI Social Automation

Two **zero-cost** ways to run daily automated Instagram posts (plus optional WhatsApp Status via WAHA):

## Option A — n8n + WAHA via Docker
```bash
cd automation
docker compose up -d
```
1. Open **n8n** at `http://localhost:5678`
2. Import `n8n-daily-instagram-workflow.json`
3. Add environment variables from `.env.example` (Gemini/Groq, Hugging Face, ImgBB/Cloudinary, Meta Graph API)
4. Connect Google Sheets containing rows from `shared/products.json` (add a `posted` column set to `false`)
5. **WhatsApp Status (optional):** Open WAHA dashboard at `http://localhost:3000`, scan the QR code with a **secondary WhatsApp number**, and the workflow posts automatically.

## Option B — Zero-Docker GitHub Actions Cron
If Docker isn't installed or you prefer cloud scheduling at **₹0 cost**, push this repo to GitHub and add secrets matching `.env.example`. `.github/workflows/daily-post.yml` runs `automation/daily-poster.mjs` every day at **10:00 AM IST**.

**Local Dry-Run (works with zero API keys):**
```bash
node automation/daily-poster.mjs --dry-run
```
This saves the preview image & generated caption JSON under `automation/output/`.
