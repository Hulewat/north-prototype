// The agents as the v5 roster has them (Org chart v5, Seth's team's draft): what each one does, its skills, its draft owner and
// when it's built. Status and owners are still unconfirmed there; the hover says "draft" for the owner. Keyed by the roster's ids
export const ROSTER = {
"north": {
"n": "North",
"t": "AI Chief of Staff",
"d": "Every Fello person gets their own North. Each person builds how theirs looks: face, gender, color, accessories, top, bottom, headgear and shoes. It routes work to the right lead or handles it within that person’s permissions. Also runs shared services, and covers Product, Engineering and People until those leads exist. Pilot in Sprint 1, everyone in Sprint 4.",
"st": "Exists",
"ph": "S1",
"o": "Stephanie; Stephen and Ryan as sponsors",
"sk": [
"Routing",
"Scoreboard read",
"ARR forecast",
"Meeting prep",
"Meeting notes",
"Commitment tracking",
"Top priorities doc",
"Launch gates",
"Inbox triage",
"Calendar and booking",
"Daily brief",
"Follow-up drafts",
"Hiring coordination",
"New-hire setup",
"Policy answers"
]
},
"felix": {
"n": "Felix",
"t": "For prospects",
"d": "Fello’s own product, selling itself: in live deals, on SDR calls and in demo role-plays at events. Used by Riley’s, Calvin’s and Marco’s teams.",
"st": "Exists",
"ph": "S2",
"o": "Dustin for sales use; Tom on product",
"sk": [
"Outbound calls",
"Live deal follow-up",
"Demo role-play"
]
},
"fia": {
"n": "Fia",
"t": "For customers",
"d": "Customers’ go-to for help with Fello, inside Fello Academy. Draws on the product knowledge agent and hands cases to Calvin’s team.",
"st": "Exists",
"ph": "S2",
"o": "PD; Shanelle for Academy",
"sk": [
"How-to answers",
"Academy guidance",
"Case handoff"
]
},
"riley": {
"n": "Riley",
"t": "Head of Sales",
"d": "Owns deals, pipeline, prospect comms and forecasting.",
"st": "Exists",
"ph": "S2",
"o": "Dustin",
"sk": []
},
"outbound": {
"n": "Outbound sales agent",
"t": "Prospects and books meetings",
"d": "Prospects and books meetings. Builds on our first AI SDR.",
"st": "Exists",
"ph": "S2",
"o": "Caleb",
"sk": [
"List building",
"Sequences",
"Meeting booking"
]
},
"inbound": {
"n": "Inbound sales agent",
"t": "Qualifies inbound leads",
"d": "Replies to inbound demo requests fast and routes them to the right AE.",
"st": "Exists",
"ph": "S2",
"o": "Kerry",
"sk": [
"Speed-to-lead reply",
"Qualification",
"AE routing"
]
},
"research": {
"n": "Account research agent",
"t": "Signals on target accounts",
"d": "Signals and sizing on target accounts.",
"st": "Exists",
"ph": "S2",
"o": "Rick",
"sk": [
"Team sizing",
"Tech stack and signals",
"Predicted ARR"
]
},
"dealsupport": {
"n": "Deal support agent",
"t": "Call prep, CRM, quotes, pricing",
"d": "Preps calls, keeps the CRM current and does quotes and pricing. Absorbed the proposal agent.",
"st": "Proposed",
"ph": "S2",
"o": "Kerry; Rick on systems",
"sk": [
"Call prep",
"CRM updates",
"Quotes and pricing",
"Call scoring",
"Profit Partner report"
]
},
"expansion": {
"n": "Expansion agent",
"t": "Upsell and cross-sell",
"d": "Upsell and cross-sell, fed by the expansion-ready flag from Calvin’s value report agent.",
"st": "Proposed",
"ph": "Q1",
"o": "Kerry",
"sk": [
"Expansion intake",
"Upsell case",
"Expansion pipeline"
]
},
"calvin": {
"n": "Calvin",
"t": "Head of Customer Value",
"d": "Owns customer accounts, comms, tickets, product usage and renewals.",
"st": "Exists",
"ph": "S2",
"o": "PD",
"sk": []
},
"onboarding": {
"n": "Onboarding agent",
"t": "Setup and go-live",
"d": "Setup, go-live and the TTV clock in the first 90 days.",
"st": "Proposed",
"ph": "Q1",
"o": "PD",
"sk": [
"Setup checklist",
"Go-live",
"TTV clock"
]
},
"solutions": {
"n": "Solutions agent",
"t": "Guides customers on Fello",
"d": "Guides customers on configuring and using Fello.",
"st": "Exists",
"ph": "S2",
"o": "PD",
"sk": [
"Configuration guidance",
"Playbooks",
"Felix tuning"
]
},
"valuereport": {
"n": "Value report agent",
"t": "Measures value delivered",
"d": "Measures the value each customer gets and builds call briefs.",
"st": "Exists",
"ph": "S2",
"o": "PD",
"sk": [
"Revenue-influenced report",
"Business review",
"Expansion-ready flag",
"Voice of customer"
]
},
"support": {
"n": "Customer support agent",
"t": "Takes cases Fia hands over",
"d": "Takes the cases Fia can’t solve and escalates to the SE.",
"st": "Exists",
"ph": "S2",
"o": "PD",
"sk": [
"Ticket answers",
"Escalation",
"Billing help"
]
},
"renewal": {
"n": "Renewal & health agent",
"t": "Health, churn risk, renewals",
"d": "Account health, churn risk, save plays and renewals. Sits with Calvin because customer value owns gross retention.",
"st": "Proposed",
"ph": "S2",
"o": "PD; Rick on renewal systems",
"sk": [
"Account health",
"Churn risk flags",
"Save plays",
"Renewal flow"
]
},
"marco": {
"n": "Marco",
"t": "Head of Marketing",
"d": "Turns audience and brand into pipeline.",
"st": "Exists",
"ph": "S3",
"o": "Lisa; narrative and design calls stay with Stephen",
"sk": []
},
"ads": {
"n": "Ads agent",
"t": "Paid campaigns",
"d": "Runs paid campaigns.",
"st": "Exists",
"ph": "S3",
"o": "Lisa",
"sk": [
"Meta Ads",
"Google Ads",
"Creative testing",
"Budget shifts"
]
},
"email": {
"n": "Email agent",
"t": "Nurture and campaigns",
"d": "Nurture, campaign sends and the customer newsletter.",
"st": "Exists",
"ph": "S3",
"o": "Paul",
"sk": [
"Nurture",
"Campaign sends",
"Customer newsletter",
"Event invites"
]
},
"website": {
"n": "Website agent",
"t": "Site pages and updates",
"d": "Pages, landing pages, conversion tests and site QA.",
"st": "Exists",
"ph": "S3",
"o": "Paul; Lisa owns conversion",
"sk": [
"Page updates",
"Landing pages",
"Conversion tests",
"Site QA"
]
},
"social": {
"n": "Social agent",
"t": "Instagram, YouTube, Facebook, LinkedIn",
"d": "Social channels and video clips.",
"st": "Proposed",
"ph": "Q1",
"o": "Jamie",
"sk": [
"Instagram",
"YouTube",
"Facebook",
"LinkedIn",
"Video clips"
]
},
"seo": {
"n": "SEO & AI search agent",
"t": "Rankings in search and AI",
"d": "Rankings in search and in AI answers. Builds on the LLM SEO agent already live.",
"st": "Proposed",
"ph": "Q1",
"o": "Lisa",
"sk": [
"Search rankings",
"AI answer visibility",
"Content gaps"
]
},
"events": {
"n": "Events & webinars agent",
"t": "Promotes and runs events",
"d": "In-person events, webinars, 30DC and sponsorships.",
"st": "Proposed",
"ph": "Q1",
"o": "Toni",
"sk": [
"In-person events",
"Webinars",
"30DC",
"Sponsorships"
]
},
"partner": {
"n": "Partner agent",
"t": "Partnerships and affiliates",
"d": "Partner recruiting, kits, affiliate tracking and reporting.",
"st": "Proposed",
"ph": "Q1",
"o": "Gus",
"sk": [
"Partner recruiting",
"Partner kits",
"Affiliate tracking",
"Partner reporting"
]
},
"advocacy": {
"n": "Advocacy agent",
"t": "Reviews, references and proof",
"d": "Reviews, reference matching and customer quotes, handed to Dean’s proof library.",
"st": "Proposed",
"ph": "Q1",
"o": "Paul",
"sk": [
"Reviews and G2",
"Reference matching",
"Customer quotes",
"Proof handoff"
]
},
"penny": {
"n": "Penny",
"t": "Head of Finance · placeholder name",
"d": "Owns the close, reporting, forecast, collections and comp. Built with the Head of Finance, starting with the close and the bank certificate.",
"st": "Proposed",
"ph": "Q1",
"o": "Head of Finance (open hire); Stephen until then",
"sk": []
},
"close": {
"n": "Close agent",
"t": "Month-end close and reconciliations",
"d": "Month-end close and reconciliations. One of the first two finance agents.",
"st": "Proposed",
"ph": "Q1",
"o": "Controller; Head of Finance",
"sk": [
"Close checklist",
"Reconciliations",
"Variance notes",
"Vendor classification"
]
},
"reporting": {
"n": "Reporting agent",
"t": "Board, bank and investor reporting",
"d": "Board pack, bank certificate and investor updates. One of the first two finance agents.",
"st": "Proposed",
"ph": "Q1",
"o": "Head of Finance",
"sk": [
"Board pack",
"Bank certificate",
"Investor update",
"Investor data room"
]
},
"planning": {
"n": "Planning agent",
"t": "Forecast, budget and model",
"d": "ARR and cash forecast, budget against actuals and scenarios.",
"st": "Proposed",
"ph": "Q1",
"o": "Head of Finance",
"sk": [
"ARR and cash forecast",
"Budget vs actual",
"Scenario model",
"Unit economics"
]
},
"billing": {
"n": "Billing & collections agent",
"t": "Invoices, failed payments, AR",
"d": "Invoicing, dunning, AR and bad debt.",
"st": "Proposed",
"ph": "Q1",
"o": "Controller; PD on customer contact",
"sk": [
"Invoicing",
"Dunning",
"AR and bad debt",
"ARR cleanup"
]
},
"comp": {
"n": "Comp & spend agent",
"t": "Commissions, payouts and vendor spend",
"d": "Commission math, payout audits and vendor spend.",
"st": "Proposed",
"ph": "Q1",
"o": "Head of Finance; Rick on comp data",
"sk": [
"Commission calc",
"Payout audit",
"GTM comp multiple",
"Expense policy check",
"Software renewals"
]
},
"dean": {
"n": "Dean",
"t": "Company brain",
"d": "Owns Fello’s definitions, facts and content. No agent creates its own definitions. Leads own their data; Dean owns what it means.",
"st": "Exists",
"ph": "S1",
"o": "Rick on metrics; Paul on messaging; Stephen on doctrine",
"sk": [
"Metric definitions",
"ICP and segments",
"Proof library",
"Contradiction calls"
]
},
"pk": {
"n": "Product knowledge agent",
"t": "Product facts",
"d": "Every product fact, limit and price.",
"st": "Exists",
"ph": "S1",
"o": "Paul; Tom on product",
"sk": [
"Product facts",
"Limits and roadmap",
"Pricing and packaging",
"Release changes"
]
},
"messaging": {
"n": "Messaging agent",
"t": "Messaging rules",
"d": "How Fello talks about every feature, offering and price.",
"st": "Exists",
"ph": "S1",
"o": "Paul; Stephen on narrative",
"sk": [
"Messaging rules",
"Approved proof points",
"Brand voice",
"Naming rules"
]
},
"terry": {
"n": "Terry",
"t": "Real estate expert",
"d": "Real estate know-how any agent can call on.",
"st": "Exists",
"ph": "S1",
"o": "Ryan as the real-world check; Paul",
"sk": [
"Team leader view",
"Ops director view",
"Agent and ISA view",
"Industry watch"
]
},
"mad": {
"n": "MAD",
"t": "Mega Agent Database",
"d": "Keeps the audience list and caps how often each contact hears from Fello.",
"st": "Exists",
"ph": "S1",
"o": "Lisa; Rick on data",
"sk": [
"Audience list",
"Frequency caps",
"Opt-outs"
]
},
"enablement": {
"n": "Enablement agent",
"t": "Trains the humans",
"d": "New-hire ramp, role-play practice with Felix as the customer, certification and release training.",
"st": "Proposed",
"ph": "Q1",
"o": "Paul; sales managers",
"sk": [
"New-hire ramp",
"Role-play practice",
"Certification",
"Release training"
]
},
"rex": {
"n": "Rex",
"t": "Research",
"d": "Researches anything, for any team.",
"st": "Exists",
"ph": "S1",
"o": "Nikhil",
"sk": [
"Web research",
"Competitor tracking",
"Investor and market watch",
"Candidate search (Scout)"
]
},
"arthur": {
"n": "Arthur",
"t": "Writing",
"d": "Writes for every team and builds assets with the designer.",
"st": "Exists",
"ph": "S3",
"o": "Jamie; Paul for product content",
"sk": [
"Blogs and long-form",
"Case studies",
"Decks and enablement",
"Launch kits",
"Scripts"
]
},
"designer": {
"n": "Designer agent",
"t": "Design, with Arthur",
"d": "Builds every asset with Arthur: case study layouts, product videos, social assets and decks.",
"st": "Proposed",
"ph": "S3",
"o": "Stephen approves design; Lisa runs",
"sk": [
"Case study layouts",
"Product videos",
"Social assets",
"Deck design"
]
},
"vera": {
"n": "Vera",
"t": "Compliance and consistency",
"d": "Checks everything before it goes out and audits everything after, against Dean. Pre-send checks in Sprint 1, audits in Q1. Answers to Stephanie directly, not North: an auditor can’t answer to an agent it audits.",
"st": "Proposed",
"ph": "S1",
"o": "Stephanie; counsel reviews compliance; Nikhil builds",
"sk": [
"TCPA and DNC check",
"Consent check",
"Claims wording",
"Brand and trademark",
"Number reconciliation",
"Definition drift",
"Website and deck check",
"Agent answer check"
]
},
"analytics": {
"n": "Analytics agent",
"t": "Name to come",
"d": "Funnel, pipeline and metric queries for every team.",
"st": "Proposed",
"ph": "S3",
"o": "Rick",
"sk": [
"Funnel and pipeline",
"Data Master queries"
]
},
"revops": {
"n": "RevOps agent",
"t": "Systems and process",
"d": "Runs the revenue systems sales and customer value share.",
"st": "Proposed",
"ph": "Q1",
"o": "Rick",
"sk": [
"CRM admin",
"Lead routing",
"Territories and quotas",
"Tool stack"
]
},
"agentops": {
"n": "Agent ops agent",
"t": "Runs the agents",
"d": "Runs the agents themselves, so the team can see what each one did and trust it. Its pause switch lets each agent’s human owner stop it while the agent’s lead runs the fix, and it ships before anything customer-facing. Answers to Nikhil directly, not North.",
"st": "Proposed",
"ph": "S1",
"o": "Nikhil; Suman on security",
"sk": [
"Agent registry",
"Permissions",
"Test sets",
"Performance and cost",
"Audit trail",
"Pause and incidents"
]
},
"legal": {
"n": "Legal agent",
"t": "Contracts and terms",
"d": "First-pass review of contracts and terms. Counsel decides; the agent prepares.",
"st": "Proposed",
"ph": "Q1",
"o": "Stephen; outside counsel reviews",
"sk": [
"Contract review",
"Vendor paper",
"Terms and policies"
]
}
};
// our names → the roster's ids
const norm = (s) => s.toLowerCase().replace(/ and /g, " & ").replace(/ agent$/, "").trim();
const BY_NAME = Object.fromEntries(Object.entries(ROSTER).map(([k, v]) => [norm(v.n), k]));
export const rosterFor = (name) => ROSTER[BY_NAME[norm(name)]] || null;
