#!/usr/bin/env node
// Post-docgen sanitizer for the generated provider docs.
//
// Vendor descriptions can carry literal angle-bracket placeholders (<region>,
// <account-id>), stray unpaired HTML (</code>, <p>) and XML samples
// (<Grantee xsi:type="...">). MDX v3 parses any raw <token> as JSX and
// fails the build on the first mismatch; braces ({...}) parse as JSX
// expressions with the same failure mode.
//
// The doc generator's own structure is line-shaped: one `<td>...</td>`
// cell per line, and description text ONLY ever appears as td inner
// content. So the deterministic fix: inside every description cell,
// escape ALL angle brackets and braces (protecting the stage-1
// backtick-wrapped `<placeholder>` tokens as <code> spans); leave
// every other line - tables, Tabs/TabItem/CodeBlock, CopyableCode,
// index link lists - byte-for-byte untouched.
//
// Run after `npm run generate-docs`, before building the website.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const docsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs');

const TD_LINE = /^(\s*<td>)(.*)(<\/td>\s*)$/;
const LINK_TOKEN = '<a href="#[^"]*">(?:<CopyableCode\\b[^<>]*\\/>|<code>[^<>]*<\\/code>)<\\/a>';
const LINK_TOKEN_CELL = new RegExp(`^${LINK_TOKEN}(?:,\\s*${LINK_TOKEN})*$`);
const BACKTICKED = /`<([A-Za-z][A-Za-z0-9_.:-]*)>`/g;
// Control-char sentinels: cannot occur in generated markdown.
const OPEN = '';
const CLOSE = '';

let filesChanged = 0;
let cellsEscaped = 0;
let hostAnnotated = 0;
let readOnlyReworded = 0;

