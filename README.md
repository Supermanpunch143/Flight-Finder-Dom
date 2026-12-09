# Flight Finder — Deploy Guide

Globe-based flight search. Type a command ("Indore to Hong Kong cheapest"), Claude web-searches fares + weather, and the route is drawn on a 3D Earth. Any of ~6,000 IATA airports works.

## Files (keep this layout)
```
index.html  package.json  vite.config.js
api/search.js            <- serverless function (holds your API key)
src/main.jsx  src/App.jsx  src/airports.json
```

## Deploy
1. Get an API key at https://console.anthropic.com (Settings -> API Keys).
2. Put every file above (with the `api/` and `src/` folders) in a GitHub repo.
3. Vercel -> Add New -> Project -> import the repo. Before Deploy, add env var `ANTHROPIC_API_KEY`.
4. Deploy, open the URL, bookmark it.

## Run locally
```
npm install
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local
npx vercel dev      # http://localhost:3000
```

## Cost & limits
- Each search = model tokens + up to 3 web searches (billed per search). Check current pricing at console.anthropic.com; set a spend limit there.
- The API route limits each IP to 5 searches/minute and caps the command at 200 characters.
- Fares are read from web-search snippets by an AI: they can be stale or wrong. Verify on the airline site before paying.

## If something breaks
- Error text now shows the cause (missing key, rate limit, timeout, no fares).
- "Search timed out": function limit is 60s (`maxDuration` in api/search.js); your Vercel plan may cap it lower.
- Blank globe: hard refresh (Ctrl+Shift+R); needs WebGL.
