import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { monthlyFare } from "../fare.mjs";

const providers = ["gemini", "openai"];
const scenarioNames = ["basic", "retry-429", "http-503", "invalid-output", "truncated-stream", "local-tool", "tool-denied"];
const schema = {
  type: "object",
  properties: {
    route: { type: "string" },
    monthly_trips: { type: "integer" },
    stop_count: { type: "integer" },
    monthly_yen: { type: "integer" },
    effective_from: { type: "string" },
    currency: { type: "string" },
    sources: { type: "array", items: { type: "string" } }
  },
  required: ["route", "monthly_trips", "stop_count", "monthly_yen", "effective_from", "currency", "sources"],
  additionalProperties: false
};

const fixture = name => readFile(new URL("../fixtures/" + name, import.meta.url), "utf8");
const hash = text => createHash("sha256").update(text).digest("hex");

async function fixtures() {
  const [a, b, expectedJson] = await Promise.all([
    fixture("source-a.md"), fixture("source-b.md"), fixture("expected.json")
  ]);
  const prompt = [
    "架空の青葉資料室について資料Aと資料Bだけから、訂正適用月の情報をJSONにまとめてください。",
    "route は aoba、currency は JPY、effective_from は YYYY-MM-DD、sources は使った資料IDをA、Bの順に返してください。",
    "便数、立ち寄り数、月額は整数で返してください。",
    "資料A:\n" + a,
    "資料B:\n" + b
  ].join("\n\n");
  return { prompt, expected: JSON.parse(expectedJson), inputs: [
    { id: "A", bytes: Buffer.byteLength(a), sha256: hash(a) },
    { id: "B", bytes: Buffer.byteLength(b), sha256: hash(b) }
  ] };
}

function requestFor({ provider, model, stream, prompt, key }) {
  if (provider === "gemini") {
    const operation = stream ? "streamGenerateContent?alt=sse" : "generateContent";
    return {
      url: "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":" + operation,
      headers: { "x-goog-api-key": key },
      body: {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", responseJsonSchema: schema, maxOutputTokens: 2048 }
      }
    };
  }
  return {
    url: "https://api.openai.com/v1/responses",
    headers: { authorization: "Bearer " + key },
    body: {
      model, input: prompt, stream, store: false, max_output_tokens: 2048,
      text: { format: { type: "json_schema", name: "aoba_timetable", strict: true, schema } }
    }
  };
}

function normalizeUsage(provider, value) {
  const fields = provider === "gemini"
    ? ["promptTokenCount", "candidatesTokenCount", "totalTokenCount", "thoughtsTokenCount"]
    : ["input_tokens", "output_tokens", "total_tokens", "output_tokens_details"];
  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : null;
  return {
    inputTokens: count(value?.[fields[0]]),
    outputTokens: count(value?.[fields[1]]),
    outputTokenField: fields[1],
    totalTokens: count(value?.[fields[2]]),
    reasoningTokens: count(provider === "gemini" ? value?.[fields[3]] : value?.[fields[3]]?.reasoning_tokens)
  };
}

function geminiText(body) {
  return (body.candidates?.[0]?.content?.parts ?? [])
    .filter(part => !part.thought && typeof part.text === "string")
    .map(part => part.text).join("");
}

function openaiText(body) {
  return (body.output ?? []).filter(item => item.type === "message")
    .flatMap(item => item.content ?? [])
    .filter(part => part.type === "output_text" && typeof part.text === "string")
    .map(part => part.text).join("");
}

class TrialError extends Error {}

function requireCompletion(provider, outcome) {
  const success = provider === "gemini" ? "STOP" : "completed";
  if (outcome !== success) throw new TrialError("INCOMPLETE_RESPONSE");
}

async function* eventData(response) {
  const reader = response.body?.pipeThrough(new TextDecoderStream()).getReader();
  if (!reader) throw new TrialError("MISSING_STREAM");
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      let separator = /\r?\n\r?\n/u.exec(buffer);
      while (separator) {
        const frame = buffer.slice(0, separator.index);
        buffer = buffer.slice(separator.index + separator[0].length);
        const lines = frame.split(/\r?\n/u)
          .filter(line => line.startsWith("data:"))
          .map(line => line.slice(5).replace(/^ /u, ""));
        if (lines.length && lines.join("\n") !== "[DONE]") yield JSON.parse(lines.join("\n"));
        separator = /\r?\n\r?\n/u.exec(buffer);
      }
      if (buffer.length > 1_000_000) throw new TrialError("STREAM_EVENT_TOO_LARGE");
    }
    if (buffer.trim()) throw new TrialError("TRUNCATED_STREAM");
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

