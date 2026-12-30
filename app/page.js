"use client";

import { useState } from "react";
import { examples } from "./examples";

export default function Home() {
  const [code, setCode] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [mode, setMode] = useState("explain");
  const [source, setSource] = useState("code");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [sample, setSample] = useState(false);
  const [copyLabel, setCopyLabel] = useState("Copy");
  const github = source === "github";
  const input = github ? repoUrl : code;
  const setInput = github ? setRepoUrl : setCode;
  const example = examples[github ? "github" : mode];
  const text = sample ? example.output.map(pair => pair.join("\n")).join("\n\n") : response;

  function resetOutput() {
    setResponse("");
    setSample(false);
    setCopyLabel("Copy");
  }

  function loadExample() {
    resetOutput();
    setInput(example.input.join("\n"));
    setSample(true);
  }

  async function analyzeCode() {
    if (!input.trim() || loading) return;
    resetOutput();
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(github ? { repoUrl: repoUrl.trim(), mode } : { code, mode }),
      });
      const data = await res.json();
      setResponse(data.result || "No response from AI.");
    } catch {
      setResponse("Could not reach the analysis service. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Select text to copy");
    }
  }

  return (
    <main className="min-h-screen px-4 sm:px-8 mx-auto max-w-[1240px] pb-7">
      <header className="flex items-center justify-between flex-wrap gap-3 py-5 border-b border-slate-800">
        <div className="flex items-center gap-3 font-semibold tracking-tight">
          <svg aria-hidden="true" width="34" height="34" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="11" fill="#2563eb" />
            <path d="m13 14-6 6 6 6m14-12 6 6-6 6M23 9l-6 22" fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.1" />
          </svg>
          <span>AI ASSISSTANT- <span className="text-blue-300 font-medium">AI Developer Tool</span></span>
        </div>
        <a className="text-slate-300 text-sm hover:text-white" href="https://diamond-raj.vercel.app/">Diamond Tirthankar Raj ↗</a>
      </header>

      <div className="flex flex-wrap justify-between items-center gap-5 my-7">
        <h1 className="text-[clamp(1.65rem,3vw,2.15rem)] leading-tight font-bold tracking-tight">Explain, debug, and improve code</h1>
        <div className="flex gap-1 bg-[#111c30] border border-slate-700 rounded-xl p-1 text-sm">
          {["code", "github"].map(key => (
            <button key={key} disabled={loading} aria-pressed={source === key}
              className={"px-4 py-2 rounded-lg font-medium " + (source === key ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white")}
              onClick={() => { if (source !== key) { setSource(key); resetOutput(); } }}>
              {key === "code" ? "Code snippet" : "GitHub repo"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <section className="panel">
          <div className="panel-title">
            <h2>{github ? "Repository" : "Source code"}</h2>
            <select aria-label="Analysis mode" value={mode} disabled={loading}
              onChange={e => {
                const nextMode = e.target.value;
                setMode(nextMode);
                if (sample && !github) {
                  setCode(examples[nextMode].input.join("\n"));
                  setCopyLabel("Copy");
                } else {
                  resetOutput();
                }
              }}
              className="bg-[#1d2b42] border border-slate-600 rounded-lg px-3 py-2 text-sm">
              <option value="explain">Explain</option>
              <option value="debug">Debug</option>
              <option value="optimize">Optimize</option>
            </select>
          </div>
          {github ? (
            <div className="well p-5">
              <label htmlFor="repo" className="text-sm font-medium">Public GitHub URL</label>
              <input id="repo" value={repoUrl} disabled={loading} type="url" autoComplete="off"
                onChange={e => { setRepoUrl(e.target.value); resetOutput(); }}
                placeholder="https://github.com/owner/repository"
                className="block w-full bg-slate-900 rounded-lg border border-slate-600 px-3 py-3 mt-3 mb-6 text-sm" />
              <h3>Files used for review</h3>
              <p className="mt-2 text-slate-300 text-sm leading-6">The assistant checks README.md and package.json at the root of the repository. Paste code directly for a review of the implementation.</p>
            </div>
          ) : (
            <textarea aria-label="Source code" value={code} disabled={loading} spellCheck={false}
              maxLength={48000} onChange={e => { setCode(e.target.value); resetOutput(); }}
              placeholder="Paste your code here, or load an example below."
              className="well resize-none font-mono text-[14px] leading-6 p-5 text-blue-100" />
          )}
          <div className="flex items-center gap-4 mt-4 flex-wrap text-sm">
            <button onClick={analyzeCode} disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-3 rounded-lg font-semibold">
              {loading ? "Analyzing…" : "Analyze →"}
            </button>
            <button onClick={() => { setInput(""); resetOutput(); }} disabled={loading || !input}
              className="text-slate-300 hover:text-white">Clear</button>
            <button onClick={loadExample} disabled={loading || Boolean(input && !sample)}
              className="ml-auto text-blue-300 hover:text-blue-200">Load example</button>
          </div>
        </section>
        <section className="panel">
          <div className="panel-title">
            <h2>AI analysis</h2>
            {text && <button onClick={copy} className="text-sm text-blue-300 hover:text-white">{copyLabel}</button>}
          </div>
          <div className="well p-5 overflow-auto break-words" aria-live="polite" aria-busy={loading}>
            {sample ? example.output.map(([title, value]) => (
              <div key={title} className="mb-4 last:mb-0">
                <h3>{title}</h3>
                <p className="whitespace-pre-wrap mt-1 text-[15px] text-slate-200 leading-[1.55]">{value}</p>
              </div>
            )) : response ? (
              <pre className="whitespace-pre-wrap font-mono text-sm leading-6 text-slate-200">{response}</pre>
            ) : (
              <div className="grid place-items-center h-full text-center text-slate-400">
                <div>
                  <div className="font-mono text-2xl mb-3 text-blue-400" aria-hidden="true">&lt;/&gt;</div>
                  {loading ? "Reviewing your input…" : "Your analysis will appear here."}
                </div>
              </div>
            )}
          </div>
          <div className="min-h-11 mt-4 flex items-center gap-2 text-sm text-slate-300">
            <span className={"rounded-full w-2 h-2 shrink-0 " + (sample ? "bg-teal-400" : "bg-blue-400")} />
            {sample ? "Local example · No API request sent" : "Analyze sends selected excerpts to OpenRouter."}
          </div>
        </section>
      </div>
    </main>
  );
}
