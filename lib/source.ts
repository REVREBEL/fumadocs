import fs from "node:fs/promises";
import path from "node:path";
import { llms, loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { docsRoute } from "./shared";

export const docs = defineDocs({
  dir: "content/docs",
});

export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
});

export const docsLlms = llms(source, {
  renderPage: async (page) => {
    try {
      const filePath = path.join(process.cwd(), "content/docs", page.path);
      const rawContent = await fs.readFile(filePath, "utf-8");
      // Remove YAML frontmatter if present
      const bodyContent = rawContent.replace(/^---[\s\S]*?---\n*/, "");
      const title = page.data.title ? `# ${page.data.title}\n\n` : "";
      const desc = page.data.description
        ? `> ${page.data.description}\n\n`
        : "";
      return `${title}${desc}${bodyContent}`.trim();
    } catch {
      return `# ${page.data.title}\n\n${page.data.description || ""}`.trim();
    }
  },
});
