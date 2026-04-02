Netid: dbedi
Name: Dilshan Bedi
GitHub Repo: https://github.com/dbedi06/CSS-382-Projects
Idea: Make a simple website that uses a database of recipes to create interactive pages for each recipe. Ingredients and measurements should be interactive also. It should also include alternatives for certain ingredients/allergens.

## Run the app

1. Install dependencies:
   - `cd /Users/dilshanbedi/Documents/CSS-382-Projects/Short AI Project`
   - `npm install`
2. Start server:
   - `npm start`
3. Open browser:
   - `http://localhost:3000`

## Notes

- Backend is in `server.js` using Express and SQLite (`data/recipes.db`).
- The client uses `fetch('/api/recipes?detail=1')` from `script.js`.
- Seed database automatically from `data/recipes.json` on startup.
- Use `npm run seed` to force reseed database.
