# Aura AI service

A small Node.js 20+ development relay for the OpenAI Responses API. The iPhone app sends conversation text to the configured HTTPS endpoint only after the user enables online replies. The relay forwards that text to OpenAI.

## Local development

Set `OPENAI_API_KEY` in the server environment and run

```sh
node server.mjs
```

The service listens on 127.0.0.1:8787. Run `node test.mjs` for offline helper tests. Optionally set `OPENAI_MODEL` to a model available to your API project. API usage may incur charges separately from ChatGPT.

## iPhone use

The app requires a privately hosted HTTPS endpoint reachable from your iPhone, ending in `/api/reply`. The loopback development address is not reachable from a phone. This relay has no account system and is not ready for public hosting. Use a private hosting environment with access restricted to your devices before deploying it. Keep the API key in the server environment and out of the app.

The service requests `store: false` from the API. Review the provider's data handling terms before sending sensitive information.
