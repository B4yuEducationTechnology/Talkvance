/**
 * TalkVolve Netlify Function: Semantic Communication Framework Assessor (PREP / WSNW / PPF / STAR)
 * Replaces keyword-only stage guessing with semantic LLM evaluation (Llama 3.3 70B -> Gemini 2.5 Flash -> Llama 3.1 8B)
 * while preserving deterministic acoustic fallback when offline.
 */

import { callTalkVanceAI } from "./_ai_client.mjs";
import { guardRequest, SECURITY_HEADERS } from "./_security.mjs";

const FRAMEWORK_SPECS = {
  prep: {
    name: "PREP (Point, Reason, Example, Point)",
    stages: [
      { id: "point", label: "P - Point", desc: "Clear direct stance or answer to the prompt" },
      { id: "reason", label: "R - Reason", desc: "Logical explanation of why the stance holds" },
      { id: "example", label: "E - Example", desc: "Concrete real-life illustration, detail, or story" },
      { id: "point2", label: "P - Point (Wrap)", desc: "Crisp concluding takeaway reinforcing the main claim" },
    ],
  },
  aaa: {
    name: "AAA (Answer, Add Details, Anecdote)",
    stages: [
      { id: "answer", label: "A - Answer", desc: "Direct, clear answer to the prompt in the opening sentence" },
      { id: "details", label: "A - Add Details", desc: "Specific reasons, descriptions, or concrete context explaining your answer" },
      { id: "anecdote", label: "A - Anecdote", desc: "A short personal story, real moment, or specific experience illustrating the point" },
    ],
  },
  wsnw: {
    name: "What - So What - Now What",
    stages: [
      { id: "what", label: "What", desc: "Objective facts or clear description of the situation/event" },
      { id: "so_what", label: "So What", desc: "Why it matters, impact, or deeper meaning" },
      { id: "now_what", label: "Now What", desc: "Concrete next step, solution, or action plan" },
    ],
  },
  ppf: {
    name: "Past - Present - Future",
    stages: [
      { id: "past", label: "Past", desc: "Origin, earlier state, or background context" },
      { id: "present", label: "Present", desc: "Current situation, shift, or present reality" },
      { id: "future", label: "Future", desc: "Outlook, projection, or upcoming goal" },
    ],
  },
  star: {
    name: "STAR (Situation, Task, Action, Result)",
    stages: [
      { id: "situation", label: "S - Situation", desc: "Specific workplace/academic context and stakes" },
      { id: "task", label: "T - Task", desc: "Your exact responsibility or challenge to solve" },
      { id: "action", label: "A - Action", desc: "Specific concrete steps YOU personally took" },
      { id: "result", label: "R - Result", desc: "Measurable outcome, impact, or lesson learned" },
    ],
  },
};

function enrichFrameworkBoxes(payload) {
  if (!payload || typeof payload !== "object" || payload.error || !payload.stages) {
    return payload;
  }
  const fb = payload.feedback_boxes && typeof payload.feedback_boxes === "object" ? payload.feedback_boxes : {};
  const missing = Object.values(payload.stages || {}).filter((s) => s && !s.detected).map((s) => s.label);
  const rel = String(fb.relevancy || payload.coaching_summary || (missing.length ? `Complete the missing stage(s): ${missing.join(", ")}.` : "Strong relevant answer covering every stage.")).trim();
  const gr = String(fb.grammar || "Review verb tense consistency and sentence connectors across your transitions.").trim();
  const pr = String(fb.pronunciation || payload.pronunciation_note || "Articulate key content words clearly and pause briefly between framework sections.").trim();
  const sug = String(fb.suggestion || payload.model_rewrite || "").trim();
  const fwFlu = String(fb.framework_fluency || `${payload.next_fix || ""} ${payload.strength ? "Strength: " + payload.strength : ""}`.trim()).trim();
  return {
    ...payload,
    feedback_boxes: {
      relevancy: rel,
      grammar: gr,
      pronunciation: pr,
      suggestion: sug,
      framework_fluency: fwFlu,
    },
  };
}

function jsonResponse(payload, status = 200) {
  const out = enrichFrameworkBoxes(payload);
  return new Response(JSON.stringify(out), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...SECURITY_HEADERS },
  });
}

