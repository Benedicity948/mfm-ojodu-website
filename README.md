# MFM Ojodu Region 31

## Development

Use Node.js 22.13 or newer. Install dependencies with `npm install`, then run `npm run dev` to start the Vite site and Express API together. The site proxies `/api` requests to the local API.

The contact form stores submissions in `server/data/contacts.sqlite`. Set `CONTACT_DB_PATH` to choose another SQLite file path. For deployment, keep this file on persistent storage and protect it as it contains personal contact details.

## Production

Run `npm run build`, then `npm start`. The Express server serves the built `dist` site and API on the same origin. It listens on port `3001` by default; set `PORT` to change it. If hosting the frontend separately, configure the host to route `/api` requests to the Express server.

## Cloudinary media

The site can deliver its logo, gallery photos, and videos from Cloudinary. Copy `.env.example` to `.env` and set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. Keep the API secret server-side; never expose it with a `VITE_` variable or commit `.env`.

Compress the gallery videos locally before uploading. The originals remain untouched, and outputs are written to the ignored `.media-staging/videos` directory:

```powershell
npm run media:compress -- --dry-run
npm run media:compress
```

If Windows cannot find FFmpeg, set `FFMPEG_PATH` in `.env` to the full path of `ffmpeg.exe`.

The compressor uses the video allowlist in `src/gallery-videos.json`, so excluded or unreadable files are not compressed or uploaded. The current gallery photos were processed locally in [Squoosh](https://squoosh.app/) with MozJPEG quality 75 and saved to `.media-staging/images` under their original filenames. For future photos, save every optimized image there with the same base filename. If that folder contains an incomplete photo set, migration stops rather than mixing optimized and original photos. If the folder is absent, the originals are uploaded and Cloudinary optimizes delivery with `f_auto,q_auto`.

The migration command is a dry run by default and uses the compressed videos and Squoosh outputs when available:

```powershell
npm run cloudinary:migrate
```

Review the file count and total size against your Cloudinary account limits before uploading. Video uploads use chunked transfer, but chunking does not bypass the current account's 100 MiB per-video limit. Use `--skip-oversized-videos` to upload the assets within that limit while deferring larger videos; deferred videos remain uncheckpointed and the migration reports incomplete. A local progress file lets the migration resume without re-uploading unchanged files. Only videos listed in `src/gallery-videos.json` are considered. To upload the logo, gallery photos, and listed videos, explicitly confirm:

```powershell
npm run cloudinary:migrate -- --confirm
```

For an account that rejects videos over 100 MiB, defer those files while uploading the remaining assets:

```powershell
npm run cloudinary:migrate -- --confirm --skip-oversized-videos
```

Uploads use the `mfm-ojodu-site/` public-ID namespace. Progress is checkpointed locally in the ignored `.cloudinary-migration.json`, so a rerun skips unchanged files after an interruption. Once every resource has uploaded successfully, set `CLOUDINARY_MEDIA_ENABLED=true` in `.env` and rebuild. With that flag enabled, the site uses optimized Cloudinary URLs, excludes local gallery images from the build, and does not copy the local `public/` directory into `dist`.

## Contact API

- `GET /api/health` returns API health status.
- `POST /api/contact` accepts JSON containing `name`, `email`, and `message`; `phone` and `visitDate` are optional.