async function decode(provider, response, stream, startedAt) {
  if (!stream) {
    const body = await response.json();
    requireCompletion(provider, provider === "gemini" ? body.candidates?.[0]?.finishReason : body.status);
    return {
      text: provider === "gemini" ? geminiText(body) : openaiText(body),
      usage: normalizeUsage(provider, provider === "gemini" ? body.usageMetadata : body.usage),
      firstTextMs: null
    };
  }
  let text = "";
  let outcome;
  let usage;
  let firstTextMs = null;
  for await (const part of eventData(response)) {
    let delta = "";
    if (provider === "gemini") {
      if (part.error || part.promptFeedback?.blockReason) throw new TrialError("STREAM_ERROR");
      delta = geminiText(part);
      outcome = part.candidates?.[0]?.finishReason ?? outcome;
      usage = part.usageMetadata ?? usage;
    } else {
      if (["error", "response.failed", "response.incomplete"].includes(part.type)) throw new TrialError("STREAM_ERROR");
      if (part.type === "response.output_text.delta") delta = part.delta;
      if (part.type === "response.completed") {
        outcome = part.response?.status;
        usage = part.response?.usage;
      }
    }
    if (delta) {
      firstTextMs ??= Math.round(performance.now() - startedAt);
      text += delta;
    }
    if (text.length > 65_536) throw new TrialError("OUTPUT_TOO_LARGE");
  }
  requireCompletion(provider, outcome);
  return { text, usage: normalizeUsage(provider, usage), firstTextMs };
}

function synthResponse(provider, text, { stream, scenario, attempt }) {
  if (scenario === "retry-429" && attempt === 1) return new Response(null, { status: 429, headers: { "retry-after": "0" } });
  if (scenario === "http-503") return new Response(null, { status: 503 });
  const isGemini = provider === "gemini";
  const usage = isGemini
    ? { promptTokenCount: 50, candidatesTokenCount: 24, totalTokenCount: 80, thoughtsTokenCount: 6 }
    : { input_tokens: 50, output_tokens: 30, total_tokens: 80, output_tokens_details: { reasoning_tokens: 6 } };
  const gemini = (delta, finishReason, usageMetadata) => ({
    candidates: [{ content: { parts: [{ text: delta }] }, finishReason }], usageMetadata
  });
  if (!stream) {
    return Response.json(isGemini ? gemini(text, "STOP", usage) : {
      status: "completed", output: [{ type: "message", content: [{ type: "output_text", text }] }], usage
    });
  }
  const deltas = [text.slice(0, 17), text.slice(17)];
  const chunks = isGemini
    ? deltas.map(delta => gemini(delta)).concat(gemini("", "STOP", usage))
    : deltas.map(delta => ({ type: "response.output_text.delta", delta }))
      .concat({ type: "response.completed", response: { status: "completed", usage } });
  if (scenario === "truncated-stream") chunks.pop();
  const dataLine = chunk => "data: " + JSON.stringify(chunk) + "\r\n\r\n";
  const comment = ": 合成ストリームの対照\r\n\r\n";
  const bytes = new TextEncoder().encode(comment + chunks.map(dataLine).join(""));
  const body = new ReadableStream({
    start(controller) {
      for (let offset = 0; offset < bytes.length; offset += 7) controller.enqueue(bytes.slice(offset, offset + 7));
      controller.close();
    }
  });
  return new Response(body, { headers: { "content-type": "text/event-stream" } });
}

async function executeLocalTool({ name, args }) {
  if (name !== "monthly_fare" || args?.fixture !== "fares.csv"
    || Object.keys(args).length !== 1) throw new TrialError("TOOL_CALL_DENIED");
  const csv = await fixture("fares.csv");
  return { name, monthlyYen: monthlyFare(csv), inputSha256: hash(csv) };
}

async function sendOnce({ provider, model, stream, prompt, key }) {
  const { url, headers, body } = requestFor({ provider, model, stream, prompt, key });
  return fetch(url, {
    method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body),
    redirect: "error", signal: AbortSignal.timeout(45_000)
  });
}

