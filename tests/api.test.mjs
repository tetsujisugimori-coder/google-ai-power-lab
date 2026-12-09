import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runComparison } from "../benchmarks/api/compare.mjs";

const runner = fileURLToPath(new URL("../benchmarks/api/compare.mjs", import.meta.url));

for (const provider of ["gemini", "openai"]) {
  test(provider + " normalizes matching fixed inputs, buffered text and split event streams", async () => {
    const [buffered, streamed] = await Promise.all([
      runComparison({ provider }), runComparison({ provider, stream: true })
    ]);
    for (const result of [buffered, streamed]) {
      assert.equal(result.evidence, "SYNTHETIC_CONTROL");
      assert.equal(result.result, "PASS");
      assert.equal(result.remoteRequests, 0);
      assert.equal(result.matchedFields, 7);
      assert.equal(result.usage.totalTokens, 80);
      assert.equal(result.usage.reasoningTokens, 6);
      assert.equal(result.model, null);
    }
    assert.equal(buffered.usage.outputTokenField, provider === "gemini" ? "candidatesTokenCount" : "output_tokens");
    assert.equal(buffered.usage.outputTokens, provider === "gemini" ? 24 : 30);
    assert.deepEqual(streamed.inputs, buffered.inputs);
    assert.deepEqual(streamed.usage, buffered.usage);
    assert.equal(buffered.firstTextMs, null);
    assert.ok(Number.isInteger(streamed.firstTextMs) && streamed.firstTextMs >= 0);
    assert.ok(streamed.elapsedMs >= streamed.firstTextMs);
  });

  test(provider + " retries the synthetic 429 once and leaves 503 as failed", async () => {
    const retry = await runComparison({ provider, scenario: "retry-429" });
    const failed = await runComparison({ provider, scenario: "http-503" });
    assert.equal(retry.result, "PASS");
    assert.deepEqual(retry.httpStatuses, [429, 200]);
    assert.equal(failed.result, "FAIL");
    assert.equal(failed.error, "HTTP_503");
    assert.deepEqual(failed.httpStatuses, [503]);
  });

  test(provider + " detects wrong values and incomplete streams", async () => {
    const wrong = await runComparison({ provider, scenario: "invalid-output" });
    const incomplete = await runComparison({ provider, scenario: "truncated-stream", stream: true });
    assert.equal(wrong.result, "FAIL");
    assert.equal(wrong.error, "INVALID_STRUCTURED_OUTPUT");
    assert.equal(incomplete.result, "FAIL");
    assert.equal(incomplete.error, "INCOMPLETE_RESPONSE");
    assert.equal(incomplete.remoteRequests, 0);
  });
}

test("the local tool is restricted to an allowlisted fixture", async () => {
  const result = await runComparison({ provider: "gemini", scenario: "local-tool" });
  const denied = await runComparison({ provider: "gemini", scenario: "tool-denied" });
  assert.equal(result.localTool.monthlyYen, 3000);
  assert.match(result.localTool.inputSha256, /^[a-f0-9]{64}$/u);
  assert.equal(denied.result, "FAIL");
  assert.equal(denied.error, "TOOL_CALL_DENIED");
  assert.deepEqual(denied.httpStatuses, []);
});

test("the default CLI compares both providers without a model, credentials or remote I/O", () => {
  const report = JSON.parse(execFileSync(process.execPath, [runner], { encoding: "utf8", env: {} }));
  assert.deepEqual(report.map(result => result.provider), ["gemini", "openai"]);
  assert.equal(report[0].promptSha256, report[1].promptSha256);
  assert.ok(report.every(result => result.result === "PASS" && result.remoteRequests === 0));
});

test("live mode fails before network without provider, model, billing acknowledgement or key", () => {
  for (const [options, expected] of [
    [["--live"], "LIVE_MODE_REQUIRES_ONE_EXPLICIT_PROVIDER"],
    [["--live", "--provider", "gemini", "--model", "example"], "LIVE_MODE_REQUIRES_APPROVAL_FLAG_AND_EXPLICIT_MODEL"],
    [["--live", "--provider", "gemini", "--allow-billable-request"], "LIVE_MODE_REQUIRES_APPROVAL_FLAG_AND_EXPLICIT_MODEL"],
    [["--live", "--provider", "openai", "--model", "../example", "--allow-billable-request"], "LIVE_MODE_REQUIRES_APPROVAL_FLAG_AND_EXPLICIT_MODEL"],
    [["--live", "--provider", "openai", "--model", "example", "--allow-billable-request"], "API_KEY_MISSING"]
  ]) {
    const result = spawnSync(process.execPath, [runner, ...options], { encoding: "utf8", env: {} });
    assert.equal(result.status, 1);
    assert.equal(result.stderr.trim(), expected);
    assert.equal(result.stdout, "");
  }
});
