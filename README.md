# MFM Ojodu Region 31

## Development

Use Node.js 22.13 or newer. Install dependencies with `npm install`, then run `npm run dev` to start the Vite site and Express API together. The site proxies `/api` requests to the local API.

The contact form stores submissions in `server/data/contacts.sqlite`. Set `CONTACT_DB_PATH` to choose another SQLite file path. For deployment, keep this file on persistent storage and protect it as it contains personal contact details.

## Production

Run `npm run build`, then `npm start`. The Express server serves the built `dist` site and API on the same origin. It listens on port `3001` by default; set `PORT` to change it. If hosting the frontend separately, configure the host to route `/api` requests to the Express server.

## Contact API

- `GET /api/health` returns API health status.
- `POST /api/contact` accepts JSON containing `name`, `email`, and `message`; `phone` and `visitDate` are optional.
