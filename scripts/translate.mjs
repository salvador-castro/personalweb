#!/usr/bin/env node
// Translates the Spanish site into English and Portuguese with the Claude API.
//
// Spanish is the source of truth. This script only touches what changed since the last run:
//   - posts and projects (src/app/blog/posts, src/app/trabajos/projects)
//       -> src/i18n/content/<locale>/<blog|trabajos>/<spanish-slug>.mdx
//   - site copy modules (src/app/resources/{content.js,services.ts,pricing.ts,tags.ts,ui.ts})
//       -> src/app/resources/locales/<locale>/
// src/i18n/manifest.json keeps the hash of the Spanish file each translation was made from.
//
// Usage: npm run translate [-- options]
//   --dry-run          list what would be translated and the estimated cost, without calling the API
//   --only <text>      only files whose path contains <text>
//   --locale <code>    only one language (en or pt)
//   --limit <n>        translate at most n files (handy for a first test)
//   --force            translate even if the Spanish file didn't change
//   --accept           record the current Spanish files as translated (after editing a translation by hand)
//   --check            validate the existing translations without calling the API
//   --concurrency <n>  parallel requests (default 4)
//   --soft             never fail: missing credentials or a failed file only print a warning (CI)
//   --cli              translate through the Claude Code CLI (`claude -p`), billed to your
//                      Claude Pro/Max plan instead of API credit; uses Sonnet unless --model is given
//   --model <name>     model to use (API mode: a model id; --cli mode: an alias such as sonnet or opus)
//
// Credentials: `ant auth login`, or the ANTHROPIC_API_KEY environment variable.
// With --cli: the Claude Code login (`claude` then /login); ANTHROPIC_API_KEY is ignored.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import matter from "gray-matter";
import ts from "typescript";
import { spawn } from "node:child_process";
import Anthropic from "@anthropic-ai/sdk";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const MANIFEST = path.join(ROOT, "src/i18n/manifest.json");
const TRANSLATIONS_DIR = path.join(ROOT, "src/i18n/content");
const RESOURCES_DIR = path.join(ROOT, "src/app/resources");

const API_MODEL = "claude-opus-5-5";
const CLI_MODEL = "sonnet";
const PRICE_PER_MTOK = { input: 4, output: 20 }; // USD, for the --dry-run estimate

const LANGUAGES = {
  en: {
    name: "English",
    style:
      "Natural, idiomatic international English. Address the reader as \"you\". Keep the author's voice: first person, direct, friendly and professional.",
    numbers: "Use English number formatting (150,000).",
  },
  pt: {
    name: "Brazilian Portuguese",
    style:
      "Natural, idiomatic Brazilian Portuguese. Address the reader as \"você\". Keep the author's voice: first person, direct, friendly and professional.",
    numbers: "Use Brazilian number formatting (150.000).",
  },
};

const COLLECTIONS = {
  blog: { dir: path.join(ROOT, "src/app/blog/posts"), kind: "blog post" },
  trabajos: { dir: path.join(ROOT, "src/app/trabajos/projects"), kind: "portfolio case study (a project the author built for a client)" },
};

const MODULES = ["content.js", "services.ts", "pricing.ts", "tags.ts", "ui.ts"];

/** Frontmatter fields that are translated (must match TRANSLATED_FIELDS in src/i18n/content.ts) */
const TRANSLATED_FIELDS = ["title", "seoTitle", "summary", "faq", "industry", "location"];

// ── CLI ──

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
};
const opts = {
  dryRun: flag("dry-run"),
  only: option("only"),
  locale: option("locale"),
  limit: option("limit") ? Number(option("limit")) : Infinity,
  force: flag("force"),
  accept: flag("accept"),
  check: flag("check"),
  concurrency: Number(option("concurrency") ?? 4),
  soft: flag("soft"),
  cli: flag("cli"),
  model: option("model"),
};
const MODEL = opts.model ?? (opts.cli ? CLI_MODEL : API_MODEL);
const targetLocales = opts.locale ? [opts.locale] : Object.keys(LANGUAGES);
if (targetLocales.some((code) => !LANGUAGES[code])) {
  console.error(`Unknown locale: ${opts.locale}. Use one of: ${Object.keys(LANGUAGES).join(", ")}`);
  process.exit(1);
}

// ── Helpers ──

