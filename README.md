<a href="https://nikhil-portfolio-04.vercel.app/">
  <img src="./assets/hero.svg" width="100%" alt="Nikhil Chaudhary, full-stack engineer in Noida, India. I build systems where latency, uptime and money matter: multi-tenant SaaS, licensing and payments, live trading. 2.5+ years in production, 1K+ active users, 99.9% uptime SLA, deploy time down 70%. A candlestick chart shows a Lighthouse score climbing from 64 to 92." />
</a>

<img src="./assets/ticker.svg" width="100%" alt="Impact tape: Lighthouse 64 to 92, API latency down 40%, backend throughput up 30%, deploy time down 70%, production bugs down 25%, database performance up 35%, sprint success 75 to 95%, 99.9% uptime." />

<p align="center">
  <a href="https://nikhil-portfolio-04.vercel.app/"><img src="https://img.shields.io/badge/PORTFOLIO-OPEN_%E2%86%92-38BDF8?style=for-the-badge&labelColor=0B1324" alt="Portfolio" /></a>
  <a href="https://www.linkedin.com/in/nikhilroyal04"><img src="https://img.shields.io/badge/LINKEDIN-CONNECT-22C55E?style=for-the-badge&logo=linkedin&logoColor=22C55E&labelColor=0B1324" alt="LinkedIn" /></a>
  <a href="mailto:nikhil@startupzila.com"><img src="https://img.shields.io/badge/MAIL-NIKHIL@STARTUPZILA.COM-FBBF24?style=for-the-badge&labelColor=0B1324" alt="Email nikhil@startupzila.com" /></a>
</p>

<br />

<img src="./assets/sections/about.svg" width="100%" alt="01 About" />

I build the systems behind the screen: **multi-tenant SaaS**, **white-label licensing and payment platforms**, and now **live trading and algorithmic execution** at Tech Culture. I like problems where correctness, latency and uptime *are* the product, and I own them end to end, from the schema to `nginx.conf`.

<table>
  <tr>
    <td width="33%" valign="top">🟢 <b>NOW SHIPPING</b><br /><sub>Order execution, backtesting and real-time market data for live trading desks</sub></td>
    <td width="33%" valign="top">🔵 <b>OBSESSED WITH</b><br /><sub>Tenant isolation, idempotent jobs, p99 latency and one-step rollbacks</sub></td>
    <td width="33%" valign="top">🟡 <b>LEVELLING UP</b><br /><sub>Time-series at scale with QuestDB, Kubernetes, Terraform</sub></td>
  </tr>
</table>

<br />

<img src="./assets/sections/positions.svg" width="100%" alt="02 Positions: live products I built end to end" />

<p align="center">
  <a href="https://locationtrack.in"><img src="./assets/projects/avls.svg" width="49%" alt="$AVLS locationtrack.in: real-time GPS fleet tracking with trip and route management, geo-fencing, role-based admin and fleet analytics. Next.js, Node.js, Kafka, WebSockets, Redis, MongoDB, Docker." /></a>
  <img src="./assets/projects/lds.svg" width="49%" alt="$LDS Licensing Platform: white-label partner panels on custom domains with licences and trials, branded self-hosted builds, wallet and payments, KYC and remote app protection." />
</p>
<p align="center">
  <a href="https://startupzila.com"><img src="./assets/projects/stzl.svg" width="49%" alt="$STZL startupzila.com: multi-tenant SaaS for startup ops with AI workflow automation, WhatsApp, SMS and email campaigns, mentorship portals, CMS and tiered pricing." /></a>
  <a href="https://shadivenue.com"><img src="./assets/projects/shdv.svg" width="49%" alt="$SHDV shadivenue.com: multi-role venue booking for vendors, hotels and customers with guest management, real-time notifications and dynamic RBAC." /></a>
</p>

<br />

<img src="./assets/sections/architecture.svg" width="100%" alt="03 Architecture: the shape of a real-time system I build" />

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontFamily':'ui-monospace, monospace','fontSize':'14px','lineColor':'#62728C','primaryColor':'#0C1424','primaryTextColor':'#F1F5F9','primaryBorderColor':'#1C2840','edgeLabelBackground':'#0B1324'}}}%%
flowchart LR
  dev["📡 devices<br/>market feeds"] -->|ingest| api["⚙️ Node.js ingest<br/>validate · dedupe"]
  api -->|produce| k[["🧵 Kafka<br/>partitioned topics"]]
  k --> eng["🧠 stream workers<br/>geo-fence · signals"]
  eng -->|hot state| r[("⚡ Redis<br/>cache · pub/sub")]
  eng -->|history| db[("🗄️ MongoDB<br/>QuestDB")]
  r -->|fan-out| ws["🔌 WebSocket<br/>gateway"]
  ws --> ui["📊 Next.js dashboards<br/>per-tenant · RBAC"]
  classDef hot fill:#0C1424,stroke:#22C55E,stroke-width:2px,color:#F1F5F9
  classDef bus fill:#0C1424,stroke:#FBBF24,stroke-width:2px,color:#F1F5F9
  classDef edge fill:#0C1424,stroke:#38BDF8,stroke-width:2px,color:#F1F5F9
  class k bus
  class r,eng hot
  class dev,api,ws,ui,db edge
```

<br />

<img src="./assets/sections/career.svg" width="100%" alt="04 Career" />

<img src="./assets/timeline.svg" width="100%" alt="Career as git log. HEAD: Full Stack Developer at Tech Culture, Feb 2026 to now, live trading and algo systems. Merged side branch: locationtrack.in, shadivenue.com, startupzila.com and a licensing platform. Full Stack Developer at CMTAI, Nov 2024 to Jan 2026, multi-tenant SaaS for 1K+ users at 99.9%. MERN Stack Developer at Tangential Ed. Power, Jan to Oct 2024. B.Sc. Computer Science, Meerut College, 2020 to 2023." />

<br />

<img src="./assets/sections/market.svg" width="100%" alt="05 Market data: live from the GitHub API" />

<img src="./assets/generated/market.svg" width="100%" alt="Live GitHub activity: contributions in the last year, 4-week momentum, current streak, best week, repositories, stars, followers, a 52-week contributions chart and language allocation." />

<br />

<img src="./assets/sections/stack.svg" width="100%" alt="06 Sector heatmap: what runs in my production" />

<img src="./assets/stack.svg" width="100%" alt="Stack heatmap. Frontend: React, Next.js, TypeScript, Redux, Tailwind, JavaScript, HTML/CSS. Backend: Node.js, Express, Socket.io, REST APIs, webhooks, Firebase, RBAC and auth. Data and streams: MongoDB, Kafka, Redis, MySQL, QuestDB, caching, indexing. DevOps and cloud: Docker, AWS, Nginx, CI/CD, Linux, zero-downtime deploys, monitoring." />

<img src="./assets/footer.svg" width="100%" alt="$ exit. Connection to nikhil@prod closed. Thanks for scrolling." />

<p align="center"><sub>Every card on this page is hand-built SVG, rendered from <a href="./scripts"><code>/scripts</code></a> and refreshed by GitHub Actions. No templates.</sub></p>
