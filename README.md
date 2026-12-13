# PRJCT Events

Portfolio- en case-site van PRJCT Events (Presented By, PRJCT Pop-up en andere events).

Statische site: geen build-stap nodig. `index.html` is de hele app (React via cdnjs), met:

- `carousel.js`: de 3D-carrousel op de homepage (three.js via cdnjs)
- `components/` en `tokens.css`: het PRJCT Events design system
- `img/` en `assets/`: alle beelden, logo's en de NYE-clip

Pagina's werken met hash-links (`#werk`, `#pb-kingsnight`), dus er zijn geen server-rewrites nodig.

## Online zetten via Plesk (Git)

1. In Plesk: Websites & Domains, kies het domein, dan **Git**.
2. Kies **Remote repository** en plak de repo-URL van GitHub.
   - Privé-repo: Plesk toont een SSH-sleutel. Zet die in GitHub bij de repo onder Settings, Deploy keys (alleen lezen).
3. Branch: `main`. Deployment mode: **Automatic**. Deployment path: `httpdocs` (of de map van het (sub)domein).
4. Laat "Additional deployment actions" leeg; er hoeft niets gebouwd te worden.
5. Klik Pull updates. Daarna staat de site live.

Automatisch bijwerken bij elke push: kopieer in Plesk de webhook-URL (Git, Repository settings) en zet die in GitHub onder Settings, Webhooks.

## Lokaal bekijken

    python3 -m http.server 8000

Open daarna http://localhost:8000.