// ---------------------------------------------------------------------------
// gitlab-specific passes
//
// 1. host is an OpenAPI server variable resolved from GITLAB_HOST
//    (x-stackQL-envVar), falling back to gitlab.com (the
//    x-stackQL-envVarSelector default). docgen merges server variables into
//    every method's required parameters and example WHERE clauses, but the
//    engine never requires host, so every example
//    `host = '{{ host }}' -- required` is rewritten to
//    "-- optional (defaults to gitlab.com; or set GITLAB_HOST)".
//    docgen also prints the server variable's extensions in the parameter
//    table; the x-stackQL-envVarSelector that carries the gitlab.com
//    fallback is dropped from that text (the description already says it).
// 2. The provider is read-only: docgen's resource boilerplate "Creates,
//    updates, deletes, gets or lists" is reworded to "Gets or lists".
// ---------------------------------------------------------------------------
const HOST_REQUIRED_SQL = /(\bhost\s*=\s*'\{\{ host \}\}'\s*--\s*)required(?:\s+\(defaults to gitlab\.com; or set GITLAB_HOST\))?/;
const READ_ONLY_BOILERPLATE = /Creates, updates, deletes, gets or lists a /g;
// one-entry selector JSON, raw or brace-escaped, up to the closing parenthesis
const HOST_SELECTOR_TEXT = /, x-stackQL-envVarSelector: (?:\{|&#123;)[^)]*?(?:\}|&#125;)(?:\}|&#125;)(?=\))/;

function gitlabPasses(lines) {
  let changed = false;
  for (let i = 0; i < lines.length; i++) {
    if (HOST_SELECTOR_TEXT.test(lines[i])) {
      lines[i] = lines[i].replace(HOST_SELECTOR_TEXT, '');
      changed = true;
    }
    const line = lines[i];
    if (HOST_REQUIRED_SQL.test(line)) {
      lines[i] = line.replace(HOST_REQUIRED_SQL, '$1optional (defaults to gitlab.com; or set GITLAB_HOST)');
      changed = true; hostAnnotated++;
    } else if (READ_ONLY_BOILERPLATE.test(line)) {
      lines[i] = line.replace(READ_ONLY_BOILERPLATE, 'Gets or lists a ');
      changed = true; readOnlyReworded++;
    }
  }
  return changed;
}

function escapeDescription(inner) {
  let out = inner.replace(BACKTICKED, (m, name) => OPEN + name + CLOSE);
  out = out
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\{/g, '&#123;')
    .replace(/\}/g, '&#125;')
    // Regex fragments in descriptions ("s3://([^/]+)(/.*)?") read as
    // markdown links ("[...](...)") and crash the link resolver.
    .replace(/\[/g, '&#91;')
    .replace(/\]/g, '&#93;')
    // GFM autolinks bare "scheme://..." literals on the DECODED text
    // tree (entity escapes cannot evade it) and Docusaurus crashes on
    // regex-shaped ones ("https://.+"). A zero-width space inside "://"
    // is invisible in rendering but breaks the autolink prefix match.
    .replace(/:\/\//g, ':​//');
  out = out.split(OPEN).join('<code>&lt;').split(CLOSE).join('&gt;</code>');
  return out;
}

// Inside a CodeBlock template literal, a lone backslash before u/x is a JS
// string escape (backslash-u007F evaluates to a DEL byte at build time), and ${
// starts interpolation. Double the backslash / escape the $ so the source
// text renders verbatim.
// The (?<!\\) guards skip sequences that are already escaped in the
// source (e.g. IAM session policies carry literal "\${Transfer:UserName}").
function escapeTemplateLiteral(line) {
  return line
    .replace(/(?<!\\)\\(?=[ux])/g, '\\\\')
    .replace(/(?<!\\)\$\{/g, '\\${');
}

function sanitize(text) {
  const lines = text.split('\n');
  let changed = gitlabPasses(lines);
  let inFence = false;
  let inTabItemProse = false;
  let inCodeBlock = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    // <CodeBlock>{`...`}</CodeBlock> spans hold verbatim SQL in a JSX
    // template literal. The MDX/HTML escapes applied elsewhere must NOT
    // touch these lines, but JS still evaluates the template literal, so
    // sequences like backslash-u007F in AWS description text become raw control
    // characters in the built HTML. Neutralize JS escape starts (\u, \x)
    // and interpolation (${) so the text survives verbatim.
    if (inCodeBlock) {
      if (/<\/CodeBlock>/.test(line)) inCodeBlock = false;
      const esc = escapeTemplateLiteral(line);
      if (esc !== line) { lines[i] = esc; changed = true; }
      continue;
    }
    if (/<CodeBlock\b/.test(line)) {
      if (!/<\/CodeBlock>/.test(line)) inCodeBlock = true;
      const esc = escapeTemplateLiteral(line);
      if (esc !== line) { lines[i] = esc; changed = true; }
      continue;
    }
    if (/^<TabItem\b/.test(trimmed)) {
      inTabItemProse = true;
      continue;
    }
    if (/^<\/TabItem>/.test(trimmed)) {
      inTabItemProse = false;
      continue;
    }

    // Description table cells (one <td>...</td> per line).
    const m = TD_LINE.exec(line);
    if (m) {
      const inner = m[2];
      if (/^<CopyableCode\b[^<>]*\/>$/.test(inner)) continue;
      // Structural link cells in the Methods/Parameters tables: one or
      // more comma-separated anchor-wrapped tokens
      // (<a href="#m"><CopyableCode .../></a> or
      // <a href="#parameter-x"><code>x</code></a>). Generated structure,
      // not description text - must stay verbatim.
      if (LINK_TOKEN_CELL.test(inner)) continue;
      const codeCell = /^<code>([^<>]*)<\/code>$/.exec(inner);
      if (codeCell) {
        // Type/pattern cells: regex patterns form accidental markdown
        // links ("[...](...)" inside character classes) and MDX brace
        // expressions ({4,7} quantifiers). Neutralise both; entities
        // decode inside the <code> element so rendering is unchanged.
        const escaped = codeCell[1]
          .replace(/\[/g, '&#91;')
          .replace(/\]/g, '&#93;')
          .replace(/\{/g, '&#123;')
          .replace(/\}/g, '&#125;')
          .replace(/:\/\//g, ':​//');
        if (escaped !== codeCell[1]) {
          lines[i] = m[1] + '<code>' + escaped + '</code>' + m[3];
          cellsEscaped++;
          changed = true;
        }
        continue;
      }
      const escaped = escapeDescription(inner);
      if (escaped !== inner) {
        lines[i] = m[1] + escaped + m[3];
        cellsEscaped++;
        changed = true;
      }
      continue;
    }

    // Method-description prose inside <TabItem> blocks (the paragraphs
    // between the TabItem opener and the ```sql fence). Prose never
    // starts with '<'; anything with raw angle brackets or braces there
    // is hostile description content.
    if (inTabItemProse && trimmed && !trimmed.startsWith('<') && /[<>{}]/.test(line)) {
      const escaped = escapeDescription(line);
      if (escaped !== line) {
        lines[i] = escaped;
        cellsEscaped++;
        changed = true;
      }
    }
  }
  return { text: lines.join('\n'), changed };
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(p);
    } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
      const before = fs.readFileSync(p, 'utf8');
      const { text: after, changed } = sanitize(before);
      if (changed) {
        fs.writeFileSync(p, after);
        filesChanged++;
      }
    }
  }
}

walk(docsDir);

// The provider summary on the landing page: docgen counts every entry under
// each service directory, which includes the service's own index file, so it
// overstates the resource count by one per service. Recount from the
// resource directories and rewrite the figure.
let summaryFixed = false;
const indexPath = path.join(docsDir, 'index.md');
const servicesDir = path.join(docsDir, 'services');
if (fs.existsSync(indexPath) && fs.existsSync(servicesDir)) {
  const resourceCount = fs.readdirSync(servicesDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => fs.readdirSync(path.join(servicesDir, d.name), { withFileTypes: true }).filter((e) => e.isDirectory()).length)
    .reduce((a, b) => a + b, 0);
  const before = fs.readFileSync(indexPath, 'utf8');
  const after = before.replace(/total resources: __\d+__/, `total resources: __${resourceCount}__`);
  if (after !== before) { fs.writeFileSync(indexPath, after); summaryFixed = true; }
}
console.log(`sanitize-docs: escaped ${cellsEscaped} description cell(s) across ${filesChanged} file(s); ${hostAnnotated} host annotation(s); ${readOnlyReworded} read-only rewording(s)${summaryFixed ? '; landing-page resource count corrected' : ''}`);
