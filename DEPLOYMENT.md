# EPICOGEN — Strict ₹0 Free-Tier Deployment Guide

**EPICOGEN — Create Beyond Imagination.**  
Powered by **EPICO** · Created & Developed by **EpicoPlaysYT**

---

## 1. Strict ₹0 Model Availability Summary

| Capability | Model | Free-Tier API Status | Notes |
| --- | --- | --- | --- |
| Minecraft concept analysis & domain check | `gemini-helium` | **Available (Free Tier)** | Enforces Minecraft-only content & generates missing creative questions |
| Creative question refinement & prompt engineering | `gemini-helium` | **Available (Free Tier)** | Compiles detailed 3D Minecraft YouTube thumbnail prompts |
| Uploaded character skin/reference image analysis | `gemini-helium` | **Available (Free Tier)** | Extracts colors, outfit, armor, headgear, and facial traits to preserve identity |
| Lightweight fast text tasks (optional override) | `gemini-3.5-flash-lite` | **Available (Free Tier)** | Allowed via `GEMINI_TEXT_MODEL=gemini-3.5-flash-lite` |
| Image generation (`gemini-3.1-flash-lite-image`) | — | **Disabled (Paid Only)** | Zero free API tier; requires billing — **never called** |
| Image generation (`gemini-nano-banana-3`) | — | **Disabled (Paid Only)** | Zero free API tier; requires billing — **never called** |
| Image generation (`gemini-3-pro-image`) | — | **Disabled (Paid Only)** | Zero free API tier; requires billing — **never called** |

### Why Paid Image Models Are Blocked
On `server.ts`, an explicit free-tier allowlist (`FREE_TIER_TEXT_MODELS`) permits only `gemini-helium` and `gemini-3.5-flash-lite`. Calling `POST /api/generate-thumbnail` immediately returns HTTP `503` (`FREE_IMAGE_GEN_UNAVAILABLE`, `paidCallMade: false`) without contacting any paid model or returning fake images. When the free-tier text quota is exhausted (`429 / RESOURCE_EXHAUSTED`), users see a clear free-tier reset notice with zero billing prompts.

---

## 2. Environment Variables (`.env.example`)

### Backend Proxy (`server.ts`)
- `GEMINI_API_KEY` — Free-tier Google AI Studio API key (no billing account attached).
- `GEMINI_TEXT_MODEL` — Defaults to `gemini-helium` (only `gemini-helium` and `gemini-3.5-flash-lite` are accepted).
- `ALLOWED_ORIGINS` — Your InfinityFree site URL and local test origin, comma-separated.
- `PORT` — Defaults to `3000`.

### Frontend Build (for InfinityFree)
- `VITE_API_BASE_URL` — Leave empty for same-origin preview; set to your HTTPS backend proxy URL before `npm run build`.

---

## 3. Hosting on InfinityFree (₹0 Setup)

InfinityFree's free tier supports **static files (HTML/CSS/JS/images) and PHP/MySQL only** — it cannot run persistent Node.js servers.
1. Deploy `server.ts` on a free-tier Node.js host (check current free-tier limits on Render, Koyeb, or Railway) with `GEMINI_API_KEY` and `ALLOWED_ORIGINS` configured.
2. Build the frontend: `VITE_API_BASE_URL=https://<your-backend-host> npm run build`.
3. Upload everything inside `dist/` (including `.htaccess` and `src/assets/`) into InfinityFree's `htdocs/` folder.
4. Add your InfinityFree domain under **Firebase Console → Authentication → Settings → Authorized domains**, and enable **Email/Password** in **Authentication → Sign-in method** alongside Google Sign-In.

---

## 4. API Routes

All AI routes require a verified Firebase ID token (`Authorization: Bearer <idToken>`):
- `GET /api/health` — Reports `budgetMode: "free-tier-only"`, active free text model, and disabled paid image status.
- `POST /api/analyze-concept` — Strict Minecraft-only check + missing creative questions (`gemini-helium`).
- `POST /api/analyze-character` — Multimodal analysis of up to 4 uploaded PNG/JPG/JPEG/WEBP Minecraft character skins (`gemini-helium`).
- `POST /api/build-prompt` — Compiles concept, style, answers, and character identity notes into a production-ready Minecraft prompt (`gemini-helium`).
- `POST /api/generate-thumbnail` — Always returns `503 FREE_IMAGE_GEN_UNAVAILABLE` with `paidCallMade: false` (zero billing guarantee).