const sha = (text) => crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);
const rel = (file) => path.relative(ROOT, file).split(path.sep).join("/");
const read = (file) => fs.readFileSync(file, "utf-8").replace(/\r\n/g, "\n");

function loadManifest() {
  if (!fs.existsSync(MANIFEST)) return {};
  return JSON.parse(fs.readFileSync(MANIFEST, "utf-8"));
}

function saveManifest(manifest) {
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(MANIFEST, `${JSON.stringify(sorted, null, 2)}\n`);
}

function slugify(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

/** Strips a ``` fence the model may wrap the whole answer in */
function unwrap(text) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```[\w-]*\n([\s\S]*?)\n```$/);
  return fenced ? fenced[1] : trimmed;
}

// ── Jobs ──

function listJobs(manifest) {
  const jobs = [];
  for (const locale of targetLocales) {
    for (const file of MODULES) {
      const source = path.join(RESOURCES_DIR, file);
      const target = path.join(RESOURCES_DIR, "locales", locale, file);
      jobs.push({ type: "module", locale, source, target, file });
    }
    for (const [collection, { dir, kind }] of Object.entries(COLLECTIONS)) {
      for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".mdx")).sort()) {
        const slug = file.replace(/\.mdx$/, "");
        jobs.push({
          type: "mdx",
          locale,
          collection,
          kind,
          slug,
          source: path.join(dir, file),
          target: path.join(TRANSLATIONS_DIR, locale, collection, file),
        });
      }
    }
  }
  for (const job of jobs) {
    job.key = rel(job.target);
    job.text = read(job.source);
    job.hash = sha(job.text);
    job.pending = opts.force || !fs.existsSync(job.target) || manifest[job.key] !== job.hash;
  }
  return jobs.filter((job) => !opts.only || rel(job.source).includes(opts.only) || job.key.includes(opts.only));
}

/** Translations whose Spanish source was deleted or renamed */
function orphanTranslations() {
  const orphans = [];
  for (const locale of targetLocales) {
    for (const [collection, { dir }] of Object.entries(COLLECTIONS)) {
      const folder = path.join(TRANSLATIONS_DIR, locale, collection);
      if (!fs.existsSync(folder)) continue;
      for (const file of fs.readdirSync(folder).filter((name) => name.endsWith(".mdx"))) {
        if (!fs.existsSync(path.join(dir, file))) orphans.push(path.join(folder, file));
      }
    }
  }
  return orphans;
}

// ── Prompts ──

function systemPrompt(locale) {
  const language = LANGUAGES[locale];
  return `You translate the website of an Argentine freelance web developer (portfolio, services with prices, and a tech blog for a general audience) from Argentine Spanish into ${language.name}.

Style: ${language.style} Translate meaning, not word by word: the result must read as if it had been written in ${language.name}. Do not add, drop or summarize content, and never add translator notes.

Rules:
- Keep unchanged: code, commands, file names, URLs and paths (including internal links such as /servicios/paginas-web or /blog/some-post: the site rewrites them), image paths, MDX/JSX component names and props that are not visible text, brand and product names, people's names.
- Translate visible text everywhere, including image alt text and visible JSX props such as title, label or description.
- Argentine terms with no equivalent (AFIP/ARCA, monotributo, Factura C, CUIT, Mercado Pago, etc.): keep the term, with a short explanation the first time if a foreign reader would not understand it.
- Prices in Argentine pesos written with "$" become "ARS" amounts (e.g. "$150.000" -> "ARS 150,000" in English) so they are not mistaken for US dollars. Amounts in USD stay in USD. ${language.numbers}
- Keep Markdown structure exactly: same headings, lists, tables, emphasis, code blocks, blockquotes and line breaks between blocks.
- Places in Argentina keep their names (Villa María, Córdoba, Buenos Aires).
- Fixed wording, so every page reads the same: the heading "En resumen" is "${locale === "en" ? "In short" : "Resumindo"}" and "Fuentes" is "${locale === "en" ? "Sources" : "Fontes"}"; a blog post called "nota" is "${locale === "en" ? "post" : "matéria"}".
- In source lists, the linked title of a cited article stays in its original language (it is the real title of that page); translate only the description around it.
- Spell out Argentine institutions, acronyms and events the first time (ANSES, INDEC, ENACOM, DNI, Hot Sale, CyberMonday, etc.) with a short explanation a foreign reader understands.`;
}

