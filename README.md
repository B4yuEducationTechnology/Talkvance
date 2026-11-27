# TalkVance — Always-On Netlify Edition

Free, impact-oriented open-source AI Pronunciation, Phonetics, Speaking Frameworks & Story Shadowing Coach (**AGPL-3.0**), built by **Bayuaji A.I** on top of [Thiago Lobato's ai-pronunciation-trainer](https://github.com/Thiagohgl/ai-pronunciation-trainer).

## Architecture (100% Always-On, \$0/month)
- **Static Global CDN (`public/`)**: All 4 pages, CSS/JS, 6 language sample packs with pre-baked IPA, English IPA lexicon, offline Azerbaijani dictionary, 6 *Molla Nəsrəddin* narrated MP3 stories, 50 pre-generated Azerbaijani phrase MP3s, and PWA (`manifest.json` + `sw.js`).
- **Client-Side AI & Scoring (`public/static/javascript/talkvance-engine.js`)**: Exact Symmetric2 DTW word & letter alignment, multi-language G2P/IPA, acoustic pause detection (`AudioContext`), filler/WPM/framework stage scoring, and offline Azerbaijani word lookup — running locally in the user's browser (~2 ms).
- **Netlify Serverless Functions (`netlify/functions/`)**:
  - `POST /api/transcribe` → Proxies browser audio directly to **Groq Whisper (`whisper-large-v3-turbo`)** (zero FFmpeg required; keeps `GROQ_API_KEY` secret on Netlify).
  - `POST /translate` → Optional online Google Translate proxy.
  - `GET /health` → Health check confirming whether `GROQ_API_KEY` is configured.

## 3-Step Free Deployment on Netlify
1. **Push `netlify_app/` to a public GitHub repository** (keeps TalkVance compliant with AGPL-3.0).
2. **Get a free Groq API Key** at https://console.groq.com/keys.
3. **Connect the GitHub repo on Netlify** (https://app.netlify.com):
   - Netlify automatically reads `netlify.toml` (`publish = "public"`, `functions = "netlify/functions"`).
   - Go to **Site configuration → Environment variables** and add:
     - Key: `GROQ_API_KEY`
     - Value: your Groq API key (`gsk_...`)
     - Scopes: **Functions**
   - Trigger a deploy — your always-on TalkVance site is live!

## Google Play App (Optional \$25 Developer Account)
`public/manifest.json` and `public/sw.js` are already included so you can wrap your live HTTPS Netlify URL into an Android `.aab` using Google's **Bubblewrap / PWABuilder** (Trusted Web Activity) once deployed.
