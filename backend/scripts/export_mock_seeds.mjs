#!/usr/bin/env node
/**
 * Export frontend mock payloads for backend seeding.
 * Run from repo root: node backend/scripts/export_mock_seeds.mjs
 */
import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath, pathToFileURL } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..", "..");
const mocks = join(root, "src", "mocks");

async function load() {
  const { events } = await import(pathToFileURL(join(mocks, "events.ts")).href);
  const { listings } = await import(pathToFileURL(join(mocks, "jobs.ts")).href);
  const { channels, threads } = await import(pathToFileURL(join(mocks, "forum.ts")).href);
  const { mentors } = await import(pathToFileURL(join(mocks, "mentors.ts")).href);
  const { startups } = await import(pathToFileURL(join(mocks, "fund.ts")).href);
  const { products } = await import(pathToFileURL(join(mocks, "marketplace.ts")).href);
  const { cofounderMatches } = await import(pathToFileURL(join(mocks, "cofounders.ts")).href);
  const { conversations } = await import(pathToFileURL(join(mocks, "messages.ts")).href);
  const { notifications } = await import(pathToFileURL(join(mocks, "notifications.ts")).href);

  const records = [];

  for (const e of events) {
    records.push(["events", e.id, { ...e }]);
  }
  for (const j of listings) {
    records.push(["talent", j.id, { ...j }]);
  }
  for (const c of channels) {
    records.push(["forum_channels", c.id, { ...c }]);
  }
  for (const t of threads) {
    records.push(["forum_threads", t.id, { ...t }]);
  }
  for (const m of mentors) {
    records.push(["mentors", `m-${m.userId}`, { id: `m-${m.userId}`, userId: m.userId, ...m }]);
  }
  for (const s of startups) {
    records.push(["fund_panels", s.id, { ...s }]);
  }
  for (const p of products) {
    records.push(["marketplace_products", p.id, { ...p }]);
  }
  for (const cm of cofounderMatches) {
    records.push(["cofounder_matches", cm.id ?? `cm-${cm.userId}`, { ...cm, id: cm.id ?? `cm-${cm.userId}` }]);
  }
  for (const c of conversations) {
    records.push(["conversations", c.id, { ...c }]);
  }
  for (const n of notifications) {
    records.push(["notifications", n.id, { ...n }]);
  }

  const out = join(__dirname, "..", "seeds", "sample_domains.json");
  writeFileSync(out, JSON.stringify(records, null, 2));
  console.log(`Wrote ${records.length} records to ${out}`);
}

load().catch((e) => {
  console.error(e);
  process.exit(1);
});
