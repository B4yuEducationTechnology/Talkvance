import handler from "../../netlify/functions/assess-ielts.mjs";
import { adaptHandler } from "./_cf_adapter.js";

export const onRequest = adaptHandler(handler);
