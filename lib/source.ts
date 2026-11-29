import { renderToMarkdown } from "fumadocs-core/server";
import { llms, loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { createElement } from "react";
import { docsRoute } from "./shared";

export const docs = defineDocs({
  dir: "content/docs",
});

export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
});

export const docsLlms = llms(source, {
  renderPage: (page) => renderToMarkdown(createElement(page.data.body)),
});
