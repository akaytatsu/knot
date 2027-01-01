// Checks the translations: node check-i18n.mjs. Add --list to print the English texts as JSON.
import { readdirSync, readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(`public/${name}`, import.meta.url), "utf8");
const decode = (text) =>
  text.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const clean = (text) => text.replace(/\s+/g, " ").trim();

// Names, addresses and permission codes stay the same in every language.
const SAME = new Set(
  `Knot|Gmail|Outlook|IMAP|(Jev)|Jev (TypeSafe)|Ana Ribeiro|Marcos Lima|Júlia Prado|Rafael Souza|Studio Norte|Exemplo Bank|Exemplo Outdoors|Exemplo Outlet|Design Weekly|Product Notes|Market Brief|Design Weekly, Product Notes, Market Brief|openid|email|profile|calendar.events|calendar.calendarlist|.readonly|English`.split("|"),
);
const wanted = (text) => /\p{L}{2}/u.test(text) && !SAME.has(text) && !/^\S+[@.]\w\S*$/.test(text) && !/^[A-Z]{2}$/.test(text);

const found = new Set();
const add = (text) => wanted(clean(text)) && found.add(clean(text));
for (const page of ["index.html", "privacy.html", "terms.html"]) {
  let html = read(page).replace(/<!--[\s\S]*?-->/g, "").replace(/<(svg|script|template)\b[\s\S]*?<\/\1>/g, "");
  add(decode(html.match(/<title>(.*?)<\/title>/)[1]));
  add(decode(html.match(/<meta name="description" content="(.*?)"/)[1]));
  html = html.slice(html.indexOf("<body"));
  for (const [, value] of html.matchAll(/ (?:aria-label|alt)="([^"]+)"/g)) add(decode(value));
  html = html.replace(/<(\w+)[^>]* data-i18n-skip[^>]*>[\s\S]*?<\/\1>/g, "");
  html = html.replace(/<(\w+)[^>]* data-i18n-html[^>]*>([\s\S]*?)<\/\1>/g, (_, tag, inner) => (add(inner), ""));
  for (const text of html.split(/<[^>]+>/)) add(decode(text));
}
for (const [, text] of read("site.js").matchAll(/\bt\("([^"]+)"\)/g)) add(text);

if (process.argv.includes("--list")) {
  console.log(JSON.stringify([...found], null, 1));
  process.exit();
}

const tags = (text) => (text.match(/<[^>]+>/g) ?? []).sort().join();
const problems = [];
const files = readdirSync(new URL("public/i18n/", import.meta.url)).filter((name) => name.endsWith(".json"));
const listed = [...read("i18n.js").matchAll(/^ {4}"?([\w-]+)"?: "[^"]+",$/gm)].map(([, code]) => code).filter((code) => code !== "en");
for (const code of listed) if (!files.includes(`${code}.json`)) problems.push(`${code}: no file`);
for (const file of files) {
  const map = JSON.parse(read(`i18n/${file}`));
  if (!listed.includes(file.slice(0, -5))) problems.push(`${file}: not listed in i18n.js`);
  for (const text of found) if (!map[text]?.trim()) problems.push(`${file}: missing "${text}"`);
  for (const [text, value] of Object.entries(map)) {
    if (!found.has(text)) problems.push(`${file}: not on the site "${text}"`);
    if (tags(text) !== tags(value)) problems.push(`${file}: different markup in "${text}"`);
    if (text.includes("{n}") !== value.includes("{n}")) problems.push(`${file}: {n} differs in "${text}"`);
    if ((text.match(/\[[^\]]+\]/g) ?? []).length !== (value.match(/\[[^\]]+\]/g) ?? []).length) problems.push(`${file}: [placeholder] differs in "${text}"`);
  }
}
console.log(problems.join("\n") || `${files.length} languages, ${found.size} texts each: complete.`);
process.exitCode = problems.length ? 1 : 0;
