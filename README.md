# AURA Stress relifer

The Aura wellness web app and its setup documentation.

**Live prototype:** [Open AURA Stress relifer](https://mohjalal484-glitch.github.io/AURA-Stress-relifer/)

The GitHub Pages prototype is public. It runs guided replies in the browser. Online AI replies require a separately hosted service and opt-in in Settings. Wearable readings can be imported as CSV; direct Apple Health and Health Connect access requires the native apps.

## Website and documentation

- [Standalone HTML website](./index.html)
- [Website files](./aura-companion/)
- [Website guide](./aura-companion/README.md)
- [Optional AI service guide](./aura-service/README.md)

The website includes English and Malayalam guided conversations, mood check-ins, adaptive themes, a calm toolkit, journaling, and wearable CSV imports.

## Open the standalone HTML file

Download `index.html` and open it in a browser. The file includes the styles and scripts. GitHub's file view displays the code. Download the file to run it, or serve it with a web host.

Some browser features, including microphone input, depend on browser permissions and a secure web address. The standalone file does not register a service worker or provide the optional AI service. To regenerate it after editing the source, run `python3 build-html.py` from the repository root.

## Run with GitHub Codespaces

1. On the repository page, select **Code**, then **Codespaces** and **Create codespace on main**.
2. Wait for the workspace to start Aura. In the **Ports** panel, open port **8787** while signed in to GitHub.
3. Stop the codespace when finished to avoid ongoing compute usage.

Keep the forwarded port private. Codespaces usage and storage may incur charges depending on your quota. The repository page displays the source files; the running website opens through the forwarded port.

The app works with local guided replies without an API key. Optional generated replies require a configured OpenAI API key on the server and explicit opt-in in Aura Settings. Do not commit keys or personal health records.

## Run locally

With Node.js 20 or newer, run `node aura-service/server.mjs` from the repository root and open http://127.0.0.1:8787. This address is available on the computer running the service.

## Privacy and wearables

Mood entries and journals are stored in the browser. The web app can import a wearable CSV in Insights and link available readings to a check-in. Browser access to Apple Health and Health Connect is unavailable. Native integrations live in the separate mobile projects.

The app does not diagnose stress. Speech recognition may use your browser's speech provider.
