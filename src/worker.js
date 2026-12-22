/**
 * Worker entry point for d7solutions.net.
 *
 * Static pages in site/ are served by Cloudflare without running this code.
 * Only /api/* (and URLs with no matching page) reach it; see [assets] in wrangler.toml.
 */
import * as contact from "./api/contact.js";
import * as health from "./api/health.js";
import * as flush from "./api/alerts/flush.js";

const ROUTES = {
  "/api/contact": contact,
  "/api/health": health,
  "/api/alerts/flush": flush,
};

export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname.replace(/(.)\/$/, "$1");
    const route = Object.hasOwn(ROUTES, path) ? ROUTES[path] : null;
    if (!route) return env.ASSETS.fetch(request);   // serves the page or the custom 404

    const handler = { GET: route.onRequestGet, POST: route.onRequestPost }[request.method];
    if (!handler) return new Response("Method not allowed", { status: 405 });
    return handler({ request, env, waitUntil: ctx.waitUntil.bind(ctx) });
  },
};
