import handler from "../../netlify/functions/assess-conversation.mjs";
import { adaptHandler } from "./_cf_adapter.js";

export const onRequest = adaptHandler(handler);
