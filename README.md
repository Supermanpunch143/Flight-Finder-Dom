# Flight Finder — Deploy Guide

Globe-based flight search. Type a command ("Indore to Hong Kong cheapest"); Claude web-searches fares on Indian, European, Chinese/HK and US booking sites plus the weather, and a plane flies each route on a 3D Earth. Any of ~6,000 IATA airports works.

## What's new
- Round trip: the return flights are mandatory in the search prompt and the plane now flies the way home too (light-blue arcs). If a site gave no return details, the globe shows the mirror of the outbound route.
- Cheapest days calendar at the very bottom of the results: pick a month, press Find cheapest days; each day shows the lowest fare found and the site that showed it. Tap a day for the site name, price and a link to that site for that date. It is one extra search (about 5 web searches).
- The search toolbar now moves into the results and scrolls up with them.
- Plane flies the real legs of the selected itinerary (layovers included); other options show as dim arcs. Tap any option to fly it. Replay button on the globe.
- Searches 4 site groups: India (MakeMyTrip, Goibibo, Cleartrip, ixigo, EaseMyTrip, Yatra, Paytm, Skyscanner India, Google Flights), Europe (Skyscanner, momondo, Kiwi, eDreams, Opodo, Liligo, Kayak), China/HK (Trip.com, Ctrip, Fliggy, Qunar, Agoda), USA (Google Flights, Kayak, Expedia, Priceline, Orbitz, CheapOair, Skiplagged). The same itinerary found on several sites is merged, with every site's price shown.
- Filters: max price, class (economy / premium / business / first), airlines, stops, site region, sort (cheapest / fastest / best value).
- "Check this route on every site" opens each site's own search page for your route, date and class.

## Files (keep this layout)
```
index.html  package.json  vite.config.js
api/search.js            <- serverless function (holds your API key)
api/calendar.js          <- serverless function for the cheapest-days calendar (same API key)
src/main.jsx  src/App.jsx  src/airports.json
public/textures/         <- 4 Earth images (earth_atmos_2048.jpg, earth_clouds_1024.png, earth_normal_2048.jpg, earth_specular_2048.jpg)
```

## Deploy
1. Get an API key at https://console.anthropic.com (Settings -> API Keys).
2. Put every file above (with the `api/`, `src/` and `public/` folders) in a GitHub repo. To update an existing repo, replace `src/App.jsx` and `api/search.js` (and add `public/textures`).
3. Vercel -> Add New -> Project -> import the repo. Before Deploy, add env var `ANTHROPIC_API_KEY`.
4. Deploy, open the URL, bookmark it.

## Run locally
```
npm install
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local
npx vercel dev      # http://localhost:3000
```

## Cost & limits
- Each search = model tokens + up to (regions + 2) web searches, max 7 (billed per search). Untick regions under the search box to search fewer sites and spend less. Set a spend limit at console.anthropic.com.
- Changing Class re-runs the search (fares differ by class).
- The calendar is one more search each time you press its button (limit 4 per minute per IP).
- The API route limits each IP to 5 searches/minute and caps the command at 200 characters.
- Fares are read from web-search snippets by an AI: they can be stale or wrong, and foreign-currency prices are converted to INR at an approximate rate. Verify on the booking site before paying.
- Some sites (EaseMyTrip, Yatra, eDreams, Opodo, Fliggy, Qunar) have no public search link, so their button opens the flights page, not your exact search.

## If something breaks
- Error text shows the cause (missing key, rate limit, timeout, no fares).
- "Search timed out": function limit is 60s (`maxDuration` in api/search.js). Searching all 4 regions can need longer; on Vercel Pro raise it (e.g. 120) or untick a region.
- Blank globe: hard refresh (Ctrl+Shift+R); needs WebGL.
