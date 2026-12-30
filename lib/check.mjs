// Hlídač prodeje vstupenek na finále LEC Winter 2027 (14. 3. 2027, Berlín).
// Sdílená logika pro GitHub Actions i Netlify.

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36";

const NEWS_URL = "https://lolesports.com/en-GB/news";
const TICKETS_URL = "https://emeatickets.lolesports.com/";
const NEWS_KEYWORDS = /lec|ticket|playoff|final|winter|berlin/i;
const TICKET_KEYWORDS = /final|playoff/i;

async function get(url) {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA, "accept-language": "en-GB,en;q=0.9" },
      signal: AbortSignal.timeout(20000),
    });
    return { status: res.status, text: await res.text() };
  } catch (e) {
    return { status: 0, text: "", error: String(e) };
  }
}

/**
 * @param {{news?: string[], ticketsAlerted?: boolean, started?: boolean}} prev
 * @returns {Promise<{state: object, alerts: {title: string, message: string, click?: string, priority?: number}[], info: string}>}
 */
export async function check(prev = {}) {
  const alerts = [];
  const state = { ...prev };

  // 1) Nové články na lolesports.com
  const news = await get(NEWS_URL);
  let newsCount = 0;
  if (news.status === 200) {
    const slugs = [...new Set(news.text.match(/\/news\/[a-z0-9-]+/g) || [])].sort();
    newsCount = slugs.length;
    if (slugs.length > 0) {
      if (Array.isArray(prev.news) && prev.news.length > 0) {
        const old = new Set(prev.news);
        for (const slug of slugs) {
          if (!old.has(slug) && NEWS_KEYWORDS.test(slug)) {
            alerts.push({
              title: "LEC: nový článek",
              message: slug.replace("/news/", "").replaceAll("-", " "),
              click: "https://lolesports.com/en-GB" + slug,
              priority: 4,
            });
          }
        }
        // drž i staré slugy, ať se po vypadnutí ze seznamu znovu nehlásí
        state.news = [...new Set([...prev.news, ...slugs])].sort().slice(-1000);
      } else {
        state.news = slugs;
      }
    }
  }

  // 2) Stránka vstupenek (často blokovaná Cloudflare – pak se přeskočí)
  const tickets = await get(TICKETS_URL);
  if (tickets.status === 200 && TICKET_KEYWORDS.test(tickets.text) && !prev.ticketsAlerted) {
    state.ticketsAlerted = true;
    alerts.push({
      title: "VSTUPENKY NA FINÁLE LEC!",
      message: "Na stránce vstupenek se objevilo finále/playoff. Běž kupovat!",
      click: TICKETS_URL,
      priority: 5,
    });
  }

  if (!prev.started) {
    state.started = true;
    alerts.push({
      title: "LEC hlídač běží",
      message: "Upozornění fungují. Ozvu se, až se objeví zprávy o vstupenkách na finále.",
      priority: 3,
    });
  }

  return {
    state,
    alerts,
    info: `news=${news.status}/${newsCount} tickets=${tickets.status}`,
  };
}

export async function sendNtfy(topic, alert) {
  if (!topic) throw new Error("Chybí NTFY_TOPIC");
  const res = await fetch("https://ntfy.sh/", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      topic,
      title: alert.title,
      message: alert.message,
      click: alert.click,
      priority: alert.priority ?? 4,
      tags: ["trophy"],
    }),
  });
  if (!res.ok) throw new Error(`ntfy ${res.status}: ${await res.text()}`);
}
