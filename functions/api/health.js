import handler from "../../netlify/functions/health.mjs";
import { adaptHandler } from "./_cf_adapter.js";

export const onRequest = adaptHandler(handler);