function mdxPrompt(job, previous, feedback) {
  const { data, content } = matter(job.text);
  const fields = Object.fromEntries(TRANSLATED_FIELDS.filter((key) => data[key] !== undefined).map((key) => [key, data[key]]));
  const source = matter.stringify(content, fields);
  const language = LANGUAGES[job.locale].name;

  let prompt = `Translate this ${job.kind} into ${language}.

<source>
${source}
</source>
`;
  if (previous) {
    prompt += `
This is the current translation, made from an earlier version of the source. Keep its wording and its slug for every part the source did not change; only update what changed.

<previous_translation>
${previous}
</previous_translation>
`;
  }
  prompt += `
Reply with the translated file only, starting with the "---" line of the frontmatter. The frontmatter must have:
- slug: ${previous ? "the slug of the current translation, unchanged" : `a short URL slug for the translated title, in ${language}: lowercase ASCII words joined by hyphens`}
- the same fields as the source (${Object.keys(fields).join(", ")}), translated, as valid YAML (quote strings that contain a colon).
- lengths for search results: "summary" between 120 and 160 characters, and "seoTitle" (or "title", when there is no seoTitle) at most 60. If the translated title is longer than 60 and the source has no seoTitle, add a "seoTitle" that fits, without changing "title".
Then the translated body.`;
  if (feedback) prompt += `\n\nA previous attempt was rejected for these reasons, fix them:\n${feedback}`;
  return prompt;
}

function modulePrompt(job, previous, feedback) {
  const language = LANGUAGES[job.locale].name;
  let prompt = `This source file (${job.file}) holds the Spanish copy of the website. Translate it into ${language}.

<source>
${job.text}
</source>

Translate only the user-visible text: string literals, template literal text and JSX text. Everything else must stay byte-for-byte identical in structure: imports, exported names, identifiers, object keys, function code, numbers, paths, URLs, slugs, ids and icon names. Keep every object and array entry in the same order. In template literals keep every \${...} expression (you may move them within the sentence). Adapt locale codes and wording to ${language}: e.g. toLocaleString("es-AR") becomes "${job.locale === "en" ? "en-US" : "pt-BR"}", and Spanish connectors in code (" y ") become the ${language} ones. Code comments may stay as they are.
`;
  if (previous) {
    prompt += `
This is the current translation, made from an earlier version of the source. Reuse its wording and its adaptations for everything the source did not change; only update what changed.

<previous_translation>
${previous}
</previous_translation>
`;
  }
  prompt += `\nReply with the complete translated file only, without a Markdown fence.`;
  if (feedback) prompt += `\n\nA previous attempt was rejected for these reasons, fix them:\n${feedback}`;
  return prompt;
}

// ── Validation ──

const linkTargets = (text) =>
  [...text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)|\b(?:href|src)=["']([^"']+)["']/g)]
    .map((match) => match[1] ?? match[2])
    .filter((target) => !target.startsWith("#"))
    .sort();
