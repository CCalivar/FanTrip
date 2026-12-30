import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import html from "remark-html";
import type { Lang } from "./i18n";
export type Kind = "guides" | "blog";
export type Doc = { key: string; slug: string; title: string; description: string; date: string; updated: string; minutes: number; category: string; faq: { q: string; a: string }[]; sources: { name: string; url: string }[]; body: string };
const day = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v || "")).slice(0, 10);
// File name = shared key between languages; `slug` in frontmatter = public URL.
// Posts with `draft: true` or a future date are not published.
export function docs(kind: Kind, l: Lang): Doc[] {
  const dir = path.join(process.cwd(), "content", kind, l);
  if (!fs.existsSync(dir)) return [];
  const today = new Date().toISOString().slice(0, 10);
  return fs.readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => {
    const { data: d, content } = matter(fs.readFileSync(path.join(dir, f), "utf8"));
    const key = f.replace(/\.md$/, "");
    return { draft: !!d.draft, key, slug: d.slug || key, title: d.title, description: d.description, date: day(d.date), updated: day(d.updated || d.date), minutes: Math.max(2, Math.round(content.split(/\s+/).length / 220)), category: d.category || "", faq: d.faq || [], sources: d.sources || [], body: content };
  }).filter((d) => !d.draft && d.date <= today).sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title));
}
export const docBySlug = (k: Kind, l: Lang, slug: string) => docs(k, l).find((d) => d.slug === slug);
export const docByKey = (k: Kind, l: Lang, key: string) => docs(k, l).find((d) => d.key === key);
export const toHtml = async (md: string) => (await remark().use(remarkGfm).use(html).process(md)).toString();