function deterministicFallback(frameworkKey, transcript, spec) {
  const low = String(transcript || "").toLowerCase();
  const words = low.replace(/[^a-z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);
  const wc = words.length;
  const markers = {
    point: /\b(i believe|i think|in my opinion|personally|yes|no|absolutely|definitely|the main point|to be honest|honestly)\b/i,
    reason: /\b(because|since|the reason|due to|that's why|this matters|firstly|mainly because)\b/i,
    example: /\b(for example|for instance|such as|like when|one time|recently|last year|specifically|in my case)\b/i,
    point2: /\b(so overall|in short|that is why|therefore|to sum up|ultimately|all in all|going forward)\b/i,
    what: /\b(happened|situation|currently|recently|observed|noticed|issue|problem|fact|today)\b/i,
    so_what: /\b(matters|important|impact|means|consequence|why this|significance|effect|leads to)\b/i,
    now_what: /\b(next step|moving forward|should|need to|recommend|plan to|going forward|action|solution)\b/i,
    past: /\b(used to|years ago|previously|in the past|back then|before|earlier|originally|started)\b/i,
    present: /\b(now|today|currently|these days|nowadays|at the moment|right now)\b/i,
    future: /\b(will|going to|in the future|next year|hope to|plan to|eventually|soon|looking ahead)\b/i,
    situation: /\b(last year|at my|when i was|in my previous|during|on a project|our team|at work|at university)\b/i,
    task: /\b(my role|responsible for|needed to|had to|goal was|challenge was|assigned|expected to|task was)\b/i,
    action: /\b(so i|i decided|i created|i built|i redesigned|i led|i organized|i stepped in|i proposed|i implemented|i worked)\b/i,
    result: /\b(as a result|resulted in|ended up|increased|reduced|saved|improved|successfully|outcome|learned|achieved)\b/i,
    answer: /\b(yes|no|definitely|personally|i really|my favorite|i prefer|i think|i believe|honestly)\b/i,
    details: /\b(because|especially|specifically|in fact|usually|what makes it|the reason|moreover|another detail)\b/i,
    anecdote: /\b(one time|last year|last week|for example|i remember when|there was a time|back when|recently i)\b/i,
  };

  const stages = {};
  let hit = 0;
  for (const st of spec.stages) {
    const ok = wc >= 10 && Boolean(markers[st.id]?.test(low));
    if (ok) hit++;
    stages[st.id] = {
      detected: ok,
      label: st.label,
      evidence: ok ? "Detected structural signal in transcript." : `Missing clear ${st.label} segment.`,
    };
  }
  const structScore = Math.round((hit / spec.stages.length) * 100);
  return {
    framework: frameworkKey,
    stages,
    structure_score: structScore,
    clarity_score: wc >= 25 ? 78 : wc >= 12 ? 66 : 45,
    coaching_summary: hit === spec.stages.length
      ? `You hit all ${spec.stages.length} stages of ${spec.name}. Tighten transitions for even sharper impact.`
      : `You covered ${hit}/${spec.stages.length} stages of ${spec.name}. Add the missing stage(s) explicitly to make your answer complete.`,
    strength: wc >= 20 ? "Good sustained length and clear intent." : "Clear opening thought.",
    next_fix: spec.stages.find((s) => !stages[s.id].detected)
      ? `Explicitly add your ${spec.stages.find((s) => !stages[s.id].detected).label} (${spec.stages.find((s) => !stages[s.id].detected).desc}).`
      : "Sharpen your opening hook and quantify your concrete example.",
    model_rewrite: "",
    ai_used: false,
    provider: "fallback",
  };
}

export default async (req) => {
  const blocked = guardRequest(req, { bucket: "assess-framework", maxPerMin: 40, maxBytes: 4 * 1024 * 1024 });
  if (blocked) return blocked;
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const fwKey = String(body.framework || "prep").toLowerCase().trim();
    const spec = FRAMEWORK_SPECS[fwKey] || FRAMEWORK_SPECS.prep;
    const transcript = String(body.transcript || "").trim();
    const prompt = String(body.prompt || "").trim();
    const wpm = Number(body.wpm || 0);
    const fillerCount = Number(body.filler_count || 0);
    const pauseCount = Number(body.pause_count || 0);
    const durationSec = Number(body.duration_sec || 0);

    if (!transcript || transcript.split(/\s+/).filter(Boolean).length < 4) {
      return jsonResponse({
        ...deterministicFallback(fwKey, transcript, spec),
        coaching_summary: "Speak at least 2-3 complete sentences so the AI coach can evaluate every framework stage accurately.",
      });
    }

    const stageSchema = spec.stages.map((s) => `"${s.id}": { "detected": true/false, "evidence": "short quote or why missing" }`).join(",\n    ");

    const hasAudio = Boolean(body.audio_base64 && String(body.audio_base64).length > 200);
    const systemPrompt = `You are an elite executive public speaking & interview coach evaluating a speaker using the ${spec.name} framework.
Evaluate SEMANTICALLY (not by rigid keyword matching!): if the speaker clearly gave a concrete example or result in natural words without saying "for example" or "as a result", mark that stage detected=true!
Conversely, if the speaker rambled off-topic or skipped a stage, mark detected=false and explain exactly what was missing.
${hasAudio ? "An actual audio recording of the speaker's voice is attached: listen directly to their vocal energy, pacing, stress, pauses, and clarity, and write a concise 1-sentence acoustic observation in pronunciation_note." : ""}
Return STRICT JSON ONLY with this exact schema:
{
  "stages": {
    ${stageSchema}
  },
  "structure_score": 0-100,
  "clarity_score": 0-100,
  "coaching_summary": "1-2 concise sentences summarizing how well they answered the prompt using ${spec.name}",
  "strength": "1 specific strength quoting their actual words",
  "next_fix": "1 highest-leverage concrete upgrade for their next attempt",
  "pronunciation_note": "1 concise sentence on vocal delivery, stress, or rhythm (empty string if no audio attached)",
  "model_rewrite": "A crisp, natural 45-70 word model rewrite of the speaker's OWN idea cleanly hitting all ${spec.stages.length} stages of ${spec.name}",
  "feedback_boxes": {
    "relevancy": "Whether answer fits the prompt & task achievement (say directly what is missing if incomplete)",
    "grammar": "Specific grammatical mistakes made and how to fix them (or praise clean structures)",
    "pronunciation": "Which parts of pronunciation/clarity can be improved and how",
    "framework_fluency": "Specific advice on pacing WPM, filler words, awkward pauses, and ${spec.name} stage transitions",
    "suggestion": "1 polished improved sentence of the speaker's OWN previous answer (or natural on-topic sentence if off-topic)"
  }
}`;

    const userPrompt = `Prompt: "${prompt || "General speaking topic"}"
Framework: ${spec.name}
Acoustic telemetry: duration=${durationSec}s, pace=${wpm} WPM, fillers=${fillerCount}, awkward_pauses=${pauseCount}
Speaker transcript: "${transcript}"`;

    try {
      const { data, provider, model, multimodal_audio } = await callTalkVanceAI(
        [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        {
          maxTokens: 700,
          temperature: 0.18,
          audioBase64: body.audio_base64 || "",
          audioMime: body.audio_mime || "audio/webm",
          preferAudioMultimodal: hasAudio,
        }
      );

      const outStages = {};
      let hit = 0;
      for (const st of spec.stages) {
        const raw = data?.stages?.[st.id] || {};
        const det = Boolean(raw.detected);
        if (det) hit++;
        outStages[st.id] = {
          detected: det,
          label: st.label,
          evidence: String(raw.evidence || (det ? "Clearly present." : `Missing ${st.label}.`)).trim(),
        };
      }
      const computedStruct = Math.round((hit / spec.stages.length) * 100);
      return jsonResponse({
        framework: fwKey,
        stages: outStages,
        structure_score: Number.isFinite(Number(data?.structure_score)) ? Math.max(0, Math.min(100, Math.round(Number(data.structure_score)))) : computedStruct,
        clarity_score: Number.isFinite(Number(data?.clarity_score)) ? Math.max(0, Math.min(100, Math.round(Number(data.clarity_score)))) : 75,
        coaching_summary: String(data?.coaching_summary || "").trim(),
        strength: String(data?.strength || "").trim(),
        next_fix: String(data?.next_fix || "").trim(),
        pronunciation_note: String(data?.pronunciation_note || "").trim(),
        model_rewrite: String(data?.model_rewrite || "").trim(),
        feedback_boxes: data?.feedback_boxes && typeof data.feedback_boxes === "object" ? data.feedback_boxes : undefined,
        ai_used: true,
        provider,
        model,
        multimodal_audio: Boolean(multimodal_audio),
      });
    } catch (_) {
      return jsonResponse(deterministicFallback(fwKey, transcript, spec));
    }
  } catch (err) {
    return jsonResponse({ error: String(err?.message || "Invalid request") }, 400);
  }
};

export const config = {
  path: "/api/assess-framework",
  method: ["POST", "OPTIONS"],
};
