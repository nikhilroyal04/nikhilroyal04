<a href="https://nikhil-portfolio-04.vercel.app/">
  <img src="./assets/hero.svg" width="100%" alt="Terminal session: whoami returns Nikhil Chaudhary, full-stack engineer. Focus: multi-tenant SaaS, licensing and payments, live trading. 2.5+ years in production, 1K+ users, 99.9% SLA, Noida, India. Beside it, a candlestick chart of Lighthouse score rising from 64 to 92." />
</a>

<img src="./assets/ticker.svg" width="100%" alt="Impact tape: Lighthouse 64 to 92, API latency down 40%, backend throughput up 30%, deploy time down 70%, production bugs down 25%, database performance up 35%, sprint success 75 to 95%, 99.9% uptime." />

<p align="center">
  <a href="https://nikhil-portfolio-04.vercel.app/"><img src="https://img.shields.io/badge/portfolio-open_%E2%86%92-0A0E14?style=for-the-badge&labelColor=0F1520&color=38BDF8" alt="Portfolio" /></a>
  <a href="https://www.linkedin.com/in/nikhilroyal04"><img src="https://img.shields.io/badge/linkedin-connect-0A0E14?style=for-the-badge&logo=linkedin&logoColor=38BDF8&labelColor=0F1520&color=0A0E14" alt="LinkedIn" /></a>
  <a href="mailto:nikhil@startupzila.com"><img src="https://img.shields.io/badge/mail-nikhil@startupzila.com-0A0E14?style=for-the-badge&logo=minutemailer&logoColor=38BDF8&labelColor=0F1520&color=0A0E14" alt="Email" /></a>
</p>

### `~/about`

I build the systems behind the screen: **multi-tenant SaaS**, **white-label licensing and payment platforms**, and, these days, **live trading and algorithmic execution** at Tech Culture. I like problems where correctness, latency and uptime are the product, and I own them from schema to `nginx.conf`.

<table>
  <tr>
    <td width="33%" valign="top"><sub>▸ <b>NOW SHIPPING</b></sub><br />Order execution, backtesting and real-time market data for live trading desks</td>
    <td width="33%" valign="top"><sub>▸ <b>OBSESSED WITH</b></sub><br />Tenant isolation, idempotent jobs, p99 latency and one-step rollbacks</td>
    <td width="33%" valign="top"><sub>▸ <b>LEVELLING UP</b></sub><br />QuestDB and time-series at scale, Kubernetes, Terraform</td>
  </tr>
</table>

### `~/positions` <sub><sup>open positions = live products</sup></sub>

| Ticker | Product | What it does | Built with |
| :-- | :-- | :-- | :-- |
| **`$AVLS`** | [**locationtrack.in**](https://locationtrack.in) | Real-time GPS fleet tracking: trips and routes, geo-fencing, role-based admin, fleet analytics | Next.js · Node.js · Kafka · WebSockets · Redis · MongoDB · Docker |
| **`$LDS`** | **Licensing Distribution System** | White-label partner panels on custom domains: licences and trials, branded self-hosted builds, wallet and payments, partner hierarchy, KYC, remote app protection | Node.js · React · payments · multi-tenant |
| **`$STZL`** | [**startupzila.com**](https://startupzila.com) | Multi-tenant SaaS for startup ops: AI workflow automation, WhatsApp/SMS/email campaigns, mentorship portals, CMS, tiered pricing | Node.js · React · Docker · cloud, tenant isolation |
| **`$SHDV`** | [**shadivenue.com**](https://shadivenue.com) | Multi-role venue booking for vendors, hotels and customers: guest management, real-time notifications, dynamic RBAC | Next.js · Node.js · MongoDB |

### `~/architecture` <sub><sup>the shape of a real-time system I build</sup></sub>

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontFamily':'ui-monospace, monospace','fontSize':'13px','lineColor':'#5B6B82','primaryColor':'#0F1520','primaryTextColor':'#E2E8F0','primaryBorderColor':'#1E293B'}}}%%
flowchart LR
  dev["📡 devices / market feeds"] -->|ingest| api["Node.js ingest<br/>validate · dedupe"]
  api -->|produce| k[["Kafka<br/>partitioned topics"]]
  k --> eng["stream workers<br/>geo-fence · signals · trips"]
  eng -->|hot state| r[("Redis<br/>cache · pub/sub")]
  eng -->|history| db[("MongoDB / QuestDB")]
  r -->|fan-out| ws["WebSocket gateway"]
  ws --> ui["Next.js dashboards<br/>per-tenant, RBAC"]
  classDef hot fill:#0F1520,stroke:#22C55E,color:#E2E8F0
  classDef bus fill:#0F1520,stroke:#FBBF24,color:#E2E8F0
  classDef edge fill:#0F1520,stroke:#38BDF8,color:#E2E8F0
  class k bus
  class r,eng hot
  class dev,api,ws,ui,db edge
```

### `~/career`

<img src="./assets/timeline.svg" width="100%" alt="Career as git log. HEAD: Full Stack Developer at Tech Culture, Feb 2026 to now, live trading and algo systems. Merged side branch: locationtrack.in, shadivenue.com, startupzila.com and a licensing platform. Full Stack Developer at CMTAI, Nov 2024 to Jan 2026, multi-tenant SaaS for 1K+ users at 99.9%. MERN Stack Developer at Tangential Ed. Power, Jan to Oct 2024. B.Sc. Computer Science, Meerut College, 2020 to 2023." />

### `~/market` <sub><sup>live from the GitHub API, re-rendered by a workflow in this repo</sup></sub>

<img src="./assets/generated/market.svg" width="100%" alt="Live GitHub activity: contributions in the last year, 4-week momentum, current streak, best week, repositories, stars, followers, a 52-week contributions chart and language allocation." />

### `~/stack`

<p>
  <img src="https://skillicons.dev/icons?i=ts,js,react,nextjs,redux,tailwind,nodejs,express,mongodb,mysql,redis,kafka,docker,nginx,aws,githubactions,linux&perline=17" alt="TypeScript, JavaScript, React, Next.js, Redux, Tailwind, Node.js, Express, MongoDB, MySQL, Redis, Kafka, Docker, Nginx, AWS, GitHub Actions, Linux" />
</p>

```yaml
# stack.lock — what's actually running in production
frontend:  [React, Next.js, Redux, Tailwind]
backend:   [Node.js, Express, Socket.io, REST, webhooks]
data:      [MongoDB, MySQL, Redis, QuestDB, Kafka, Firebase]
ops:       [Docker, Nginx, AWS, CI/CD, zero-downtime deploys]
habits:    [RBAC everywhere, tenant-scoped queries, cache with invalidation, measure before optimising]
```

<br />

<p align="center">
  <sub><code>$ exit</code> &nbsp;·&nbsp; connection to nikhil@prod closed &nbsp;·&nbsp; every card above is hand-rendered SVG from <a href="./scripts"><code>/scripts</code></a>, no templates</sub>
</p>
