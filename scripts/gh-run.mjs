// Spouštění v GitHub Actions: stav se drží v state.json v repozitáři.
import { readFile, writeFile } from "node:fs/promises";
import { check, sendNtfy } from "../lib/check.mjs";

const FILE = new URL("../state.json", import.meta.url);
let prev = {};
try {
  prev = JSON.parse(await readFile(FILE, "utf8"));
} catch {}

const { state, alerts, info } = await check(prev);
for (const a of alerts) await sendNtfy(process.env.NTFY_TOPIC, a);
await writeFile(FILE, JSON.stringify(state, null, 1) + "\n");
console.log(`${new Date().toISOString()} ${info} alerts=${alerts.length}`);
