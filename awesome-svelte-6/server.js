import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { marked } from "marked";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 5959;

// The Awesome Svelte content lives in the nested fork folder's README.
const README_PATH = join(__dirname, "awesome-svelte-fork", "README.md");

const PAGE = (body) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Superist Awesome Svelte</title>
  <style>
    :root { color-scheme: light dark; }
    body {
      max-width: 860px;
      margin: 0 auto;
      padding: 2.5rem 1.25rem 6rem;
      font: 16px/1.65 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #1b1b1f;
      background: #dcfce7;
    }
    @media (prefers-color-scheme: dark) {
      body { color: #e6e6e6; background: #143d28; }
      a { color: #ff6b4a; }
      code { background: #26262c; }
      pre { background: #26262c; }
      hr { border-color: #333; }
    }
    a { color: #ff3e00; }
    h1, h2, h3 { line-height: 1.25; }
    code { background: #f4f4f5; padding: 0.15em 0.35em; border-radius: 4px; font-size: 0.9em; }
    pre { background: #f4f4f5; padding: 1rem; border-radius: 8px; overflow-x: auto; }
    pre code { background: none; padding: 0; }
    img { max-width: 100%; }
    hr { border: none; border-top: 1px solid #e4e4e7; margin: 2rem 0; }
    table { border-collapse: collapse; }
    td, th { border: 1px solid #ddd; padding: 0.4rem 0.6rem; }
  </style>
</head>
<body>
${body}
</body>
</html>`;

const server = createServer(async (req, res) => {
  if (req.url === "/healthz") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("ok");
    return;
  }
  try {
    const md = await readFile(README_PATH, "utf8");
    const html = PAGE(marked.parse(md));
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  } catch (err) {
    res.writeHead(500, { "content-type": "text/html; charset=utf-8" });
    res.end(PAGE(`<h1>Could not render README</h1><pre>${err.message}</pre>`));
  }
});

server.listen(PORT, () => {
  console.log(`Awesome Svelte preview running at http://localhost:${PORT}`);
});
