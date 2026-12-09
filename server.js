// Small web server for Heroku: serves the built app from dist/.
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, 'dist');
const app = express();

// Hashed build files never change, so they can be cached for a long time.
app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }));
// Everything else (index.html, sw.js, manifest) must always be checked for updates.
app.use(express.static(dist, { maxAge: 0, etag: true }));
app.use((_req, res) => res.sendFile(path.join(dist, 'index.html')));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Star Explorer running on port ${port}`));