export async function runComparison({
  provider, model, stream = false, scenario = "basic", live = false, allowBillableRequest = false
}) {
  if (!providers.includes(provider)) throw new TrialError("UNKNOWN_PROVIDER");
  if (!scenarioNames.includes(scenario)) throw new TrialError("UNKNOWN_SCENARIO");
  if (scenario === "truncated-stream" && !stream) throw new TrialError("STREAM_REQUIRED");
  if (live && (!allowBillableRequest || scenario !== "basic" || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/u.test(model ?? ""))) {
    throw new TrialError("LIVE_MODE_REQUIRES_APPROVAL_FLAG_AND_EXPLICIT_MODEL");
  }
  if (!live && (model || allowBillableRequest)) throw new TrialError("LIVE_OPTIONS_REQUIRED");
  const key = live ? process.env[provider === "gemini" ? "GEMINI_API_KEY" : "OPENAI_API_KEY"] : undefined;
  if (live && !key?.trim()) throw new TrialError("API_KEY_MISSING");

  const { prompt, expected, inputs } = await fixtures();
  const startedAt = performance.now();
  const result = {
    provider, model: live ? model : null, stream, scenario, observedAt: new Date().toISOString(),
    evidence: live ? "LIVE_REQUEST" : "SYNTHETIC_CONTROL",
    inputs, promptSha256: hash(prompt), httpStatuses: [], remoteRequests: 0
  };
  const expectedOutput = scenario === "invalid-output" ? { ...expected, monthly_yen: 2000 } : expected;
  try {
    if (scenario === "local-tool" || scenario === "tool-denied") {
      result.localTool = await executeLocalTool({
        name: "monthly_fare", args: { fixture: scenario === "local-tool" ? "fares.csv" : "outside-allowlist.csv" }
      });
    }
    let response;
    for (let attempt = 1; attempt <= (live ? 1 : 2); attempt++) {
      if (live) result.remoteRequests++;
      response = live
        ? await sendOnce({ provider, model, stream, prompt, key })
        : synthResponse(provider, JSON.stringify(expectedOutput), { stream, scenario, attempt });
      result.httpStatuses.push(response.status);
      // Only the synthetic 429 fixture has an explicit, immediate retry.
      if (response.status !== 429 || live || attempt !== 1 || response.headers.get("retry-after") !== "0") break;
      await response.body?.cancel();
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new TrialError("HTTP_" + response.status);
    }
    const decoded = await decode(provider, response, stream, startedAt);
    result.usage = decoded.usage;
    result.firstTextMs = decoded.firstTextMs;
    assert.deepStrictEqual(JSON.parse(decoded.text), expected);
    result.result = "PASS";
    result.matchedFields = schema.required.length;
  } catch (error) {
    result.result = "FAIL";
    if (error instanceof TrialError) result.error = error.message;
    else if (error instanceof SyntaxError || error.code === "ERR_ASSERTION") result.error = "INVALID_STRUCTURED_OUTPUT";
    else if (error.name === "TimeoutError") result.error = "TIMEOUT";
    else result.error = "TRANSPORT_OR_PROTOCOL_ERROR";
  }
  result.elapsedMs = Math.round(performance.now() - startedAt);
  return result;
}

async function main() {
  const { values } = parseArgs({ options: {
    live: { type: "boolean" },
    provider: { type: "string" },
    model: { type: "string" },
    stream: { type: "boolean" },
    scenario: { type: "string" },
    "allow-billable-request": { type: "boolean" }
  } });
  if (values.live && !values.provider) throw new TrialError("LIVE_MODE_REQUIRES_ONE_EXPLICIT_PROVIDER");
  const results = [];
  for (const provider of values.provider ? [values.provider] : providers) {
    results.push(await runComparison({
      provider, model: values.model, stream: values.stream, scenario: values.scenario,
      live: values.live, allowBillableRequest: values["allow-billable-request"]
    }));
  }
  console.log(JSON.stringify(results, null, 2));
  if (results.some(result => result.result !== "PASS")) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error(error instanceof TrialError ? error.message : "INVALID_ARGUMENT_OR_FIXTURE");
    process.exitCode = 1;
  });
}