const componentNames = (text) => [...text.matchAll(/<([A-Z][A-Za-z0-9.]*)/g)].map((match) => match[1]).sort();
const fenceCount = (text) => (text.match(/^\s*```/gm) ?? []).length;
const imageCount = (text) => (text.match(/!\[/g) ?? []).length;

let compileMdx;
async function mdxCompiles(body) {
  compileMdx ??= (await import("@mdx-js/mdx")).compile;
  try {
    await compileMdx(body);
    return true;
  } catch {
    return false;
  }
}

async function validateMdx(job, output) {
  const errors = [];
  let parsed;
  try {
    parsed = matter(output);
  } catch (error) {
    return { errors: [`The frontmatter is not valid YAML: ${error.message}`] };
  }
  const { data, content } = parsed;
  const source = matter(job.text);

  if (!data.slug || typeof data.slug !== "string") errors.push("The frontmatter has no slug.");
  for (const field of TRANSLATED_FIELDS) {
    const original = source.data[field];
    if (original === undefined) continue;
    if (Array.isArray(original)) {
      const items = data[field];
      if (!Array.isArray(items) || items.length !== original.length) {
        errors.push(`"${field}" must have ${original.length} items, like the source.`);
      } else if (items.some((item) => !item?.question || !item?.answer)) {
        errors.push(`Every "${field}" item needs a question and an answer.`);
      }
    } else if (typeof data[field] !== "string" || !data[field].trim()) {
      errors.push(`The frontmatter is missing "${field}".`);
    }
  }

  const sourceBody = source.content;
  if (JSON.stringify(linkTargets(sourceBody)) !== JSON.stringify(linkTargets(content))) {
    errors.push("Links and image paths must be exactly the same as in the source (same targets, same count).");
  }
  if (JSON.stringify(componentNames(sourceBody)) !== JSON.stringify(componentNames(content))) {
    errors.push("The MDX components must be the same as in the source.");
  }
  if (fenceCount(sourceBody) !== fenceCount(content)) errors.push("The number of code blocks changed.");
  if (imageCount(sourceBody) !== imageCount(content)) errors.push("The number of images changed.");

  const ratio = content.trim().length / Math.max(1, sourceBody.trim().length);
  if (ratio < 0.5 || ratio > 2) errors.push(`The body is ${ratio.toFixed(2)}x the length of the source: translate all of it, without additions.`);

  if (job.locale === "en") {
    // Link texts are left out: source titles stay in their original language
    const prose = content.replace(/\[[^\]]*\]\([^)]*\)/g, "");
    const words = prose.split(/\s+/).length;
    const spanish = (prose.match(/\b(el|los|las|del|para|que|una|con|pero|también)\b/gi) ?? []).length;
    if (words > 50 && spanish / words > 0.03) errors.push("Part of the text is still in Spanish.");
  }

  if (!errors.length && (await mdxCompiles(sourceBody)) && !(await mdxCompiles(content))) {
    errors.push("The body is not valid MDX (check that JSX tags and braces are balanced and unchanged).");
  }
  return { errors, data, content };
}

// Strings that are code, not copy: they must not change
const PROTECTED_KEYS = new Set([
  "path", "href", "slug", "icon", "prefixIcon", "suffixIcon", "src", "image", "images", "avatar", "link",
  "id", "key", "url", "cover", "video", "timeZone", "lang", "currency", "variant", "size", "type",
]);
const PROTECTED_VALUE = [
  /^(\/|#|\.{1,2}\/|@\/|https?:|mailto:|tel:)/, // paths and URLs
  /^[\w.+-]+@[\w-]+\.[\w.]+$/, // emails
  /^[A-Z][A-Za-z_]+\/[A-Za-z_/]+$/, // time zones
  /^[a-z0-9]+(?:-[a-z0-9]+)+$/, // kebab-case slugs and ids
];

function isProtected(node) {
  const parent = node.parent;
  if (!parent) return false;
  if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isExternalModuleReference(parent)) return true;
  // Object keys ("sobre-mi": ...) and computed keys
  if ((ts.isPropertyAssignment(parent) || ts.isPropertyDeclaration(parent)) && parent.name === node) return true;
  if (ts.isElementAccessExpression(parent)) return true;
  if (ts.isPropertyAssignment(parent) && PROTECTED_KEYS.has(parent.name.getText().replace(/['"]/g, ""))) return true;
  if (ts.isJsxAttribute(parent) && PROTECTED_KEYS.has(parent.name.getText())) return true;
  if (ts.isCaseClause(parent) || (ts.isBinaryExpression(parent) && /[=!]==?/.test(parent.operatorToken.getText()))) return true;
  return PROTECTED_VALUE.some((pattern) => pattern.test(node.text));
}

const isTextNode = (node) =>
  ts.isStringLiteral(node) ||
  ts.isNoSubstitutionTemplateLiteral(node) ||
  ts.isTemplateHead(node) ||
  ts.isTemplateMiddle(node) ||
  ts.isTemplateTail(node) ||
  ts.isJsxText(node);

/** JSX children without the text in between: translations may reflow text around links */
function jsxChildren(nodes) {
  return nodes.filter(
    (child) =>
      !ts.isJsxText(child) &&
      !(ts.isJsxExpression(child) && child.expression && ts.isStringLiteral(child.expression) && !child.expression.text.trim()),
  );
}

function childrenOf(node) {
  if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
    const opening = ts.isJsxElement(node) ? [node.openingElement] : [];
    const closing = ts.isJsxElement(node) ? [node.closingElement] : [];
    return [...opening, ...jsxChildren([...node.children]), ...closing];
  }
  const children = [];
  ts.forEachChild(node, (child) => {
    children.push(child);
  });
  return children;
}

/** Compares two files node by node: only user-visible text may differ */
function compareModules(sourceText, outputText, fileName) {
  const kind = fileName.endsWith(".js") ? ts.ScriptKind.JSX : ts.ScriptKind.TSX;
  const parse = (text) => ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, kind);
  const a = parse(sourceText);
  const b = parse(outputText);
  const errors = [];

  if (b.parseDiagnostics?.length) {
    const diagnostic = b.parseDiagnostics[0];
    const { line } = b.getLineAndCharacterOfPosition(diagnostic.start ?? 0);
    return [`Syntax error at line ${line + 1}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, " ")}`];
  }

  const where = (node) => `line ${a.getLineAndCharacterOfPosition(node.getStart(a)).line + 1}`;

  const walk = (x, y) => {
    if (errors.length >= 5) return;
    if (x.kind !== y.kind) {
      errors.push(`Code structure changed near source ${where(x)} (${ts.SyntaxKind[x.kind]} became ${ts.SyntaxKind[y.kind]}).`);
      return;
    }
    if (isTextNode(x)) {
      if (isProtected(x) && x.text !== y.text) errors.push(`Source ${where(x)}: "${x.text}" is code (a key, path, id or slug) and must not change.`);
      return;
    }
    // Template literals: the interpolated expressions may move inside the sentence
    if (ts.isTemplateExpression(x)) {
      // Compared without the contents of string literals: "es-AR" may become "en-US"
      const skeleton = (span) =>
        span.expression
          .getText()
          .replace(/(["'`])((?:\\.|(?!\1).)*)\1/g, (literal, _quote, inner) =>
            PROTECTED_VALUE.some((pattern) => pattern.test(inner)) ? literal : '""',
          );
      const expressions = (node) => node.templateSpans.map(skeleton).sort().join("|");
      if (expressions(x) !== expressions(y)) errors.push(`Source ${where(x)}: a template literal must keep the same \${...} expressions.`);
      // Its text parts may be translated, except paths and slugs such as `/servicios/${slug}`
      const parts = (node) => [node.head, ...node.templateSpans.map((span) => span.literal)];
      const translated = new Set(parts(y).map((part) => part.text));
      for (const part of parts(x)) {
        if (isProtected(part) && !translated.has(part.text)) {
          errors.push(`Source ${where(x)}: "${part.text}" in a template literal is a path or id and must not change.`);
        }
      }
      return;
    }
    const xs = childrenOf(x);
    const ys = childrenOf(y);
    if (!xs.length && !ts.isJsxElement(x) && !ts.isJsxFragment(x)) {
      if (x.getText(a) !== y.getText(b)) errors.push(`Source ${where(x)}: "${x.getText(a)}" changed to "${y.getText(b)}".`);
      return;
    }
    if (xs.length !== ys.length) {
      errors.push(`Code structure changed near source ${where(x)} (${xs.length} parts became ${ys.length}).`);
      return;
    }
    xs.forEach((child, index) => walk(child, ys[index]));
  };
  walk(a, b);
  return errors;
}

