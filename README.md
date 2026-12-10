# BEAT AI

A responsive AI music creator web app built with Node.js, Express and the ElevenLabs Music API.

## Deploy on Render

1. Upload all files and folders in this project to the root of your GitHub repository.
2. In Render, create a **Web Service** and connect that repository.
3. Use these settings:
   - Runtime: Node
   - Build command: `npm install`
   - Start command: `npm start`
4. Before deployment, add an environment variable in Render:
   - Key: `ELEVENLABS_API_KEY`
   - Value: your API key (keep it secret; never put it in GitHub or share it in chat).
5. Deploy the service.

## Important costs and safety

- The website itself can be visited without charge, but the music-generation API is available only to eligible paid API subscribers and generation usage may cost money.
- The API key must remain in Render's environment variables, never in browser code or a public repository.
- This starter includes a simple per-IP limit of 3 generations per hour. It is not sufficient protection for a large public launch; add authentication, abuse prevention, spending limits and monitoring before inviting many users.
- Do not promise unlimited free generations unless the operating costs are funded.
- If account eligibility, age requirements, or payment authorization apply, ask a parent or guardian to help.

## Local test

Install Node.js 20 or newer, then run:

```bash
npm install
npm start
```

Open `http://localhost:3000`.

Without `ELEVENLABS_API_KEY`, the interface loads but song generation displays a setup message.
