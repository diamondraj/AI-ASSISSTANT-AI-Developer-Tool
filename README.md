<h1 align="center">AI ASSISSTANT- AI Developer Tool</h1>
<p align="center"><strong>Explain code · Find bugs · Improve performance</strong></p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js_16-111827?style=for-the-badge&logo=nextdotjs&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React_19-17283C?style=for-the-badge&logo=react" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img alt="LangChain" src="https://img.shields.io/badge/LangChain-18534E?style=for-the-badge&logo=langchain&logoColor=white" />
  <img alt="OpenRouter" src="https://img.shields.io/badge/OpenRouter-5655CB?style=for-the-badge&logo=openrouter&logoColor=white" />
</p>

<p align="center">
  <a href="https://ai-assisstant-ai-developer-tool.vercel.app/">Live Website</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="https://github.com/diamondraj2574-cloud/AI-ASSISSTANT-AI-Developer-Tool/issues">Report an issue</a> ·
  <a href="https://diamond-raj.vercel.app/">Portfolio</a>
</p>

Why does a search function miss the first item in a list? Paste the function, select **Debug**, and compare the failing input with the suggested fix. The editor keeps your code and the review side by side.

![Debug example showing an index of zero being mistaken for a missing value](public/debug.png)

## Features

| Mode | What to try | What to look for |
| --- | --- | --- |
| **Explain** | A function that groups tasks by status | A walkthrough of the input, intermediate counts and return value |
| **Debug** | A search that fails for the first item | An input that reproduces the error and a small correction |
| **Optimize** | A loop that checks for duplicates | A faster approach and its memory cost |
| **GitHub repo** | A public repository URL | A review of the root `README.md` and `package.json` when available |

For a review of a specific source file, paste its contents in **Code snippet**. The repository option only reads project metadata.

## Quick start

Use Node.js 22.12 or newer and npm.

```sh
git clone https://github.com/diamondraj2574-cloud/AI-ASSISSTANT-AI-Developer-Tool.git
cd AI-ASSISSTANT-AI-Developer-Tool
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Choose a mode and select **Load example** to explore a built-in case without a key. Use **Clear** to reset the current input.

### Live analysis

1. Copy `.env.example` to `.env.local` in the project root.
2. Add your [OpenRouter API key](https://openrouter.ai/keys) to `OPENROUTER_API_KEY`. Leave `GITHUB_TOKEN` empty for unauthenticated public access.
3. Restart the development server. Paste a snippet or select **GitHub repo** and enter a URL such as `https://github.com/diamondraj2574-cloud/Diamond-Raj-Portfolio`.
4. Select **Analyze**. Use **Copy** to save the answer, then check suggested changes with your own tests.

OpenRouter requests use `openai/gpt-4o-mini` and may incur charges. If you supply a GitHub token, limit it to public read access.

## Screenshots

These screenshots show the built-in examples. You can reproduce them locally without making a model request.

**Explain** follows a task counter through a short list.

![Explain mode showing the count for each task status](public/explain.png)

**Optimize** compares repeated array searches with a Set.

![Optimize mode showing the trade-off between runtime and memory](public/optimize.png)

**GitHub repo** shows the scope of a project review.

![Public GitHub project metadata example using Diamond Raj's portfolio](public/repo-analysis.png)

## System architecture

```mermaid
flowchart TD
    UI[Next.js interface] -->|Load example| Local[Built-in examples]
    UI -->|Analyze| API[POST /api/analyze]
    API -->|Code| Split[LangChain text splitter]
    API -->|Repository URL| GitHub[Public GitHub metadata]
    GitHub --> Split
    Split --> Select[Select excerpts for the chosen mode]
    Select --> Model[OpenRouter]
    Model --> Output[Analysis panel]
    Local --> Output
```

The server splits text into chunks of up to 800 characters with 150 characters of overlap. Explain uses the first three chunks. Debug and Optimize select up to four keyword matches and fall back to the first three chunks if no keyword matches. This limits the context available to the model, so short, focused snippets work best.

## Tech stack and project structure

| Component | Technology | Source |
| --- | --- | --- |
| Interface | Next.js 16, React 19, Tailwind CSS 3 | [Page](app/page.js) · [Styles](app/globals.css) |
| Local examples | JavaScript | [Examples](app/examples.js) |
| Analysis | Next.js Route Handler, OpenRouter | [API](app/api/analyze/route.js) |
| Context selection | LangChain text splitters, keyword matching | [Retrieval](lib/rag.js) |
| Repository metadata | GitHub REST API | [GitHub client](lib/github.js) |
| Tests | Node.js test runner | [Test suite](analysis.test.mjs) |

## Development

```sh
npm run lint
npm test
npm run build
npm start
```

The tests use simulated service responses. They check input validation, text splitting, context selection, missing credentials, and GitHub file handling.

## Data and credentials

- **Load example** stays in the browser. **Analyze** sends selected excerpts to OpenRouter. Remove secrets and private information before submitting code.
- Keep credentials in `.env.local` or server environment variables. The committed `.env.example` contains empty placeholders.
- Before hosting the app, restrict access to the endpoint and add usage limits to control API costs.

## Roadmap

- [ ] Let users select individual source files from a public repository.
- [ ] Show the excerpts used for each review.
- [ ] Accept a local file as an alternative to pasting code.

## Author

**[Diamond Tirthankar Raj](https://github.com/diamondraj2574-cloud)** · Author of this customized edition

[GitHub](https://github.com/diamondraj2574-cloud) · [LinkedIn](https://www.linkedin.com/in/diamondraj/) · [Portfolio](https://diamond-raj.vercel.app/)

[Source attribution and licensing notes](NOTICE.md)
