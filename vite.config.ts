import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Serves /api/phoebe during `npm run dev`.
 *
 * In production Vercel runs everything under api/ as serverless functions.
 * Vite's dev server does not, so without this the composer would fail against
 * a 404 locally and the relay could only ever be tested by deploying.
 *
 * DEV ONLY — `apply: 'serve'`. It never runs in a build and ships nothing.
 * The handler is imported through Vite's own module loader, so it is the same
 * file Vercel deploys, with hot reload, rather than a second copy that could
 * drift from it.
 *
 * THIS BRIDGE IS THE WEAKEST PART OF THE ARRANGEMENT, and it has hidden two
 * production outages (item S6 in BUILD_PLAN.md). Node's http objects are not
 * web Requests, so something has to convert, and whatever converts is a place
 * where development can be kinder than production without anyone noticing.
 *
 * The rules that keep it honest:
 *
 *   1. NEVER SUPPLY WHAT PRODUCTION WOULD NOT. Pass through the method, the
 *      headers and the body as they arrived. Do not default a missing header,
 *      do not normalise a method, do not repair a malformed body. If the
 *      handler needs a header that was not sent, that is a fault to see here
 *      rather than a fault to discover on the deployed site.
 *   2. NEVER READ THE RESULT LOOSELY. The handler must return a Response. If it
 *      returns anything else, say so loudly instead of coping.
 *   3. This file may not grow logic that belongs in the handler.
 */
/**
 * Which relays the dev server will serve. ONE ROW PER ENDPOINT.
 * Anything not on this list is a 404 here, as it would be on the platform
 * with no file behind it. Wellington joined on 3 Sep 2026; the bridge's
 * handoff on 8 Sep 2026.
 *
 * A row maps a mounted path to the file that answers it, given what follows
 * the mount — the way the platform maps `api/handoff/index.ts` to
 * `/api/handoff` and `api/handoff/[ticketId].ts` to `/api/handoff/<anything>`.
 * A flat route answers nothing below itself, because the platform would not:
 * `/api/phoebe/extra` is a 404 there and so it is a 404 here.
 */
interface Relay {
  name: string;
  path: string;
  /** The file for what follows the mount path, or null for a 404. */
  file: (rest: string) => string | null;
}

const flat = (name: string): Relay => ({
  name,
  path: `/api/${name}`,
  file: (rest) => (rest === '' || rest === '/' ? `/api/${name}.ts` : null),
});

const RELAYS: Relay[] = [
  flat('phoebe'),
  flat('wellington'),
  flat('bridget'),
  flat('calvin'),
  flat('violet'),
  flat('interest'),
  flat('supporters'),
  flat('supporter-post'),
  {
    name: 'handoff',
    path: '/api/handoff',
    file: (rest) => {
      if (rest === '' || rest === '/') return '/api/handoff/index.ts';
      /* One segment below the mount is the ticket; anything deeper is nothing. */
      return /^\/[^/]+$/.test(rest) ? '/api/handoff/[ticketId].ts' : null;
    },
  },
];

function phoebeDevRelay(): Plugin {
  return {
    name: 'agent-dev-relay',
    apply: 'serve',
    configureServer(server) {
      for (const relay of RELAYS) serveRelay(server, relay);
    },
  };
}

