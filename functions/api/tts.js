import handler from "../../netlify/functions/tts.mjs";
import { adaptHandler } from "./_cf_adapter.js";

export const onRequest = adaptHandler(handler);
