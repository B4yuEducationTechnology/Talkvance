/**
 * Cloudflare Pages Functions -> Netlify Web-Standard Handler Adapter
 * Exposes context.env cleanly to shared handlers via globalThis.__TV_CF_ENV.
 */
export function adaptHandler(netlifyHandler) {
    return async function onRequest(context) {
        globalThis.__TV_CF_ENV = (context && context.env) ? context.env : {};
        return await netlifyHandler(context.request, context);
    };
}