// ── Claude ──

/** Runs one prompt through `claude -p`, billed to the Claude Code subscription */
function askCli(locale, prompt) {
  const cliArgs = [
    "-p", "--model", MODEL, "--system-prompt", systemPrompt(locale),
    "--tools", "", "--output-format", "json", "--no-session-persistence",
    "--setting-sources", "", "--strict-mcp-config",
  ];
  const env = { ...process.env };
  delete env.ANTHROPIC_API_KEY; // otherwise the CLI bills the API key instead of the plan
  return new Promise((resolve, reject) => {
    const child = spawn("claude", cliArgs, { env, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", (error) =>
      reject(error.code === "ENOENT" ? Object.assign(new Error("The claude CLI is not installed."), { auth: true }) : error),
    );
    child.on("close", () => {
      let result;
      try {
        result = JSON.parse(stdout);
      } catch {
        return reject(new Error(`claude -p failed: ${(stderr || stdout).trim().slice(0, 500)}`));
      }
      const text = String(result.result ?? "");
      if (result.is_error) {
        const error = new Error(`claude -p: ${text || result.subtype}`);
        if (/log ?in|authenticat|credentials/i.test(text)) error.auth = true;
        if (/usage limit|limit reached|rate limit/i.test(text)) error.limit = true;
        return reject(error);
      }
      if (result.stop_reason === "refusal") return reject(new Error("The model declined to translate this file."));
      if (result.stop_reason === "max_tokens") return reject(new Error("The translation was cut off (max_tokens)."));
      const usage = result.usage ?? {};
      resolve({
        text,
        usage: {
          input_tokens: (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0),
          output_tokens: usage.output_tokens ?? 0,
        },
      });
    });
    child.stdin.end(prompt);
  });
}

let client;
async function ask(locale, prompt) {
  if (opts.cli) return askCli(locale, prompt);
  client ??= new Anthropic({ maxRetries: 5 });
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 64000,
    output_config: { effort: "medium" },
    system: systemPrompt(locale),
    messages: [{ role: "user", content: prompt }],
    // If the model declines, the API retries on a fallback model instead of failing
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });
  const message = await stream.finalMessage();
  if (message.stop_reason === "refusal") throw new Error("The model declined to translate this file.");
  if (message.stop_reason === "max_tokens") throw new Error("The translation was cut off (max_tokens).");
  const text = message.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");
  return { text, usage: message.usage };
}

