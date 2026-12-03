import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { marked } from "../../awesome-svelte-6/node_modules/marked/lib/marked.esm.js";

const root = new URL("../../", import.meta.url);
// Preserve the existing preview template while resolving the relocated content.
const source = await readFile(new URL("awesome-svelte-6/server.js", root), "utf8");
const template = source.match(/const PAGE = \(body\) => `([\s\S]*?)`;/)?.[1];
if (!template) throw new Error("The README preview template was not found.");

createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, "http://localhost").pathname;
    if (pathname === "/healthz") {
      res.writeHead(200, { "content-type": "text/plain" });
      res.end("ok");
      return;
    }
    if (pathname === "/awesome-svelte.svg") {
      const image = await readFile(new URL("awesome-svelte.svg", root));
      res.writeHead(200, { "content-type": "image/svg+xml" });
      res.end(image);
      return;
    }
    const markdown = await readFile(new URL("README.md", root), "utf8");
    const body = marked.parse(markdown);
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(template.replace("${body}", () => body));
  } catch (error) {
    console.error(error);
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end("Could not render README.");
  }
}).listen(Number(process.env.PORT) || 5959, "0.0.0.0");
