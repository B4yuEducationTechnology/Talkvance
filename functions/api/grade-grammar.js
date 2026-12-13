import handler from "../../netlify/functions/grade-grammar.mjs";
import { adaptHandler } from "./_cf_adapter.js";

export const onRequest = adaptHandler(handler);