const totals = { input: 0, output: 0 };

async function translate(job, takenSlugs) {
  const previous = fs.existsSync(job.target) ? read(job.target) : undefined;
  const previousSlug = previous && job.type === "mdx" ? matter(previous).data.slug : undefined;
  let feedback;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt = job.type === "mdx" ? mdxPrompt(job, previous, feedback) : modulePrompt(job, previous, feedback);
    const { text, usage } = await ask(job.locale, prompt);
    totals.input += usage.input_tokens;
    totals.output += usage.output_tokens;
    const output = unwrap(text);

    if (job.type === "module") {
      const body = output.replace(/^\/\/ Generated from .*\n/, "");
      const errors = compareModules(job.text, body, job.file);
      if (!errors.length) {
        const header = `// Generated from ../../${job.file} by \`npm run translate\` (${LANGUAGES[job.locale].name}). Edit the Spanish file instead.\n`;
        return header + body.trimEnd() + "\n";
      }
      feedback = errors.map((error) => `- ${error}`).join("\n");
      continue;
    }

    const { errors, data, content } = await validateMdx(job, output);
    if (errors.length) {
      feedback = errors.map((error) => `- ${error}`).join("\n");
      continue;
    }
    // Published URLs never change: an existing translation keeps its slug
    let slug = previousSlug || slugify(data.slug) || job.slug;
    if (!previousSlug) {
      const base = slug;
      for (let n = 2; takenSlugs.has(slug); n++) slug = `${base}-${n}`;
    }
    takenSlugs.add(slug);
    const frontmatter = { slug };
    for (const field of TRANSLATED_FIELDS) if (data[field] !== undefined) frontmatter[field] = data[field];
    return matter.stringify(`\n${content.trim()}\n`, frontmatter);
  }
  throw new Error(`Rejected twice:\n${feedback}`);
}

/** Slugs already used by the translations of a locale and collection (excluding one source) */
function slugsInUse(locale, collection, exceptSlug) {
  const folder = path.join(TRANSLATIONS_DIR, locale, collection);
  if (!fs.existsSync(folder)) return new Set();
  return new Set(
    fs
      .readdirSync(folder)
      .filter((file) => file.endsWith(".mdx") && file !== `${exceptSlug}.mdx`)
      .map((file) => matter(read(path.join(folder, file))).data.slug)
      .filter(Boolean),
  );
}

async function pool(items, size, worker) {
  let next = 0;
  const run = async () => {
    while (next < items.length) await worker(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, run));
}

// ── Main ──

