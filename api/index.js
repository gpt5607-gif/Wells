// Single Vercel function for every /api/* route (see the rewrite in vercel.json).
export { handle as default } from './_lib/app.js';
