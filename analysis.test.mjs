import test from "node:test";
import assert from "node:assert/strict";
import { parseGitHubRepoUrl, readPublicProject } from "./lib/github.js";
import { simpleKeywordRetrieve, splitCodeIntoChunks } from "./lib/rag.js";
import { POST } from "./app/api/analyze/route.js";

const post = body => POST(new Request("http://localhost/api/analyze", {
  method: "POST", body: JSON.stringify(body),
}));

test("Accept a root GitHub URL with a trailing slash or .git suffix", () => {
  const project = { owner: "sample-user", repo: "demo" };
  assert.deepEqual(parseGitHubRepoUrl("https://github.com/sample-user/demo.git"), project);
  assert.deepEqual(parseGitHubRepoUrl("https://github.com/sample-user/demo/"), project);
  for (const url of ["https://other.local/a/b", "a/b", "https://github.com/a/../", "https://github.com/a/b/issues", ""]) {
    assert.equal(parseGitHubRepoUrl(url), null);
  }
});

test("Keep short snippets even when no keyword matches", async () => {
  const chunks = await splitCodeIntoChunks("x = 2 + 3");
  for (const mode of ["explain", "debug", "optimize"]) {
    assert.deepEqual(simpleKeywordRetrieve(chunks, mode), ["x = 2 + 3"]);
  }
});

test("Split long code and bound the number of excerpts", async () => {
  const chunks = await splitCodeIntoChunks("for (const item of rows) show(item);\n".repeat(175));
  assert.ok(chunks.length > 4);
  assert.ok(chunks.every(chunk => chunk.length <= 800));
  assert.equal(simpleKeywordRetrieve(chunks, "explain").length, 3);
  for (const mode of ["debug", "optimize"]) assert.equal(simpleKeywordRetrieve(chunks, mode).length, 4);
});

test("Reject ambiguous, missing or malformed inputs before a service call", async () => {
  for (const body of [{}, { repoUrl: "incorrect" }, { code: 1 }, { code: "x", mode: "unexpected" },
    { code: "x", repoUrl: "https://github.com/sample/demo" }]) {
    assert.equal((await post(body)).status, 400);
  }
  assert.equal((await post({ code: ".".repeat(48001) })).status, 413);
});

test("Keep non-public projects out of file retrieval", async t => {
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json({ private: true }));
  assert.equal(await readPublicProject({ owner: "demo", repo: "hidden" }), null);
  assert.equal(mock.mock.callCount(), 1);
});

test("Read Unicode text when one of the two metadata files is missing", async t => {
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("README.md")) return Response.json({ content: Buffer.from("Résumé").toString("base64"), encoding: "base64" });
    if (url.endsWith("package.json")) return new Response(null, { status: 404 });
    return Response.json({ private: false });
  });
  assert.match(await readPublicProject({ owner: "demo", repo: "public" }), /Résumé/);
});

test("Missing credentials produce an actionable response without a network request", async t => {
  const saved = process.env.OPENROUTER_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  t.after(() => { if (saved !== undefined) process.env.OPENROUTER_API_KEY = saved; });
  const mock = t.mock.method(globalThis, "fetch", () => { throw new Error("Network call"); });
  const res = await post({ code: "answer = 42" });
  assert.equal(res.status, 503);
  assert.match((await res.json()).result, /OPENROUTER_API_KEY/);
  assert.equal(mock.mock.callCount(), 0);
});

test("Route each mode to the configured model using a simulated response", async t => {
  const saved = process.env.OPENROUTER_API_KEY;
  process.env.OPENROUTER_API_KEY = "test-only";
  t.after(() => {
    if (saved === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = saved;
  });
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ choices: [{ message: { content: "Example response" } }] }));
  for (const mode of ["explain", "debug", "optimize"]) {
    const res = await post({ mode, code: "x = 42" });
    assert.deepEqual(await res.json(), { result: "Example response" });
    const [url, options] = mock.mock.calls.at(-1).arguments;
    assert.equal(url, "https://openrouter.ai/api/v1/chat/completions");
    assert.equal(options.headers["X-OpenRouter-Title"], "AI ASSISSTANT- AI Developer Tool");
    assert.equal(JSON.parse(options.body).messages[1].content, "x = 42");
  }
});
