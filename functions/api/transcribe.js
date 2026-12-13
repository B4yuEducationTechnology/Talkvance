import handler from "../../netlify/functions/transcribe.mjs";
import { adaptHandler } from "./_cf_adapter.js";

export const onRequest = adaptHandler(handler);
