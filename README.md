# Mesto

A photo gallery with profile editing and likes backed by the Mesto training API.

Copy `.env.example` to `.env.local` and set your group ID and training token. Run `npm ci` and `npm run dev`. Run `npm test` for local checks and `npm run build` to generate `dist`.

Vite embeds `VITE_` values in browser assets. Treat any build made with a real token as containing that token.
