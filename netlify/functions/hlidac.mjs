// Netlify naplánovaná funkce: běží každou minutu, stav drží v Netlify Blobs.
import { getStore } from "@netlify/blobs";
import { check, sendNtfy } from "../../lib/check.mjs";

export default async () => {
  const store = getStore("lec-hlidac");
  const prev = (await store.get("state", { type: "json" })) || {};
  const { state, alerts, info } = await check(prev);
  for (const a of alerts) await sendNtfy(process.env.NTFY_TOPIC, a);
  await store.setJSON("state", state);
  console.log(`${info} alerts=${alerts.length}`);
};

export const config = { schedule: "* * * * *" };
