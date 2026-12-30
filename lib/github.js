export function parseGitHubRepoUrl(url) {
  if (typeof url !== "string") return null;
  const parts = /^https:\/\/github\.com\/([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,104})\/?$/i.exec(url.trim());
  if (!parts) return null;
  const repo = parts[2].replace(/\.git$/i, "");
  if (!repo || repo === "." || repo === ".." || repo.length > 100) return null;
  return { owner: parts[1], repo };
}

export async function fetchGitHubFile(owner, repo, path, token = "") {
  const headers = { Accept: "application/vnd.github+json" };
  if (token) headers.Authorization = "Bearer " + token;

  const res = await fetch(
    "https://api.github.com/repos/" + owner + "/" + repo + "/contents/" + path,
    { headers, redirect: "error", signal: AbortSignal.timeout(10000) }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("GitHub file unavailable");
  const data = await res.json();
  if (data.encoding !== "base64" || !data.content) return null;
  return Buffer.from(data.content, "base64").toString("utf8").slice(0, 24000);
}

// Confirm public visibility without credentials, even when a token is configured.
export async function readPublicProject({ owner, repo }, token = "") {
  const res = await fetch("https://api.github.com/repos/" + owner + "/" + repo, {
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok || (await res.json()).private !== false) return null;

  const [readme, pkg] = await Promise.all(
    ["README.md", "package.json"].map(name => fetchGitHubFile(owner, repo, name, token))
  );
  const sources = [];
  if (pkg) sources.push("FILE package.json\n" + pkg.slice(0, 600));
  if (readme) sources.push("FILE README.md\n" + readme);
  return sources.join("\n\n");
}
