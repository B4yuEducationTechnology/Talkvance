import handler from "../../netlify/functions/assess-framework.mjs";
import { adaptHandler } from "./_cf_adapter.js";

export const onRequest = adaptHandler(handler);
