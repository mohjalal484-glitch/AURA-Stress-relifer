# Aura website

A responsive, installable web app with English and Malayalam guided replies, browser voice input and spoken replies, mood check-ins, adaptive themes, journaling and optional online AI.

## Run

For local use, serve this folder with any static web server. For the optional AI relay, keep this folder beside `aura-service` and run `node aura-service/server.mjs` from the parent folder. Open http://127.0.0.1:8787. Set OPENAI_API_KEY in the server environment before starting if you want AI replies. See the service README for private hosting requirements.

Online replies are disabled until you opt in under Settings. API usage can incur charges. Speech availability depends on the browser and device.

## Wearables

Browsers cannot directly read Apple Health or Health Connect. In Insights, import a simple CSV with columns `timestamp,heart_bpm,hrv_ms,steps_today`. The last row is displayed for the current session only and is not uploaded. The native apps can request data from their respective health platforms.

## Install

For an installable web app, serve over HTTPS or localhost. Use the browser's Install app or Add to Home Screen option. A phone cannot access the Mac's localhost address.

## Privacy

Local reflections, check-ins and journal entries are stored in browser storage. Online replies send conversation text after opt-in. Speech recognition may use an online provider. Aura does not diagnose stress or monitor you continuously.

To pair imported readings with a mood, enable Settings > Wearable check-in linking, then choose a mood on the dashboard. View paired entries in Insights. The website can link only readings imported in the current session.