async function main() {
  const manifest = loadManifest();
  const jobs = listJobs(manifest);

  if (opts.accept) {
    let count = 0;
    for (const job of jobs.filter((item) => fs.existsSync(item.target))) {
      if (manifest[job.key] !== job.hash) count++;
      manifest[job.key] = job.hash;
    }
    saveManifest(manifest);
    console.log(`Recorded ${count} translation(s) as up to date.`);
    return;
  }

  if (opts.check) {
    let problems = 0;
    for (const job of jobs.filter((item) => fs.existsSync(item.target))) {
      const output = read(job.target);
      const errors =
        job.type === "module"
          ? compareModules(job.text, output.replace(/^\/\/ Generated from .*\n/, ""), job.file)
          : (await validateMdx(job, output)).errors;
      if (errors.length) {
        problems++;
        console.log(`${job.key}\n  ${errors.join("\n  ")}`);
      }
    }
    console.log(problems ? `\n${problems} translation(s) with problems.` : "All translations are valid.");
    if (problems) process.exitCode = 1;
    return;
  }

  const orphans = opts.only ? [] : orphanTranslations();
  const pending = jobs.filter((job) => job.pending).slice(0, opts.limit);

  if (opts.dryRun) {
    for (const orphan of orphans) console.log(`delete     ${rel(orphan)}`);
    for (const job of pending) console.log(`translate  ${job.key}`);
    // ~3.5 characters per token; input = system + source + previous translation, output ~ 1.15x the source
    const chars = pending.reduce((sum, job) => sum + job.text.length, 0);
    const inputTokens = (chars * 2) / 3.5 + pending.length * 900;
    const outputTokens = (chars * 1.15) / 3.5 + pending.length * 600;
    const cost = (inputTokens * PRICE_PER_MTOK.input + outputTokens * PRICE_PER_MTOK.output) / 1e6;
    console.log(`\n${pending.length} file(s) to translate, ${orphans.length} to delete. Estimated cost: ~US$${cost.toFixed(2)}`);
    return;
  }

  for (const orphan of orphans) {
    fs.rmSync(orphan);
    delete manifest[rel(orphan)];
    console.log(`deleted    ${rel(orphan)}`);
  }
  if (orphans.length) saveManifest(manifest);

  if (!pending.length) {
    console.log("Translations are up to date.");
    return;
  }

  if (process.env.CI && !opts.cli && !process.env.ANTHROPIC_API_KEY) {
    return warnOrFail(`${pending.length} file(s) need translating but ANTHROPIC_API_KEY is not set: skipping.`);
  }

  console.log(`Translating ${pending.length} file(s) with ${MODEL}...`);
  const failures = [];
  const taken = new Map();
  let done = 0;

  await pool(pending, opts.concurrency, async (job) => {
    const takenKey = `${job.locale}/${job.collection}`;
    if (job.type === "mdx" && !taken.has(takenKey)) taken.set(takenKey, slugsInUse(job.locale, job.collection));
    const takenSlugs = job.type === "mdx" ? taken.get(takenKey) : new Set();
    try {
      const output = await translate(job, takenSlugs);
      fs.mkdirSync(path.dirname(job.target), { recursive: true });
      fs.writeFileSync(job.target, output);
      manifest[job.key] = job.hash;
      saveManifest(manifest); // after every file, so an interrupted run keeps its progress
      console.log(`[${++done}/${pending.length}] ${job.key}`);
    } catch (error) {
      if (error instanceof Anthropic.AuthenticationError || /authentication|api key|credentials/i.test(error.message)) {
        throw Object.assign(error, { auth: true });
      }
      if (error.auth) throw error;
      // No credit or plan limit reached: every other file would fail the same way
      if (error.limit) throw error;
      if (/credit balance/i.test(error.message)) throw Object.assign(error, { credit: true });
      failures.push(job.key);
      console.error(`[${++done}/${pending.length}] FAILED ${job.key}: ${error.message}`);
    }
  });

  const cost = (totals.input * PRICE_PER_MTOK.input + totals.output * PRICE_PER_MTOK.output) / 1e6;
  console.log(`\nTokens: ${totals.input} in, ${totals.output} out` + (opts.cli ? " (billed to your Claude plan)." : ` (~US$${cost.toFixed(2)}).`));
  if (failures.length) return warnOrFail(`${failures.length} file(s) failed and will be retried on the next run:\n  ${failures.join("\n  ")}`);
}

function warnOrFail(message) {
  if (opts.soft) {
    console.warn(`::warning::${message.split("\n")[0]}`);
    console.warn(message);
    return;
  }
  console.error(message);
  process.exitCode = 1;
}

main().catch((error) => {
  if (error.auth && opts.cli) {
    return warnOrFail("The claude CLI is not logged in: run `claude`, then /login, and try again.\n" + error.message);
  }
  if (error.limit) {
    return warnOrFail("Your Claude plan's usage limit was reached: progress is saved, run the same command again later.\n" + error.message);
  }
  if (error.auth) {
    return warnOrFail(
      "No Claude API credentials: run `ant auth login` (or set ANTHROPIC_API_KEY) and try again.\n" + error.message,
    );
  }
  if (error.credit) {
    return warnOrFail(
      "The Claude API organization has no credit left: add credit in the Console (Settings > Billing) and run again.\n" + error.message,
    );
  }
  console.error(error);
  process.exitCode = 1;
});
