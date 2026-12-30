# LEC hlídač

Hlídá zprávy o prodeji vstupenek na finále LEC Winter 2027 (14. 3. 2027, Riot Games Arena, Berlín)
a posílá upozornění na telefon přes aplikaci [ntfy](https://ntfy.sh).

Co kontroluje:
1. nové články o LEC / vstupenkách / playoff / finále na https://lolesports.com/en-GB/news
2. stránku https://emeatickets.lolesports.com/ (ta je často blokovaná Cloudflare, pak se přeskočí)

## Běh
- **GitHub Actions** – každých ~5 minut (`.github/workflows/hlidac.yml`), stav v `state.json`.
  Potřebuje secret `NTFY_TOPIC`. Vypnutí: proměnná repozitáře `GH_HLIDAC_OFF=true`.
- **Netlify** (volitelně, rychlejší) – naplánovaná funkce každou minutu (`netlify/functions/hlidac.mjs`),
  stav v Netlify Blobs. Potřebuje proměnnou prostředí `NTFY_TOPIC`.
  Až Netlify poběží, nastav na GitHubu `GH_HLIDAC_OFF=true`, ať nechodí upozornění dvakrát.

## Telefon
Nainstaluj aplikaci ntfy (iOS / Android), dej „Subscribe to topic“ a zadej název tématu (NTFY_TOPIC).