function serveRelay(server: ViteDevServer, relay: Relay): void {
  const path = relay.path;
  server.middlewares.use(path, async (req, res) => {
        try {
          /* Connect strips the mount path off req.url; the original is kept
             on originalUrl. The handler is given the full address, the way
             the platform gives it, and the file is picked from the rest. */
          const original = (req as typeof req & { originalUrl?: string }).originalUrl ?? `${path}${req.url ?? ''}`;
          const rest = (req.url ?? '').split('?')[0];
          const file = relay.file(rest);
          if (file === null) {
            res.statusCode = 404;
            res.setHeader('content-type', 'application/json');
            res.end(JSON.stringify({ error: `No route answers ${original.split('?')[0]}.` }));
            return;
          }
          const module = await server.ssrLoadModule(file);

          /* Route by method, the way Vercel does. It invokes the named HTTP
             method export and uses the Response it returns; a default export
             would be invoked the Node way and its return value ignored. This
             used to reach for `module.default`, which is precisely the shape
             production does not support — the plugin was the only reason that
             ever appeared to work. */
          const method = (req.method ?? 'GET').toUpperCase();
          const handler = module[method] as ((r: Request) => Promise<Response>) | undefined;

          if (typeof handler !== 'function') {
            res.statusCode = 405;
            res.setHeader('content-type', 'application/json');
            res.end(
              JSON.stringify({
                error: `${file.slice(1)} exports no ${method} handler. Vercel routes by method; add a named export or use a method that exists.`,
              })
            );
            return;
          }

          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);

          /* Headers pass through as they arrived. The previous version
             defaulted a missing content-type to application/json, which is a
             kindness production does not extend. */
          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(key, value);
            else if (Array.isArray(value)) for (const v of value) headers.append(key, v);
          }

          const request = new Request(`http://localhost${original}`, {
            method: req.method,
            headers,
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          });

          const result = await handler(request);

          /* Rule 2. A handler that does not return a Response is broken in a
             way production would show as a hang, so it is shown as a failure
             here instead of being quietly tolerated. */
          if (!(result instanceof Response)) {
            throw new Error(
              `${file.slice(1)} did not return a Response. Vercel invokes this handler with a ` +
                'web Request and uses what it returns; anything else hangs in production.'
            );
          }
          res.statusCode = result.status;
          result.headers.forEach((value, key) => res.setHeader(key, value));
          /* Written as it arrives, the way the platform sends a streamed
             body (Phoebe's reply, from 13 Nov 2026). Reading it whole first
             would hold every line back to the end, so development would be
             slower than production and a streaming fault would not show. */
          if (result.body) {
            const reader = result.body.getReader();
            for (;;) {
              const { done, value } = await reader.read();
              if (done) break;
              res.write(value);
            }
          }
          res.end();
        } catch (error) {
          /* An honest failure. The console shows the message rather than
             hanging or inventing a reply. */
          server.config.logger.error(`[${relay.name}-dev-relay] ${String(error)}`);
          res.statusCode = 500;
          res.setHeader('content-type', 'application/json');
          res.end(
            JSON.stringify({
              error: `The local relay failed before reaching ${relay.name}. The dev server log has the details.`,
            })
          );
        }
  });
}

// Port is pinned deliberately. Port 3000 belongs to a different project and is
// never used by this repo; strictPort makes Vite fail loudly rather than drift
// onto another port if 5173 is busy.
/**
 * THE SITE'S RELEASE, as the save names it (core's `writeSeal`, `release`; one console, round 2): the commit Vercel built, short, or
 * "local" for a build on this machine. Baked in at build time; it is not a secret.
 */
const SITE_RELEASE = `open-site@${(process.env.VERCEL_GIT_COMMIT_SHA ?? 'local').slice(0, 7)}`;

/**
 * THE EXACT VERSION OF EACH PACKAGE THE SCREENING RUNS WITH, as the save names them (core 0.11.0, `writeSeal`'s `versions`): read from each
 * installed package's own `package.json` at build time, so the number is the one that was installed and nobody types it.
 */
const SEAL_VERSIONS = Object.fromEntries(
  ['core', 'data', 'wellington', 'phoebe', 'bridget', 'calvin', 'violet'].map((name) => [
    `@waterbots/${name}`,
    (JSON.parse(readFileSync(`node_modules/@waterbots/${name}/package.json`, 'utf8')) as { version: string }).version,
  ]),
);

export default defineConfig({
  plugins: [react(), tailwindcss(), phoebeDevRelay()],
  define: { __SITE_RELEASE__: JSON.stringify(SITE_RELEASE), __SEAL_VERSIONS__: JSON.stringify(SEAL_VERSIONS) },
  server: {
    port: 5173,
    strictPort: true,
  },
});
