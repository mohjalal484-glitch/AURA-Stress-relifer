# Aura Companion

A private workspace for the Aura wellness web app.

## Open privately with GitHub Codespaces

Create a codespace from this repository. The workspace starts Aura and forwards port 8787. Open the Aura port from the Ports panel while signed in to GitHub. Keep the forwarded port private. Stop the codespace when finished to avoid ongoing compute usage. Codespaces usage and storage may incur charges depending on your quota.

The app works with local guided replies without an API key. Optional generated replies require a configured OpenAI API key on the server and explicit opt-in in Aura Settings. Do not commit keys or personal health records.

## Run locally

From the repository root, run `node aura-service/server.mjs` and open http://127.0.0.1:8787.

## Privacy and wearables

Mood entries and journals are stored in the browser. The web app can import a wearable CSV in Insights and link available readings to a check-in. Browser access to Apple Health and Health Connect is unavailable. Native integrations live in the separate mobile projects.

The app does not diagnose stress. Speech recognition may use your browser's speech provider.
