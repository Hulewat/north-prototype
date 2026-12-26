// Files: decks and reports that come back to you. They live where they were made (the conversation, the work item) and
// open in the same panel as everything else: the file takes the panel, the box under it talks to whoever made it, and
// what you say is about the slide you're on. Every figure here comes from the prototype's data (deals.js and the
// lost-demo review); the deals are sample data and the slides say so.
import { GrowField } from "./grow.jsx";
import { LongText } from "./longtext.jsx";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { H } from "./heavy.js";
import { CoverArt, hasCoverArt } from "./covers.jsx";
import { GaugeGrid, gaugesIn, gaugeOf } from "./gauge.jsx";
import { PlayPage, ViewPage } from "./teams.jsx";
import { motion, AnimatePresence, useIsPresent } from "motion/react";
import { turn, whenCalm } from "./turn.js";
import { createPortal } from "react-dom";
import { DEALS, OCT, sumK, GOAL, THREATS, STAGES } from "./deals.js";
import { ROOMS, AccountView, DealStrip, Face } from "./account.jsx";
import { onIntent } from "./voice-intents.js";
import { getWho } from "./seat.js";
import { useSayPage } from "./needs-voice.js";
import { Av, Peek, DotSphere, LetterLight, useTick } from "./goals.jsx";
import { C, toMotion, curl } from "./lib.js";
import { SPEC } from "./motion-spec.js";
import { LATE, LATE_FILE, GAP, useLate, ownerOf, nameFor } from "./latedeck.js";
import { DECISIONS, DONE, useDone, snooze, snoozeLine, nameOf, PFace } from "./mchat.jsx"; // a person's own face, you included (Beyonce has no photo: her initial on navy)

const OCT_K = sumK(OCT);
const NOTE = "Sample deals, not from HubSpot.";

// the deck Riley makes for Thursday's leadership review: four slides from the late-stage deals
export const DECK = {
  k: "deck", t: H("Late-stage deals · Thursday review", "Late-stage new-logo deals for the Thursday leadership review, with what could stop each one closing in October"), kind: "Deck", by: "riley",
  slides: [
    { k: "title", t: H("Late-stage new-logo deals", "Late-stage new-logo deals that can still close before October ends"), sub: H("New Business · Thursday leadership review", "New Business · Thursday leadership review, with Heather, Dustin, Rick and the four sales leads") },
    { k: "gap", t: `$${GOAL}K gets New ARR back on pace`, sub: `${OCT.length} deals can still close in October, worth $${OCT_K}K together.` },
    { k: "deals", t: `${OCT.length} deals can close in October`, sub: "By close date" },
    { k: "risk", t: H("What could stop them", "What could stop them: legal, security, budget sign-off and a competitor in two of them"), sub: H("And who’s on it", "And who’s on each one, with the date it has to clear by to still close in October") },
  ],
};
// Orin's lost-demo review, as the report it is
export const REVIEW = {
  k: "review", t: "Lost-demo review", kind: "Report", by: "orin", when: "Oct 24",
  body: [
    ["h", "What we found"],
    ["p", <><b>14 of the last 20</b> lost demos were booked by outbound after Oct 14.</>],
    ["p", <><b>11</b> of them had no follow-up within two days.</>],
    ["h", "What it means"],
    ["p", "The demos aren’t lost in the call. They go quiet after it, before anyone writes back."],
    ["h", "What to do"],
    ["p", "Send each of the 11 a follow-up from you. Orin has drafted one for each."],
  ],
};

// the rest of the files, one home each (the team they're about). Reports quote Company Health's own October figures.
const kv = (rows) => ["kv", rows];
export const FILES = [
  LATE_FILE, // the deck Orin brings back to the chat (latedeck.js): in the lists once it's made
  { k: "review", dept: "Sales", ...REVIEW, st: "Done" },
  // the deal itself, as a room four people work in (account.jsx): opens beside its conversation
  { k: "acct-coast", dept: "Sales", t: "Coastline Brokers", kind: "Account", by: "sam", st: "Sample deal", room: "coast" },
  // every other sample deal gets a room too (opened beside a conversation about it); they aren't files, so lists skip them
  ...["harbor", "summit", "meridian", "bayview", "redwood", "oakline", "keystone"].map((id) => ({ k: `acct-${id}`, dept: "Sales", t: (ROOMS[id] || {}).deal?.n || id, kind: "Account", by: "sam", st: "Sample deal", room: id, hidden: true })),
  { k: "secpack", chat: "t-coast", dept: "Sales", t: "Security packet · Coastline Brokers", kind: "Doc", by: "fia", when: "Today", st: "Waiting on Dustin’s review", deal: "coast",
    flow: [["fia", "Drafted from our standard answers", "done"], ["dustin", "Security review", "now"], ["sam", "Send to Priya with a note", "next"]],
    body: [["h", "Why it exists"], ["p", "Coastline’s legal team won’t approve the contract without our security documentation. If it doesn’t reach them, the contract restarts and the deal misses Oct 30."],
      ["h", "What’s in it"], ["sec", [["Data", "How we store and handle customer data", "Standard answer"], ["Access", "Who can access what, and how access is reviewed", "Standard answer"], ["Incidents", "How we find, fix and report security issues", "Standard answer"], ["Their questionnaire", "Our answers to the questions their legal team sent", "Needs Dustin"]]],
      ["h", "Before it goes"], ["p", "Dustin signs off, then Sam sends it to Priya Shah (COO) with a note so it goes to their legal team from her."]] },
  { k: "coastplan", chat: "t-coast", dept: "Onboarding", t: "Onboarding plan · Coastline Brokers", kind: "Doc", by: "jordan", when: "Today", st: "Draft", deal: "coast",
    flow: [["jordan", "Written", "done"], ["sam", "Share with Priya alongside the packet", "next"]],
    body: [["h", "Week one, once they sign"], ["sec", [["Day 1", "Kickoff with Priya Shah (COO) and their team leads", "Jordan"], ["Day 2", "Connect HubSpot so Felix sees their listings", "Jordan"], ["Day 3", "Felix setup call, the same one Brightwater had", "Customer Value"], ["Day 5", "First check-in", "Jordan"]]],
      ["h", "Why it’s ready now"], ["p", "So Priya can see what the first week looks like before she signs. It answers the question buyers ask right before legal does."]] },
  { k: "webdeck", chat: "t-web", dept: "Marketing", t: "Q1 webinar for brokerages", nm: "The Q1 webinar deck", kind: "Deck", by: "paul", when: "Today", st: "Draft",
    slides: [
      { k: "w1", layout: "cover", over: "Fello · Q1 webinar", t: "How brokerages use Felix on their listings", sub: "Draft · for review" },
      { k: "w2", layout: "statement", t: "The hook", sub: "Brokerages keep asking how other teams use Felix on listings. This is the answer, from teams who do it." },
      { k: "w3", layout: "list", t: "Who it’s for", items: ["Brokerages with more than 50 agents", "38 in HubSpot, 9 of them already customers"], note: "Sample figures, from Riley." },
      { k: "w4", layout: "statement", t: "Customer story", sub: "A brokerage that put Felix on every listing. Speaker to be confirmed by Customer Value." },
      { k: "w5", layout: "statement", t: "Customer story: Brightwater Realty", sub: "Closed Oct 22, onboarding now. Invited." },
      { k: "w6", layout: "list", t: "Next steps", items: ["Book a demo with your team", "Questions go to Customer Value"] },
    ] },
  // the New client kit routine's deck: your demo deck, tailored to the brokerage that booked. A private draft until you share it
  { k: "crescent", dept: "Sales", t: "Demo · Crescent Realty Group", kind: "Deck", by: "orin", when: "Today", st: "Private draft",
    slides: [
      { k: "c1", layout: "cover", over: "Fello · for Crescent Realty Group", t: "Felix on every one of your 44 agents’ listings", sub: "Demo · Thursday" },
      { k: "c2", layout: "statement", t: "What it costs, up front", sub: "You’ve looked at pricing twice this week. Here it is for a team your size, before anything else." },
      { k: "c3", layout: "statement", t: "A team like yours: Brightwater Realty", sub: "41 agents, signed Oct 22, onboarding now with Jordan." },
      { k: "c4", layout: "list", t: "Next steps", items: ["A second call with whoever signs", "A two-week trial on ten listings"] },
    ] },
  // Beyonce's Monday sync doc: Orin drafts it from Company Health and the week's agent work (every figure is the prototype's own)
  { k: "syncdoc", chat: "t-sync", dept: "RevOps", t: "Monday sync doc", kind: "Report", by: "orin", when: "Today", st: "Every Monday",
    body: [["h", "The number"], kv([["Ending ARR", "$35.75M", "October to date, $250K short of the $36.00M target"], ["Felix ARR", "$12.99M", "36.3% of ARR"], ["Left to build", "$4.28M", "about $2.14M a month to December’s $40.03M plan"]]),
      ["h", "What moved"], ["p", "New ARR +$1.63M and expansion +$530K, against $560K lost to churn and downgrades: +$1.60M net new so far in October."],
      ["h", "What’s stuck"], ["li", ["Outbound is at 23% of pace. Riley wants Sam back on it.", "New-logo work waits on the HubSpot sync, Dustin’s.", "Getting to 10 Felix handoffs runs 5.9 days over the 15-day ceiling."]],
      ["h", "Calls this week"], ["li", ["Sign off the Q4 hiring plan (Heather, by Friday)", "Brightline’s 30 seats before their Nov 14 renewal (Jordan)"]]] },
  // Heather's Q4 hiring plan, waiting on Beyonce's sign-off (sample)
  { k: "hireplan", chat: "t-hire", dept: "Sales", t: "Q4 hiring plan", kind: "Doc", by: "heather", when: "Yesterday", st: "Waiting on your sign-off",
    body: [["h", "The ask"], ["p", "Four hires for Q4, plus the two engineers Dustin already has budget for. Sample plan."],
      ["h", "Who"], ["sec", [["3 AEs", "New Business, to hold demo volume once Sam moves back to Outbound", "Sales"], ["1 CSM", "SMB, for the 29 renewals in Jordan’s book", "Customer Value"], ["2 engineers", "The HubSpot sync that new-logo work is waiting on", "Product & Eng"]]],
      ["h", "Why now"], ["p", "Finance wants the plan before the board pack. Offers out in November start in January."]] },
  // what Beyonce keeps on her board: the decks and docs she's presenting or signing off, each where it stands (sample)
  { k: "boarddeck", dept: "RevOps", t: "Board deck · Dec 3", kind: "Deck", by: "paul", when: "Today", st: "6 of 9 slides drafted",
    slides: [
      { k: "b1", layout: "cover", over: "Fello · Board meeting", t: "Q4 board meeting", sub: "December 3 · Draft" },
      { k: "b2", layout: "statement", t: "Q4 · where we land", sub: "$35.75M of $40.03M, and the three levers that close it" },
      { k: "b3", layout: "list", t: "The three levers", items: ["Outbound back to pace: +$680K by Dec 31", "Expansion: 45 deals booked against 40", "Time to value: 20.9 days down to 15"] },
      { k: "b4", layout: "statement", t: "Portal", sub: "9 brokerages live, 25 by Dec 31 (sample)" },
      { k: "b5", layout: "list", t: "Hiring", items: ["Heather’s plan: six roles asked for", "Waiting on your sign-off by Friday"] },
      { k: "b6", layout: "statement", t: "Retention", sub: "GRR 97.7% and NRR 99.9% in October" },
      { k: "b7", layout: "statement", t: "The forecast", sub: "Paul is drafting this one" },
      { k: "b8", layout: "statement", t: "Q4 retention numbers", sub: "Waiting on the December 2 close" },
      { k: "b9", layout: "statement", t: "Asks of the board", sub: "Not drafted yet" },
    ] },
  // the one deck every seller runs. Heather keeps it; Tuesday's v14 changed pricing for big teams and the proof slide (sample)
  { k: "salesdeck", dept: "Sales", t: H("Fello demo deck", "Fello demo deck for brokerages over 100 agents, with the Portal and October pricing"), kind: "Deck", by: "heather", when: "Tuesday", st: "v14 · the team’s deck",
    slides: [
      { k: "sd1", layout: "cover", over: "Fello · Demo", t: "Felix on every one of your listings", sub: "v14 · Updated Tuesday" },
      { k: "sd2", layout: "statement", t: "The problem", sub: "Every new listing costs an agent an evening: the page, the emails, the follow-ups. Teams that move faster win the listing." },
      { k: "sd3", layout: "list", t: "What Felix does", items: ["Builds the listing page from the MLS entry", "Writes the emails and the follow-ups", "Hands each lead to the agent who owns it"] },
      { k: "sd4", layout: "list", t: "Pricing", items: ["Per agent, billed annually", "Teams over 40 agents: an annual term, 20% off with Heather’s OK"], rev: true },
      { k: "sd5", layout: "statement", t: "Proof: Brightwater Realty", sub: "41 agents. Signed Oct 22, every listing on Portal by their first week.", rev: true },
      { k: "sd6", layout: "list", t: "Next steps", items: ["A second call with whoever signs", "A two-week trial on ten listings"] },
    ] },
  { k: "saastr", dept: "Marketing", t: "Your SaaStr talk", kind: "Deck", by: "lisa", when: "Yesterday", st: "Draft",
    slides: [
      { k: "s1", layout: "cover", over: "Fello · SaaStr", t: "Agents that do the work, not the dashboard", sub: "November 19 · Draft" },
      { k: "s2", layout: "statement", t: "The problem", sub: "Leaders read six dashboards to find one decision." },
      { k: "s3", layout: "list", t: "What changed for us", items: ["Brightwater went live on Portal; Felix builds every listing page", "Agents hand the work to whoever owns it"], note: "Sample figures." },
      { k: "s4", layout: "statement", t: "What we’d tell you", sub: "Start with the decision, not the chart." },
    ] },
  { k: "workshop", dept: "Marketing", t: "Brokerage leaders workshop", nm: "The plan for the brokerage leaders workshop", kind: "Doc", by: "lisa", when: "Today", st: "Agenda",
    body: [["h", "November 24 · Agenda"], ["sec", [["9:00", "Welcome, and why we built Portal", "Beyonce"], ["9:30", "Brightwater Realty: every listing built on Portal", "Brightwater, with Lisa’s video"], ["10:15", "Working session: your first 30 days on Portal", "Customer Value"], ["11:00", "What’s next for Portal", "Dustin"]]],
      ["h", "Who’s coming"], ["p", "Leaders from 14 brokerages, 9 of them customers. Sample list."]] },
  { k: "pipeline", dept: "Sales", t: "Q4 pipeline", kind: "Report", by: "riley", when: "Today", st: "4 charts",
    body: [["p", "Where Q4 pipeline stands against pace, from Company Health."],
      kv([["Booked ARR – Outbound", "$130.2K", "23% of pace"], ["New logos", "55", "75% of pace"], ["Win rate from held demo", "19.9%", "85% of target"], ["Expansion ARR", "$734.0K", "72% of pace"]]),
      ["h", "What stands out"], ["p", "Outbound is the gap. Everything else is within reach of pace."]] },
  { k: "retplan", dept: "Customer Value", t: "Q4 retention plan", kind: "Doc", by: "jordan", when: "Today", st: "Draft",
    body: [["h", "The goal"], ["p", "Hold GRR above 97% through December, with Brightline’s renewal the biggest single risk. Sample plan."],
      ["h", "The plays"], ["li", ["Brightline’s 30 seats: an annual term before the Nov 14 renewal (20% off needs your OK)", "The 4 accounts nobody owned: Jordan’s team has them", "Every renewal call starts with Felix usage"]]] },
  { k: "brightvid", dept: "Marketing", t: "Brightwater Realty · customer story", kind: "Video", by: "lisa", when: "Today", st: "Rough cut, 2:14",
    body: [["h", "Rough cut · 2:14"], ["p", "Brightwater’s team lead on going live with Portal: Felix builds every listing page as they ask. It plays at the workshop, then on the launch page. Sample."],
      ["h", "What Lisa needs"], ["li", ["Your OK on the 0:40 quote about pricing", "A yes to show it at the Nov 24 workshop"]]] },
  { k: "inbound", dept: "Marketing", t: "Inbound, October so far", kind: "Report", by: "marco", when: "Today", st: "Done",
    body: [["p", "Where Inbound stands this month, from Company Health."], kv([["Booked ARR – Inbound", "$1.31M", "128% of pace ($1.03M)"], ["Demos booked", "342", "96% of pace (356)"], ["Demo held rate", "50.7%", "target 60%"], ["Pipeline created", "$5.97M", "114% of pace ($5.22M)"]]),
      ["h", "What stands out"], ["p", "Booked ARR and pipeline are ahead of pace. Held rate is the one under target: demos get booked, then too many don’t happen."]] },
  { k: "ttv", dept: "Onboarding", t: "Time to value, October so far", kind: "Report", by: "calvin", when: "Today", st: "Done",
    body: [["p", "Where Value Delivery stands this month, from Company Health."], kv([["Felix activations", "82", "102% of pace (80.2)"], ["TTV: 10 handoffs", "20.9d", "5.9d over the 15.0d ceiling"], ["Time post-activation", "179.8d", "target 75.0d"], ["TTV: first contract", "—", "no data connection yet"]]),
      ["h", "What stands out"], ["p", "Activations are on pace. Getting to ten handoffs takes too long: almost six days over the ceiling."]] },
  { k: "retention", dept: "Customer Value", t: "Retention, October so far", kind: "Report", by: "calvin", when: "Today", st: "Done",
    body: [["p", "Where Customer Value stands this month, from Company Health."], kv([["GRR", "97.7%", "101% of pace (97.07%)"], ["Healthy ARR", "63%", "2.1× the 30% target"], ["At-risk ARR", "$1.98M", "under the $5.50M ceiling"], ["Downgrade + churn", "$773K", "$227K under pace ($1.00M)"]])] },
  { k: "felixhealth", dept: "Product & Eng", t: "Felix health, October so far", kind: "Report", by: "dustin", when: "Today", st: "Done",
    body: [["p", "Where Product & Eng stands this month, from Company Health."], kv([["Felix handoffs per 1K", "9.61", "101% of pace (9.55)"], ["Daily active users", "1,577", "target 1,700"], ["Active accounts", "28.5%", "target 30%"], ["Fello health", "68", "target 73"], ["Felix health", "70", "target 78"]])] },
  // what each team keeps for everyone: the rules and playbooks other teams work from
  { k: "defs", dept: "RevOps", t: "What we count, and how", nm: "“What we count, and how”", kind: "Doc", by: "riley", when: "Monday", st: "The company’s definitions",
    body: [["p", "One meaning for every number North shows. When two places disagree, this decides."],
      ["sec", [["Demo scheduled", "A first demo booked with a Medium+ team, counted in the month it was booked", "Marketing"], ["Demo held", "That demo happened, counted in the month it happened", "Marketing"],
        ["Pipeline", "The opportunity value created when a held demo becomes a deal", "Sales"], ["Marketing revenue", "Closed revenue from deals whose first touch was inbound", "Marketing"],
        ["Time to value", "Days from kickoff to a customer’s tenth Felix handoff", "Onboarding"], ["GRR", "Revenue kept from customers a year ago, ignoring growth", "Customer Value"]]],
      ["h", "Open"], ["li", ["October demos scheduled: the scorecard counts 151, the channel table 154. Needs one rule for demos rebooked in the same month.", "Spend: no channel has it entered, so cost per demo can’t be worked out yet."]]] },
  { k: "onbplay", dept: "Onboarding", t: "Onboarding playbook", kind: "Doc", by: "jordan", when: "Last week", st: "How every customer gets started",
    body: [["p", "The five steps every new customer goes through, what done looks like, and how long each usually takes."],
      ["sec", [["Kicked off", "Kickoff call held, owner and goals agreed", "2 days"], ["HubSpot connected", "Their CRM syncing into Fello", "3 days"], ["Felix set up", "Felix live on their listings and lead routing", "4 days"],
        ["First listings on Portal", "Portal live on their site with their listings", "5 days"], ["Getting to 10 handoffs", "Felix has handed ten leads to their agents", "12 days"]]],
      ["p", "Getting to ten handoffs is where customers stall: it’s most of the 20.9 days."]] },
  { k: "qbrkit", dept: "Customer Value", t: "QBR template", kind: "Deck", by: "jordan", when: "Last month", st: "Used for every QBR",
    slides: [{ k: "q1", layout: "cover", over: "Fello · Quarterly review", t: "Your quarter with Fello", sub: "What Felix did for your agents" },
      { k: "q2", layout: "list", t: "What Felix did", items: ["Leads handed to your agents, and how many booked", "Listings live on Portal", "Agents using Felix every week"] },
      { k: "q3", layout: "list", t: "What’s next", items: ["Seats for next year", "Portal on every listing", "Next quarter’s goal, in one number"] }] },
  { k: "hubspot", dept: "RevOps", t: "What’s waiting on the HubSpot sync", nm: "The list of what’s waiting on the HubSpot sync", kind: "Doc", by: "orin", when: "Today", st: "Open",
    body: [["p", "Work that can’t move until the HubSpot sync lands."], ["li", ["Orin: why new logos are behind pace", "Onboarding plans that need Coastline’s listings connected"]]] },
];
// ---- transcripts: a meeting's full record. Never read from the top; you land on the minute a recap line came from.
// Kept apart from FILES so they don't fill the Files page. Sample: what was said in Monday sync on Oct 26, written to agree
// with its recap, decisions and tasks (every task's quote is here, at its minute)
export const TX = {
  "tx-sync-9": { k: "tx-sync-9", t: "Monday sync · Monday, Oct 26", kind: "Transcript", by: "North", st: "45 min",
    parts: [["The plan", 0], ["Hiring", 9], ["Customer Value", 15], ["Onboarding", 21], ["Outbound", 26], ["Renewals", 36], ["Next week", 40]],
    lines: [
      [0, "Paul", "Let’s start with the number. October closed at $35.75M, 89% of the $40.03M plan."],
      [1, "Paul", "At October’s rate we land $1.09M short."],
      [3, "You", "And Riley’s three levers?"],
      [3, "Paul", "They close it with $50K to spare. That’s the whole margin."],
      [5, "Caleb", "Most of that depends on Outbound coming back."],
      [6, "You", "Riley, run the year with all three levers before next Monday."],
      [7, "Paul", "Then we hold the $40.03M plan through December, and watch the margin every week."],
      [8, "You", "Agreed. We hold it."],
      [9, "Heather", "The hiring plan. I asked for six Q4 hires: three AEs, a CSM and two engineers for the HubSpot sync."],
      [10, "Paul", "I can fund four now. The other two would start in January."],
      [11, "Heather", "Then it’s four now and two in January. It just needs your sign-off."],
      [12, "You", "I’ll sign it off this week."],
      [13, "Heather", "Paul needs the number by Friday to close the plan."],
      [14, "Paul", "Friday works."],
      [16, "Jordan", "Brightline cut 12 seats ahead of their Nov 14 renewal. I’ve spoken to them, and their offer comes to you before Friday."],
      [17, "Paul", "What else is at risk?"],
      [18, "Paul", "Riley, can we get the at-risk list in the channel today?"],
      [19, "Jordan", "That helps. I’d rather call the right accounts first than all of them."],
      [21, "Jordan", "Onboarding. I want the next cohort on a 5-day plan."],
      [22, "Caleb", "Five days isn’t enough for the HubSpot setup. I’d say 10."],
      [23, "You", "We can’t run two plans."],
      [24, "Caleb", "Jordan and I will land on one plan before the next cohort."],
      [26, "Caleb", "Outbound. We’re at 23% of pace since Sam moved to inbound."],
      [27, "Heather", "Inbound needs him. That’s why he moved."],
      [28, "Caleb", "I want him back. Booked demos are where the gap is."],
      [29, "You", "What happens to inbound if he goes back?"],
      [30, "Heather", "It slows. We’d be trading one gap for another."],
      [31, "Caleb", "Somebody should rank Sam’s old list so it’s ready when he’s back."],
      [33, "Paul", "Let’s not decide Sam today. Ranking the list doesn’t commit us either way."],
      [35, "Caleb", "Fine. But if Outbound is still under pace next week, we decide then."],
      [37, "Jordan", "One more. Four SMB renewals have gone quiet."],
      [38, "Jordan", "Those four haven’t heard from us since September."],
      [39, "Heather", "Calvin drafted QBR invites for them last week."],
      [40, "Paul", "Anything for next week’s doc?"],
      [41, "You", "Lead next week’s doc with the gap, and say if there’s no margin."],
      [42, "Heather", "And the hiring number, once it’s signed."],
      [44, "Paul", "That’s it. Thanks, everyone."]] },
  "tx-sync-2": { k: "tx-sync-2", t: "Monday sync · Monday, Oct 19", kind: "Transcript", by: "North", st: "", parts: [["Outbound", 0], ["Hiring", 14], ["Wrap-up", 22]],
    lines: [[0, "Caleb", "Outbound’s started to slip since Sam moved to inbound."], [2, "Paul", "How far?"], [3, "Caleb", "It’s early. A couple of weeks of fewer booked demos."], [5, "You", "I don’t want to find out at the end of the month."], [8, "You", "Riley, a read on Outbound every Monday."], [9, "Caleb", "That works. Then we’re not guessing."], [14, "Heather", "Hiring. I’m still pulling the Q4 plan together."], [16, "Paul", "I need the number before I can close the plan."], [19, "Heather", "I’ll have the plan to you by Friday."], [20, "You", "Good. Walk me through it before you send it."], [22, "Paul", "That’s it for today."]] },
  "tx-hire-3": { k: "tx-hire-3", t: "Hiring sync · Tuesday, Oct 20", kind: "Transcript", by: "North", st: "", parts: [["The ask", 0], ["Budget", 10], ["The third AE", 18]],
    lines: [[0, "Heather", "I’m asking for six Q4 hires: three AEs, a CSM and two engineers for the HubSpot sync."], [3, "You", "Walk me through why six."], [4, "Heather", "The AEs cover inbound since the Portal launch. The CSM and the engineers are for the HubSpot sync."], [9, "Heather", "I’ll have the plan to you by Friday."], [10, "Paul", "Budget. Four I can see; six I can’t yet."], [12, "Paul", "Anything we offer in November starts in January anyway."], [13, "You", "Then offers made in November start in January."], [14, "Paul", "I can fund four now; let me check the rest."], [18, "Heather", "The third AE is the one I’m least sure of."], [19, "Paul", "It depends on Outbound. If it recovers, we need the third."], [21, "You", "Riley, does demo volume support a third AE?"], [23, "You", "Until we know, the third AE waits."], [26, "Heather", "Fair. I’ll write it that way."]] },
  "tx-board-15": { k: "tx-board-15", t: "Board prep · Thursday, Oct 15", kind: "Transcript", by: "North", st: "", parts: [["The number", 0], ["The levers", 18], ["Hiring", 34], ["The deck", 40]],
    lines: [[0, "Paul", "For the board, I don’t want a new number."], [2, "Paul", "We hold the plan at $40.03M and show what closes the gap."], [4, "You", "Agreed. We hold it at $40.03M."], [8, "Heather", "Will they ask why we’re not lowering it?"], [10, "Paul", "They will. That’s what the levers are for."], [18, "Paul", "The levers go on one slide each."], [24, "You", "Keep it to what we can defend."], [34, "Heather", "Hiring goes in as one slide."], [36, "Paul", "One slide: the ask and what it costs."], [40, "You", "Who builds the deck?"], [41, "You", "Orin, a first draft the day before prep."], [55, "Paul", "That’s the shape of it."]] },
  "tx-pipe-5": { k: "tx-pipe-5", t: "Pipeline review · Thursday, Oct 22", kind: "Transcript", by: "North", st: "", parts: [["Webinars", 0], ["Outbound", 12], ["Booked demos", 20], ["Wrap-up", 30]],
    lines: [[0, "Lisa", "Webinar sign-ups are booking, but they’re not showing up."], [3, "Caleb", "How many aren’t?"], [4, "Lisa", "Enough that it’s a pattern."], [6, "Lisa", "From now on, reminders go out an hour before each session."], [9, "Lisa", "Marco can make the reminder visuals."], [12, "Caleb", "Outbound. We lost 14 of the last 20 demos."], [13, "Sam", "And 11 of those got no follow-up. That’s on me."], [14, "Caleb", "Then a lost demo gets a follow-up within two days. Every time."], [15, "Sam", "I’ll send the 11 follow-ups by Friday."], [20, "Caleb", "Booked demos that don’t happen are the bigger problem."], [22, "Caleb", "Why are booked demos not showing? Get me the real reason."], [30, "Lisa", "Last thing: the Q4 campaign recap."], [34, "Lisa", "I’ll share the recap tomorrow."]] },
  "tx-fcst-6": { k: "tx-fcst-6", t: "Forecast call · Friday, Oct 23", kind: "Transcript", by: "North", st: "", parts: [["October", 0], ["The year", 8], ["The board", 24]],
    lines: [[0, "Paul", "We’re at $35.75M ARR. That’s 89% of the $40.03M plan."], [3, "Caleb", "Outbound is most of the miss."], [8, "Paul", "At October’s rate the year lands $1.09M short."], [10, "You", "And with the levers?"], [11, "Paul", "Riley, size each lever by month."], [14, "Paul", "On Riley’s numbers, the three levers close it with $50K to spare."], [16, "You", "Then we plan the year on the levers, not on October’s rate."], [18, "Caleb", "That’s a thin margin."], [19, "Paul", "It is. We watch it."], [24, "You", "Does the board hear this before Monday?"], [26, "Paul", "I’ll send the board where October stands on Monday."]] },
  "tx-outb-4": { k: "tx-outb-4", t: "Outbound check-in · Wednesday, Oct 21", kind: "Transcript", by: "North", st: "", parts: [["Where it stands", 0], ["Sam’s old demos", 12], ["Next steps", 22]],
    lines: [[0, "Caleb", "Outbound’s kept slipping since you moved to inbound."], [2, "Sam", "Inbound needed the help."], [5, "Caleb", "I get it. But nobody’s working your old demos."], [9, "Caleb", "Riley, where are booked demos by Monday?"], [12, "Caleb", "I want a ranked list of your old demos, so the team can pick them up."], [14, "Sam", "Rank them by how warm they were."], [16, "Caleb", "Then my team works your old demos first."], [22, "Sam", "Tell me if a deal needs me on a call."], [24, "Caleb", "Will do."]] },
  "tx-mkt-10": { k: "tx-mkt-10", t: "Marketing weekly · Tuesday, Oct 27", kind: "Transcript", by: "North", st: "", parts: [["Portal", 0], ["Webinars", 8], ["Invites", 16]],
    lines: [[0, "Lisa", "The Portal launch has inbound at 128% of pace."], [2, "Caleb", "Is that holding past launch week?"], [4, "Lisa", "So far, yes."], [8, "Lisa", "Webinar sign-ups are strong, but a third don’t show."], [10, "Caleb", "That’s a lot of empty seats."], [12, "Lisa", "Can we see who signed up and didn’t show last month?"], [14, "Lisa", "And the reminder visuals go out before Thursday’s webinar."], [16, "Caleb", "The invite copy could do more of the work."], [18, "Lisa", "I’ll redo the invite copy tomorrow."], [22, "Caleb", "Send it over when it’s done."]] },
  "tx-mkt-3": { k: "tx-mkt-3", t: "Marketing weekly · Tuesday, Oct 20", kind: "Transcript", by: "North", st: "", parts: [["Portal launch", 0], ["Paid spend", 8]],
    lines: [[0, "Lisa", "Portal went live last week."], [2, "Caleb", "How’s inbound looking?"], [3, "Lisa", "Early, but strong."], [8, "Caleb", "Do we push paid behind it?"], [10, "Lisa", "Not yet. Paid spend stays flat for two weeks, so we see what Portal does on its own."], [12, "Caleb", "Makes sense."], [14, "Lisa", "Marco, a read on Portal inbound next Monday?"], [18, "Caleb", "Let’s look at it together then."]] },
  "tx-renew-4": { k: "tx-renew-4", t: "Renewals · Wednesday, Oct 21", kind: "Transcript", by: "North", st: "", parts: [["Brightline", 0], ["Quiet renewals", 9], ["Discounts", 13], ["Who to call", 19]],
    lines: [[0, "Jordan", "Brightline cut 12 seats ahead of their Nov 14 renewal."], [2, "You", "Do we know why?"], [3, "Jordan", "Not yet."], [5, "Jordan", "I’ll call Brightline this week."], [9, "Jordan", "Four SMB renewals have gone quiet."], [10, "You", "Who can get them a QBR?"], [11, "You", "Calvin can draft those from Jordan."], [12, "You", "And every renewal due by Dec 31 gets touched this month."], [13, "Jordan", "If Brightline asks for a discount, how far can I go?"], [15, "You", "Anything over 15% comes to me."], [17, "You", "Bring me the offer before their renewal."], [18, "You", "I’ll make the call on it before Saturday."], [19, "Jordan", "And the rest of the at-risk book?"], [20, "Jordan", "Who do we call first? Riley, rank them."]] },
  "tx-onb-5": { k: "tx-onb-5", t: "Onboarding standup · Thursday, Oct 22", kind: "Transcript", by: "North", st: "", parts: [["The plan", 0], ["Next cohort", 9]],
    lines: [[0, "Jordan", "My 5-day plan gets accounts to value about 4 days faster."], [2, "Caleb", "For the bigger brokerages, 5 days isn’t enough. I want 10."], [4, "Jordan", "We’re not going to settle this here."], [5, "Caleb", "Then it goes to Monday sync."], [7, "Jordan", "Calvin, put both plans side by side for Monday."], [9, "Caleb", "Either way, the next cohort needs accounts."], [11, "Caleb", "I’ll pick the next cohort by Thursday."]] },
  "tx-1p-4": { k: "tx-1p-4", t: "1:1 with Paul · Wednesday, Oct 21", kind: "Transcript", by: "North", st: "", parts: [["The plan", 0], ["Hiring", 10]],
    lines: [[0, "Paul", "I’m comfortable holding the plan."], [2, "You", "But?"], [3, "Paul", "The margin’s thin. I want it watched every week."], [5, "You", "Then we review margin to plan every week."], [10, "You", "Where are you on the hiring number?"], [11, "Paul", "It waits on Heather’s plan."], [12, "Paul", "Once it’s signed, I’ll have the number for you."]] },
  "tx-1h-6": { k: "tx-1h-6", t: "1:1 with Heather · Friday, Oct 23", kind: "Transcript", by: "North", st: "", parts: [["The plan", 0], ["Timing", 14]],
    lines: [[0, "Heather", "Before I send the hiring plan, I wanted to walk you through it."], [2, "Heather", "Four roles now, two in January."], [6, "You", "Which four first?"], [7, "Heather", "The AEs and the CSM. The engineers start in January."], [14, "Heather", "I need a yes by Friday so offers go out before Thanksgiving."], [16, "You", "Send it to me for sign-off."], [22, "Heather", "I’ll send it to you Monday."]] },
};
export const FILE_OF = (k) => (k === "deck" ? DECK : TX[k] || FILES.find((x) => x.k === k));
// where a quote sits in its transcript: the line itself, and the lines either side of it
export const momentOf = (tx, min, text) => { const L = TX[tx] && TX[tx].lines; if (!L) return null;
  const i = L.findIndex(([m, , t]) => m === min && (!text || t === text)); if (i < 0) return null;
  // the lines either side stay inside the same part of the meeting: a moment never borrows a line from the next topic
  const P = TX[tx].parts.map((p) => p[1]), part = (j) => P.filter((m) => L[j][0] >= m).length;
  const a = i > 0 && part(i - 1) === part(i) ? i - 1 : i, b = i < L.length - 1 && part(i + 1) === part(i) ? i + 1 : i;
  return { i, lines: L.slice(a, b + 1), at: i - a }; };

// the transcript, read from where you landed: its parts down the left (each where it starts), search over the top of them.
// The line you came for is marked with a fill that fades; a speaker's name shows only when the speaker changes
// it reads inside whatever holds it: the file viewer, or the meeting it came from (scrolling with that, its back button above)
const scrollerOf = (el) => { for (let e = el && el.parentElement; e; e = e.parentElement) { const o = getComputedStyle(e).overflowY; if (o === "auto" || o === "scroll") return e; } return document.scrollingElement; };
export function TranscriptView({ doc, min, wait = 520 }) {
  const [q, setQ] = useState(""), [hit, setHit] = useState(0), box = useRef(null);
  const ql = curl(q.trim().toLowerCase()), hits = ql.length > 1 ? doc.lines.map((l, i) => (l[2].toLowerCase().includes(ql) || l[1].toLowerCase() === ql ? i : -1)).filter((i) => i >= 0) : [];
  const partOf = (i) => { let p = 0; doc.parts.forEach(([, m], j) => { if (doc.lines[i][0] >= m) p = j; }); return p; };
  const [part, setPart] = useState(() => (min != null ? Math.max(0, doc.lines.findIndex((l) => l[0] >= min)) : 0));
  const go = (i, smooth = true) => { const el = box.current && box.current.querySelector(`[data-l="${i}"]`); if (!el) return;
    el.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" }); el.classList.remove("is-flash"); void el.offsetWidth; el.classList.add("is-flash"); };
  // landing on a minute: wait for the file to finish opening, then bring that line to the middle
  useEffect(() => { if (min == null) return; const i = doc.lines.findIndex((l) => l[0] >= min); const t = setTimeout(() => go(Math.max(0, i), false), wait); return () => clearTimeout(t); }, [doc.k, min]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setHit(0); if (hits.length) go(hits[0]); }, [ql]); // eslint-disable-line react-hooks/exhaustive-deps
  // the part you're reading is the one marked on the left
  useEffect(() => { const root = box.current && scrollerOf(box.current); if (!root) return;
    // the line at the middle of the view (where a jump lands it); scrolled to the end, the last part
    const f = () => { const r = root.getBoundingClientRect(), mid = r.top + r.height / 2, ls = box.current.querySelectorAll("[data-l]"); let cur = 0;
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 2) cur = ls.length - 1; else ls.forEach((el) => { if (el.getBoundingClientRect().top <= mid) cur = +el.dataset.l; }); setPart(partOf(cur)); };
    root.addEventListener("scroll", f, { passive: true }); f(); return () => root.removeEventListener("scroll", f); }, [doc.k]); // eslint-disable-line react-hooks/exhaustive-deps
  const key = (e) => { if (e.key === "Enter" && hits.length) { e.preventDefault(); const n = (hit + (e.shiftKey ? hits.length - 1 : 1)) % hits.length; setHit(n); go(hits[n]); } };
  const mark = (t) => { if (!ql || ql.length < 2) return t; const out = [], lt = t.toLowerCase(); let a = 0, b;
    while ((b = lt.indexOf(ql, a)) >= 0) { out.push(t.slice(a, b), <mark key={b}>{t.slice(b, b + ql.length)}</mark>); a = b + ql.length; } out.push(t.slice(a)); return out; };
  return (
    <div className="tx" ref={box}>
      <aside className="tx-rail">
        <div className="tx-find" style={{ "--i": 0 }}><input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={key} placeholder="Search the transcript" aria-label="Search the transcript" />
          {ql.length > 1 && <span>{hits.length ? `${hit + 1} of ${hits.length}` : "None"}</span>}</div>
        <ol>{doc.parts.map(([t, m], j) => { const n = hits.filter((i) => partOf(i) === j).length;
          return <li key={t} style={{ "--i": j + 1 }}><button type="button" className={j === part ? "is-on" : ""} onClick={() => { setPart(j); go(Math.max(0, doc.lines.findIndex((l) => l[0] >= m))); }}>
            <span>{t}</span><em>{ql.length > 1 ? (n ? n : "") : `${m} min`}</em></button></li>; })}</ol>
      </aside>
      <ol className="tx-lines">{doc.lines.map(([m, who, t], i) => { const near = min == null ? i : Math.abs(i - Math.max(0, doc.lines.findIndex((l) => l[0] >= min))), head = doc.parts.findIndex(([, pm]) => pm <= m && (i === 0 || doc.lines[i - 1][0] < pm));
        return <React.Fragment key={i}>{head >= 0 && <li className="tx-part" aria-hidden="true" style={{ "--i": near }}>{doc.parts[head][0]}</li>}
          <li data-l={i} style={{ "--i": near }} className={`tx-l${hits.includes(i) ? " is-hit" : ""}`}><span className="tx-m">{m} min</span>
            <span className="tx-t">{(i === 0 || doc.lines[i - 1][1] !== who || head >= 0) && <b>{who}</b>}{mark(t)}</span></li></React.Fragment>; })}</ol>
    </div>);
}

const usd = (k) => `$${k}K`;
// any other deck's slide: a cover, a statement or a short list, in the same 960 × 540 frame and the same two type sizes
// a deal's slide is its ask. The name at its head is whoever has it; where nobody does it asks, and the name you say takes the question's
// place, there and in the deck, without the rest of the line moving down
const FILL = SPEC.deck[1], fillT = toMotion(FILL.name[1]);
function Owner({ who }) { const ref = useRef(null), [w, setW] = useState(null), n = who ? nameFor(who) : "Who";
  useLayoutEffect(() => { const el = ref.current && ref.current.querySelector(`[data-n="${n}"]`); if (el) setW(el.offsetWidth); }, [n]);
  return <span ref={ref} className="sd-own" style={{ width: w == null ? undefined : w, transitionDuration: `${fillT.duration}s`, transitionTimingFunction: `cubic-bezier(${fillT.ease.join(",")})` }}>
    <AnimatePresence initial={false}><motion.span key={n} data-n={n} className={who ? "" : "is-ask"} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={fillT}>{n}</motion.span></AnimatePresence></span>; }
const Who = ({ who, size }) => <span className="sd-face" style={{ width: size, height: size }}><AnimatePresence initial={false}>{who && <motion.span key={who} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={fillT}><PFace id={who === "you" ? "seth" : who /* her seat's own face (photos.js) */} size={size} /></motion.span>}</AnimatePresence></span>;
function AskSlide({ x }) { useLate(); const who = ownerOf(x);
  return <div className="sd sd-ask"><header><p>{x.n}</p><Who who={who} size={96} /></header>
    <h3><span><Owner who={who} /> {x.l[0]}</span><span>{x.l[1]}<motion.i initial={false} animate={{ opacity: who ? 0 : 1 }} transition={fillT}>?</motion.i></span></h3>
    <dl>{[[x.arr, `a year, ${x.agents} agents`], x.at, x.way].map(([a, b], i) => <div key={i}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>; }
function AsksSlide({ s }) { useLate();
  return <div className="sd sd-asks"><header><h3>{s.t}</h3><p>{s.sub}</p></header>
    <ul>{s.rows.map((x) => { const who = ownerOf(x); return <li key={x.id}><Who who={who} size={32} /><b className={who ? "" : "is-ask"}>{who ? nameFor(who) : "Nobody yet"}</b><span>{x.l.join(" ")}</span><em>{x.arr}</em></li>; })}</ul></div>; }
// the deck, handed back in the chat: the slide itself, so you see the gap your answer fills, over the file it's in
export function DeckCard({ phone }) { const L = useLate(), f = LATE_FILE, el = useRef(null);
  return <button ref={el} type="button" className="fcard is-pic" onClick={() => showFile(LATE, el.current, { at: L.who ? 0 : GAP, page: !!phone })}>
    <span className="fcard-s"><span className="fcard-pic" aria-hidden="true" inert=""><Fit><Slide s={f.slides[GAP]} fk={LATE} /></Fit></span>
      <span className="fcard-t"><b>{f.t}</b><small>Deck · {f.slides.length} slides</small></span></span>
    <span className="fcard-f"><AnimatePresence mode="popLayout" initial={false}><motion.span key={f.st} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fillT}>{f.st}</motion.span></AnimatePresence></span></button>; }
function GenSlide({ s, fk, live, onGo, slides }) {
  if (s.layout === "ask") return <AskSlide x={s.x} />;
  if (s.layout === "asks") return <AsksSlide s={s} />;
  // a cover slide is the file's front page: the same art its board cover shows, under the title
  const art = s.layout === "cover" && hasCoverArt(fk);
  return (
    <div className={`sd sd-g is-${s.layout}${art ? " has-art" : ""}`}>
      {art && <CoverArt k={fk} className="sd-art" live={live} onGo={onGo} slides={slides} />}
      {s.layout === "cover" ? <div className={`sd-cover${art ? " is-art" : ""}`}><small>{s.over}</small><h3>{s.t}</h3><p>{s.sub}</p></div>
        : <><header><h3>{s.t}</h3></header>
          {s.layout === "statement" && <p className="sd-st">{s.sub}</p>}
          {s.layout === "list" && <ul className="sd-li">{s.items.map((x, i) => <li key={i}>{x}</li>)}</ul>}
          {s.note && <small className="sd-foot">{s.note}</small>}</>}
      {s.rev && <span className="sd-rev">Updated</span>}
    </div>
  );
}
// live: the slide you're on (not a thumbnail): its charts answer the pointer, and a chart of the deck's own slides goes to them
function Slide({ s, rev, fk, live, onGo, slides }) {
  const [hd, setHd] = useState(null);
  if (s.layout) return <GenSlide s={s} fk={fk} live={live} onGo={onGo} slides={slides} />;
  const deals = s.k === "deals" ? OCT.slice().sort((a, b) => (a.close < b.close ? -1 : 1)) : null;
  return (
    <div className={`sd sd-${s.k}`}>
      {s.k === "title" ? <div className="sd-cover"><small>Fello · New Business</small><h3>{s.t}</h3><p>{s.sub}</p></div> : <>
        <header><h3>{s.t}</h3>{s.sub && !(rev && rev.noSub) && <p>{s.sub}</p>}</header>
        {s.k === "gap" && <div className="sd-gap">
          <div className="sd-big"><b>{usd(GOAL)}</b><span>behind pace</span></div>
          {/* each deal is its share of the bar; hover one and the line under it says which, what it's worth and when it closes */}
          <div className={`sd-bar${live && hd != null ? " is-hv" : ""}`} onPointerLeave={() => setHd(null)}>{OCT.map((d, i) => <i key={d.id} style={{ flex: d.arr }} className={hd === i ? "is-on" : ""}
            onPointerEnter={live ? () => setHd(i) : undefined} onClick={live ? (e) => { e.stopPropagation(); dispatchEvent(new CustomEvent("north:compose", { detail: { text: `About ${d.n} (${usd(d.arr)}, closes ${d.close}): `, mode: "float" } })); } : undefined} />)}</div>
          <p className="sd-legend">{live && hd != null ? <><b>{OCT[hd].n}</b> · {usd(OCT[hd].arr)} · closes {OCT[hd].close} · {STAGES[OCT[hd].stage]}</> : <><b>{usd(OCT_K)}</b> across {OCT.length} October deals</>}</p></div>}
        {deals && <table className="sd-t"><thead><tr><th>Deal</th><th>Stage</th><th>Close</th><th>ARR</th></tr></thead>
          <tbody>{deals.map((d) => <tr key={d.id} className={live ? "is-live" : ""} onClick={live ? (e) => { e.stopPropagation(); dispatchEvent(new CustomEvent("north:compose", { detail: { text: `About ${d.n} (${usd(d.arr)}, ${STAGES[d.stage]}, closes ${d.close}): `, mode: "float" } })); } : undefined}><td>{d.n}</td><td>{STAGES[d.stage]}</td><td>{d.close}</td><td>{usd(d.arr)}</td></tr>)}</tbody></table>}
        {s.k === "risk" && <ul className="sd-risk">{OCT.filter((d) => d.threats.length).map((d) => { const th = THREATS[d.threats[0].k];
          return <li key={d.id}><b>{d.n}</b><span>{th.t}</span><em>{th.say}</em></li>; })}</ul>}
      </>}
      {s.k !== "title" && <small className="sd-foot">{NOTE}</small>}
      {rev && rev.tag && <span className="sd-rev">Updated</span>}
    </div>
  );
}
// a slide drawn at its real size and scaled to whatever box it's in, so a thumbnail is the slide, not a sketch of it
function Fit({ children, className }) {
  const box = useRef(null), [k, setK] = useState(0.5);
  useLayoutEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setK(el.clientWidth / 960)); ro.observe(el); setK(el.clientWidth / 960); return () => ro.disconnect(); }, []);
  return <div ref={box} className={`sd-fit ${className || ""}`} style={{ height: 540 * k }}><div className="sd-scale" style={{ transform: `scale(${k})` }}>{children}</div></div>;
}

// a file's picture, for lists of files: a deck shows its first slide; a doc, report or account shows its first page, laid
// out at real size (640px wide) and scaled into the box, so every thumbnail is the file itself, not an icon for it
function Page({ children }) {
  const box = useRef(null), [k, setK] = useState(0.3);
  // a 640×360 page (16:9, the same shape as a slide, so every tile in a grid is the same height)
  useLayoutEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setK(el.clientWidth / 640)); ro.observe(el); setK(el.clientWidth / 640); return () => ro.disconnect(); }, []);
  return <div ref={box} className="fp-page" style={{ height: 360 * k }} aria-hidden="true" inert=""><div className="fp-scale" style={{ transform: `scale(${k})` }}>{children}</div></div>;
}
export function Preview({ k, bare }) {
  const doc = FILE_OF(k);
  if (!doc) return <div className="fp-page" />;
  if (doc.slides) return <div aria-hidden="true" inert=""><Fit><Slide s={doc.slides[0]} fk={k} /></Fit></div>;
  return <Page><div className="fp-doc">{!bare && <><p className="fp-k">{doc.kind}</p><h2>{doc.t}</h2></>}
    {doc.room ? <AccountView room={ROOMS[doc.room]} renderFile={() => null} /> : <DocView doc={doc} />}</div></Page>;
}
export function DeckView({ deck, at, setAt, rev = {} }) {
  useEffect(() => { const k = (e) => { const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName)) return;
    if (e.key === "ArrowRight") { e.preventDefault(); setAt((i) => Math.min(deck.slides.length - 1, i + 1)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); setAt((i) => Math.max(0, i - 1)); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k); });
  const s = deck.slides[at];
  return (
    <div className="dv">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={at + (rev[s.k] ? "r" : "")} className="dv-stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ duration: 0.2 }}>
          <Fit className="dv-main"><Slide s={s} rev={rev[s.k]} fk={deck.k} live onGo={setAt} slides={deck.slides} /></Fit>
        </motion.div>
      </AnimatePresence>
      <div className="dv-strip" role="tablist" aria-label="Slides">
        {deck.slides.map((x, i) => (
          <button key={x.k} type="button" role="tab" aria-selected={i === at} className={`dv-th${i === at ? " is-on" : ""}`} onClick={() => setAt(i)}>
            <Fit><Slide s={x} rev={rev[x.k]} fk={deck.k} /></Fit><span>{i + 1}</span></button>))}
      </div>
    </div>
  );
}
// ---- a deck on the phone: the slides as one stream you scroll (Google Slides' and PowerPoint's phone view), each full width on
// North's tray, numbered under its corner. What isn't drafted yet sits back (the slide says why), so the stream reads like the deck
// it will be. No presenter stage and no strip of thumbnails too small to read
const UNDRAFTED = /not drafted|drafting this|waiting on/i;
export function DeckStream({ deck, at0 = 0, cm, setCm, by }) {
  const [pres, setPres] = useState(null), [, bump] = useState(0), [openPin, setOpenPin] = useState(null), [draft, setDraft] = useState(""), inp = useRef(null), ol = useRef(null);
  // opened at a slide (a team page's "Slide 4 · Pricing"): the stream starts there, before it's seen, so nothing scrolls in view
  useLayoutEffect(() => { const li = at0 > 0 && ol.current && ol.current.children[at0]; if (!li) return;
    let sc = li.parentElement; while (sc && sc !== document.body && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
    if (sc && sc !== document.body) sc.scrollTop += li.getBoundingClientRect().top - sc.getBoundingClientRect().top - 16; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const h = (e) => { if (e.detail.k === deck.k) setPres(e.detail.at || 0); }; addEventListener("north:present", h); return () => removeEventListener("north:present", h); }, [deck.k]);
  const pins = (PINS[deck.k] || []).filter((p) => p.fy != null), picking = cm && cm.pick, here = cm && !cm.pick && cm.slide != null ? cm : null;
  // commenting: tap the spot on the slide; what you write lands there as a pin and goes to whoever made the deck
  const tapSlide = (i, e) => { if (!picking) { setPres(i); return; } const r = e.currentTarget.getBoundingClientRect();
    setCm({ slide: i, fx: (e.clientX - r.left) / r.width, fy: (e.clientY - r.top) / r.height }); setDraft(""); setTimeout(() => inp.current && inp.current.focus(), 40); };
  const send = (e) => { e.preventDefault(); const t = draft.trim(); if (!t || !here) return;
    PINS[deck.k] = [...(PINS[deck.k] || []), { slide: here.slide, x: here.fx, fy: here.fy, t, by: getWho() }]; bump((v) => v + 1); setCm(null);
    dispatchEvent(new CustomEvent("north:talk-send", { detail: { people: [deck.by], text: `On slide ${here.slide + 1} of ${deck.t}: ${t}` } })); };
  return <>
    <ol ref={ol} className={`mdv${picking ? " is-pick" : ""}`}>{deck.slides.map((x, i) => { const mine = pins.filter((p) => p.slide === i);
      return <li key={x.k} className={`mdv-s${UNDRAFTED.test(x.sub || "") ? " is-pending" : ""}`}>
        <div className="mdv-w">
          <motion.button type="button" layoutId={`pres-${deck.k}-${x.k}`} className="mdv-f" aria-label={picking ? `Comment on slide ${i + 1}` : `Present from slide ${i + 1}`} onClick={(e) => tapSlide(i, e)}
            style={{ visibility: pres === i ? "hidden" : "visible" }} transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}><Fit><Slide s={x} fk={deck.k} /></Fit></motion.button>
          {mine.map((p, j) => <button key={j} type="button" className={`mdv-pin${openPin === `${i}-${j}` ? " is-on" : ""}`} style={{ left: `${p.x * 100}%`, top: `${p.fy * 100}%` }} aria-label="Comment" onClick={() => setOpenPin(openPin === `${i}-${j}` ? null : `${i}-${j}`)}><Av k={p.by} size={22} /></button>)}
          {here && here.slide === i && <i className="mdv-pin is-new" style={{ left: `${here.fx * 100}%`, top: `${here.fy * 100}%` }} />}
        </div>
        <span className="mdv-n">{i + 1}{mine.length ? ` · ${mine.length} comment${mine.length > 1 ? "s" : ""}` : ""}</span>
        <AnimatePresence initial={false}>{mine.map((p, j) => openPin === `${i}-${j}` && <motion.p key={j} className="mdv-c" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>{p.t}</motion.p>)}
          {here && here.slide === i && <motion.form key="d" className="mdv-draft" onSubmit={send} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
            <Av k={getWho()} size={24} /><GrowField ref={inp} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Comment for ${by}…`} aria-label="Comment" data-kb="" enterKeyHint="send" />
            {draft.trim() ? <button type="submit">Send</button> : <button type="button" className="is-quiet" onClick={() => setCm(null)}>Cancel</button>}</motion.form>}</AnimatePresence>
      </li>; })}</ol>
    {createPortal(<AnimatePresence>{pres != null && <Present key="pres" deck={deck} at={pres} setAt={setPres} onClose={() => setPres(null)} />}</AnimatePresence>, document.body)}
  </>;
}
// presenting, on the phone: the slide grows out of the one you tapped onto a dark stage, as large as the screen allows (turn the
// phone and it fills it). Swipe for the next or the last; the count sits under it; × folds it back into its place in the stream
function Present({ deck, at, setAt, onClose }) {
  const n = deck.slides.length, x = deck.slides[at], [dir, setDir] = useState(0), [z, setZ] = useState({ s: 1, x: 0, y: 0 }), pts = useRef(new Map()), g = useRef(null), lastTap = useRef(0);
  const go = (d) => { const i = at + d; if (i < 0 || i >= n) return; setDir(d); setZ({ s: 1, x: 0, y: 0 }); setAt(i); };
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); });
  useEffect(() => { const el = document.querySelectorAll(".mdv-s")[at]; el && el.scrollIntoView({ block: "center" }); }, [at]);
  const clampZ = (q) => { const s1 = Math.max(1, Math.min(4, q.s)), lim = (s1 - 1) * 180; return { s: s1, x: s1 === 1 ? 0 : Math.max(-lim, Math.min(lim, q.x)), y: s1 === 1 ? 0 : Math.max(-lim * 0.6, Math.min(lim * 0.6, q.y)) }; };
  const down = (e) => { pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); const P = [...pts.current.values()];
    if (P.length === 2) g.current = { d: Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y), z0: z, m: { x: (P[0].x + P[1].x) / 2, y: (P[0].y + P[1].y) / 2 } };
    else if (P.length === 1) { const now = e.timeStamp; if (now - lastTap.current < 280) { setZ(z.s > 1 ? { s: 1, x: 0, y: 0 } : { s: 2.5, x: 0, y: 0 }); lastTap.current = 0; } else lastTap.current = now; g.current = z.s > 1 ? { pan: { x: e.clientX, y: e.clientY }, z0: z } : null; } };
  const move = (e) => { if (!pts.current.has(e.pointerId)) return; pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); const P = [...pts.current.values()], G = g.current; if (!G) return;
    if (P.length === 2 && G.d) { const d = Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y), m = { x: (P[0].x + P[1].x) / 2, y: (P[0].y + P[1].y) / 2 };
      setZ(clampZ({ s: G.z0.s * (d / G.d), x: G.z0.x + (m.x - G.m.x), y: G.z0.y + (m.y - G.m.y) })); }
    else if (P.length === 1 && G.pan) setZ(clampZ({ s: G.z0.s, x: G.z0.x + (e.clientX - G.pan.x), y: G.z0.y + (e.clientY - G.pan.y) })); };
  const up = (e) => { pts.current.delete(e.pointerId); if (pts.current.size < 2 && g.current && g.current.d) g.current = null; if (!pts.current.size) setZ((q) => (q.s < 1.08 ? { s: 1, x: 0, y: 0 } : q)); };
  const zoomed = z.s > 1.02;
  return (
    <motion.div className="mpres" role="dialog" aria-label={`${deck.t}, presenting`} initial={{ backgroundColor: "rgba(9,18,28,0)" }} animate={{ backgroundColor: "rgba(9,18,28,1)" }} exit={{ backgroundColor: "rgba(9,18,28,0)", transition: { duration: 0.3, delay: 0.1 } }} transition={{ duration: 0.3 }}>
      <motion.div className="mpres-stage" drag={zoomed ? false : "x"} dragDirectionLock dragSnapToOrigin dragElastic={0.2} dragConstraints={{ left: 0, right: 0 }} style={{ touchAction: "none" }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onDragEnd={(_, i) => { if (zoomed || pts.current.size) return; if (i.offset.x < -60 || i.velocity.x < -400) go(1); else if (i.offset.x > 60 || i.velocity.x > 400) go(-1); }}>
        <motion.div key={x.k} layoutId={`pres-${deck.k}-${x.k}`} className="mpres-s" initial={dir ? { opacity: 0, x: dir * 40 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}>
          <motion.div className="mpres-z" animate={{ scale: z.s, x: z.x, y: z.y }} transition={pts.current.size ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: 0.1 }}><Fit><Slide s={x} fk={deck.k} /></Fit></motion.div></motion.div>
      </motion.div>
      <motion.div className="mpres-ui" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.3, duration: 0.25 } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
        <button type="button" className="mpres-x" aria-label="Stop presenting" onClick={onClose}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" /></svg></button>
        <span className="mpres-n">{zoomed ? `${Math.round(z.s * 100)}%` : `${at + 1} of ${n}`}</span>
      </motion.div>
    </motion.div>);
}
export function DocView({ doc, noArt = false }) {
  const room = doc.deal && ROOMS[doc.deal];
  // the file leads with what's in it. Who's done what and what's next sits at the end, as "Before it goes": the steps
  // themselves (the prose that used to say the same thing goes), so the next move is where you finish reading
  const bi = doc.body.findIndex(([k, v]) => k === "h" && /^before it goes$/i.test(v)), body = doc.flow && bi >= 0 ? doc.body.slice(0, bi) : doc.body;
  const flow = doc.flow ? [["h", "Before it goes"], ["flow", doc.flow]] : [];
  return <article className="doc">{!noArt && hasCoverArt(doc.k) && <div className="doc-art"><CoverArt k={doc.k} crop live /></div>}{room && <DealStrip room={room} />}{[...body, ...flow].map(([k, v], i) => k === "h" ? <h4 key={i}>{v}</h4>
    : k === "flow" ? <ol key={i} className="ar-flow">{v.map(([w, t, st], j) => <li key={j} className={`is-${st}`}><Face k={w} size={24} /><span>{t}</span><em>{{ done: "Done", now: "Now", next: "Next" }[st]}</em></li>)}</ol>
    : k === "sec" ? <ol key={i} className="doc-sec">{v.map(([a, b, c]) => <li key={a}><b>{a}</b><span>{b}</span><em className={/needs/i.test(c) ? "is-open" : ""}>{c}</em></li>)}</ol>
    : k === "li" ? <ul key={i}>{v.map((x, j) => <li key={j}>{x}</li>)}</ul>
    : k === "kv" ? <table key={i} className="doc-kv"><tbody>{v.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table>
    : <p key={i}>{v}</p>)}</article>;
}

// a file in a conversation: what it is and who made it; it opens in the panel
const ICON = { Deck: "M3 3.5h10v7H3zM8 10.5v2M5.5 12.5h5", Report: "M4.5 2.5h5l2 2v9h-7zM6.5 7h3M6.5 9.5h3" };
export const openFile = (k) => { window.__northOpenFile = k; dispatchEvent(new CustomEvent("north:open-file", { detail: { k } })); };
// a file opens where you are: inside a conversation it slides in beside it and pushes the talk to the left (the host is the
// nearest [data-dochost]); anywhere else it grows from its card into the middle of the screen. Either one can go full view.
// a piece of work still being made opens the same way a file does: a page you go into, its steps on the left, the work on the right
// a breakdown you go into from a team page (an onboarding step, a channel, a week): the same page, its rows and numbers
export const showView = (v, el) => { const r = el && el.getBoundingClientRect(); dispatchEvent(new CustomEvent("north:file", { detail: { view: v, page: true, from: r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null } })); };
export const showJob = (c, el) => { const r = el && el.getBoundingClientRect(); dispatchEvent(new CustomEvent("north:file", { detail: { job: c, page: true, from: r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null } })); };
export const showFile = (k, el, opt = {}) => { const r = el && el.getBoundingClientRect(); dispatchEvent(new CustomEvent("north:file", { detail: { k, min: opt.min, ask: opt.ask || null, full: !!opt.full, page: !!opt.page, at: opt.at || 0, host: opt.host || (el && el.closest("[data-dochost]")), from: r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null } })); };
// a paper surface sitting in a tray (the Practice card): what it is on the paper, where it stands on the tray below
export function FileCard({ f, onOpen }) {
  const src = FILE_OF(f.k) || {}, st = src.st && src.st !== "Sample deal" ? src.st : src.when ? `Updated ${src.when.toLowerCase() === "today" ? "today" : src.when}` : null;
  return (
    <button type="button" className="fcard" onClick={(e) => (onOpen ? onOpen(f.k) : showFile(f.k, e.currentTarget))}>
      <span className="fcard-s">
        <svg className="fcard-i" width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[f.kind] || ICON.Report} /></svg>
        <span className="fcard-t"><b>{f.t}</b><small>{f.kind}{f.n ? ` · ${f.n} slides` : ""}</small></span>
      </span>
      {st && <span className="fcard-f">{st}</span>}
    </button>
  );
}

// a file opened where it sits: it grows out of its tile to fill the page, folds back on close (Esc, the ×, or outside)
const I = (d) => <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--navy)" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const EXPAND = "M8.5 2.5h3v3M5.5 11.5h-3v-3M11.5 2.5 8 6M2.5 11.5 6 8", SHRINK = "M11.5 5.5h-3v-3M2.5 8.5h3v3M8.5 5.5 12 2M5.5 8.5 2 12", CLOSE = "M3 3l8 8M11 3 3 11";
// the top of an open file: who made it and what it is, then full view and close
// the page under a breakdown, as the sidebar names it (its chosen row, less its count): what its Back says it goes to
const pageUnder = () => { const r = document.querySelector("aside.side .nav-row.is-active"); return r ? r.textContent.replace(/\d+\s*$/, "").replace(/K$/, "").trim() || null : null; };
function DocHead({ f, by, full, setFull, onClose, onComment, side, extra, back, onBack, noFull, lead, pageBack, onPrev, backTo, actIn, noX }) {
  const bf = back && FILE_OF(back);
  // on the phone a file is a page you went into: the way out is Back, top left, where every phone page keeps it (the × goes)
  const phone = typeof document !== "undefined" && document.documentElement.classList.contains("is-mobile") && !side;
  return (
    <header className={`fm-h${phone ? " is-phone" : ""}`}>
      {phone && <button type="button" className="fm-mback" aria-label={bf ? `Back to ${bf.t}` : "Back"} onClick={bf ? onBack : onClose}><svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="var(--navy)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg></button>}
      {/* an account needs no "who · kind · status" line over its name; the panel under it says what it is. Opened from
          inside another file, the eyebrow starts with the way back to it */}
      <div><p className={`fm-eye${backTo || (pageBack && !phone && !bf) ? " is-back" : ""}`}>{pageBack && !phone && !bf && <button type="button" className="fm-back fm-pback" aria-label={backTo ? `Back to ${backTo}` : "Back"} title="Back" onClick={() => { const ev = new CustomEvent("north:back-step", { cancelable: true }); dispatchEvent(ev); if (!ev.defaultPrevented) (onPrev || onClose)(); }}><svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 6H2.5M5.5 3 2.5 6l3 3" /></svg><span>{backTo || (f.kind === "Account" ? "Account" : f.eye != null ? f.eye : <>{by}{f.kind ? ` · ${f.kind}` : ""}{f.n && !(f.st && /slides/.test(f.st)) ? ` · ${f.n} slides` : ""}{f.st ? ` · ${f.st}` : ""}</>)}</span></button>}{/* a breakdown's eyebrow is only its way back, named for where it goes: "North · Channel · October" said nothing its name and read don't (Seth, Dec 17: "cant we clean that up and make the same color as the arrow") */}{(backTo || (pageBack && !bf)) && !phone ? null : <>{bf && <><button type="button" className="fm-back" onClick={onBack}><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 6H2.5M5.5 3 2.5 6l3 3" /></svg>{bf.t}</button><i className="fm-sep" aria-hidden="true" /></>}{f.kind === "Account" ? "Account" : f.eye != null ? f.eye : <>{by}{f.kind ? ` · ${f.kind}` : ""}{f.n && !(f.st && /slides/.test(f.st)) ? ` · ${f.n} slides` : ""}{f.st ? ` · ${f.st}` : ""}</>}</>}</p><LongText as="h2" lines={2} text={f.t} />
        {/* an account says who they are in one line under its name */}
        {f.room && ROOMS[f.room] && (() => { const d = ROOMS[f.room].deal; return <p className="fm-sub">${d.arr}K · {d.agents} agents in {d.city} · {d.champ[0]}, {d.champ[1]}</p>; })()}</div>
      {(() => { const act = <div className="fm-act">
        {lead}
        {phone && f.n > 0 && <button type="button" className="ibtn fx-i fm-play" aria-label="Present" onClick={() => dispatchEvent(new CustomEvent("north:present", { detail: { k: f.k, at: 0 } }))}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5.2 3.4v9.2a.6.6 0 0 0 .9.5l7.3-4.6a.6.6 0 0 0 0-1L6.1 2.9a.6.6 0 0 0-.9.5Z" fill="var(--navy)" /></svg></button>}
        {onComment && <button type="button" className="ibtn fx-i" aria-label="Comment" title="Comment (C)" onClick={onComment}>{I("M2.5 3.5h9v6h-5l-2.5 2v-2h-1.5z")}</button>}
        {!noFull && <button type="button" className="ibtn fx-i" aria-label={full ? "Exit full view" : "Full view"} title={full ? "Exit full view (F)" : "Full view (F)"} onClick={() => setFull(!full)}>{I(full ? SHRINK : EXPAND)}</button>}
        {noX ? null : side ? <button type="button" className="ibtn fx-i" aria-label="Close" title="Close (Esc)" onClick={onClose}>{/* a panel closes with ×, not a fold glyph: the sidebar's is the one fold (Seth, Dec 21) */}<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--navy)" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5l7 7M10.5 3.5l-7 7" /></svg></button>
          : !phone && <button type="button" className="ibtn fx-i" aria-label="Close" title="Close (Esc)" onClick={onClose}>{I(CLOSE)}</button>}
        {extra && <><i className="fm-sep" aria-hidden="true" />{extra}</>}
      </div>;
        // beside a conversation the panel's controls sit up top, in the conversation's own header line, where its own controls step
        // aside while a panel is open (Seth, Dec 21: "the icon should be up top")
        return actIn ? createPortal(<motion.div className="sdoc-act" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2, duration: 0.25 } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>{act}</motion.div>, actIn) : act; })()}
    </header>
  );
}
// Esc steps back (full view → beside → closed), F toggles full view, C comments; they stop here so the conversation under it
// stays open. K is never taken: it always brings up the chat, a file open or not
function useDocKeys(full, setFull, onClose, cm, setCm, escClose) {
  // a form inside the page that owns its Esc (data-own-esc: a menu closes first, then the form) keeps it, and keeps its keys
  useEffect(() => { const k = (e) => { const a = document.activeElement, own = a && a.closest && a.closest("[data-own-esc]"), typing = own || (a && /INPUT|TEXTAREA/.test(a.tagName));
      if (e.key === "Escape" && own) return;
      if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); if (cm) { setCm(null); return; } full && !escClose ? setFull(false) : onClose(); }
      else if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "c" && setCm) { e.stopPropagation(); e.preventDefault(); setCm(cm ? null : { pick: true }); }
      else if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "f") { e.stopPropagation(); e.preventDefault(); setFull(!full); } };
    addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true); }, [full, cm]); // eslint-disable-line react-hooks/exhaustive-deps
}
// K on an open file: comment on the spot you click. The note pins there (your face, your words) and goes to the people
// working on it, in the conversation the file came from, or a new one with whoever made it. A deck's notes stay on their slide.
const onPhone = () => typeof document !== "undefined" && document.documentElement.classList.contains("is-mobile");
const PINS = {}; // file key → [{ x, y, slide, t, by }]; lives for the session
// a comment pinned from outside the file (a routine's first pass): it shows the next time the file is open
export const addPin = (k, slide, t, by = "sam") => { const n = (PINS[k] || []).filter((p) => p.slide === slide).length; PINS[k] = [...(PINS[k] || []), { x: 0.6, y: 110 + n * 56, slide, t, by }]; };
// one slide, small: the routine card shows the slide each comment is on
export function SlideThumb({ k, i }) { const d = FILE_OF(k), s = d && d.slides && d.slides[i]; return s ? <Fit className="rt-fit"><Slide s={s} fk={k} /></Fit> : null; }
function Comments({ f, at, cm, setCm, by, children }) {
  const wrap = useRef(null), [, setPins] = useState(0), pins = PINS[f.k] || [], [draft, setDraft] = useState(""), inp = useRef(null);
  const here = pins.filter((p) => p.slide === (f.slides ? at : null) && p.fy == null); // a slide's own pins (fy) sit on that slide
  const place = (e) => { if (!cm || !cm.pick || e.target.closest(".cm-hint, .mdv")) return; /* the phone's slides take their own comments */ /* the hint's Cancel isn't a spot to comment on */ const r = wrap.current.getBoundingClientRect(); e.preventDefault(); e.stopPropagation();
    setCm({ x: (e.clientX - r.left) / r.width, y: e.clientY - r.top }); setDraft(""); setTimeout(() => inp.current && inp.current.focus(), 30); };
  const send = (e) => { e.preventDefault(); const t = draft.trim(); if (!t || !cm || cm.pick) return;
    const p = { x: cm.x, y: cm.y, slide: f.slides ? at : null, t, by: getWho() }; PINS[f.k] = [...(PINS[f.k] || []), p]; setPins((v) => v + 1); setCm(null);
    const on = f.slides ? `On slide ${at + 1} of ${f.t}` : `On ${f.t}`;
    dispatchEvent(new CustomEvent("north:talk-send", { detail: f.chat ? { id: f.chat, text: `${on}: ${t}` } : { people: [f.by], text: `${on}: ${t}` } })); };
  return (
    <div ref={wrap} className={`cm-wrap${cm && cm.pick ? " is-pick" : ""}`} onClickCapture={place}>
      {children}
      {here.map((p, i) => <div key={i} className="cm-pin" style={{ left: `${p.x * 100}%`, top: p.y }}><Av k={p.by || getWho()} size={24} /><p>{p.t}</p></div>)}
      <AnimatePresence>{cm && !cm.pick && (
        <motion.form key="d" className="cm-draft" style={{ left: `${cm.x * 100}%`, top: cm.y }} onSubmit={send} initial={{ opacity: 0, scale: 0.96, y: 4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ type: "spring", visualDuration: 0.25, bounce: 0.15 }}>
          <Av k={getWho()} size={24} /><GrowField ref={inp} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={f.chat ? "Comment for everyone on this…" : `Comment for ${by}…`} aria-label="Comment" />
        </motion.form>)}</AnimatePresence>
      {/* a phone has no Esc and no click: it says Tap, and Cancel is a tap too */}
      <AnimatePresence>{cm && cm.pick && <motion.p key="h" className="cm-hint" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{onPhone()
        ? <>Tap where you want to comment · <button type="button" className="cm-hint-x" onClick={(e) => { e.stopPropagation(); setCm(null); }}>Cancel</button></>
        : "Click where you want to comment · Esc to cancel"}</motion.p>}</AnimatePresence>
    </div>
  );
}
const SX = [0.32, 0.72, 0, 1];
// ---- voice on files: open one by name, then move through it, change it, comment on it, all without touching it -----------
const DOC = { cur: null }; // the file that's open now and its controls
function useDocCtl(f, c) { useEffect(() => { DOC.cur = { f, doc: FILE_OF(f.k), ...c }; return () => { if (DOC.cur && DOC.cur.f.k === f.k) DOC.cur = null; }; }); }
const WORDS = (s) => String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 2 && !/^(the|and|for|with|open|show|deck|doc|file|report|plan|slides?)$/.test(w));
export function fileNamed(q) { const ws = WORDS(q); if (!ws.length) return null; let best = null, bs = 0;
  for (const x of FILES) { const t = WORDS(`${x.t} ${x.kind} ${x.dept}`), s = ws.filter((w) => t.some((y) => y.startsWith(w) || w.startsWith(y))).length + (/deck/.test(q) && x.slides ? 0.5 : 0) + (/report/.test(q) && x.kind === "Report" ? 0.5 : 0);
    if (s > bs) { bs = s; best = x; } } return bs >= 1 ? best : null; }
const said = (raw, n) => (String(raw).match(/(?:\b(?:to|say|says|that says)\b|:)\s*["“]?(.+?)["”]?\.?$/i) || [null, n])[1].trim();
// what someone dictates keeps their words: match the raw line (filler at the front dropped) before the cleaned-up one
const RAW = (raw) => String(raw).trim().replace(/^((um+|uh+|okay|ok|so|alright|and|then|now|north|please)\b[\s,.:!-]*)+/i, "");
const both = (raw, n, re) => RAW(raw).match(re) || n.match(re);
const tidy = (t) => cap(t.trim().replace(/^["“]|["”]$/g, "").replace(/\.$/, ""));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
onIntent((n, raw) => {
  const c = DOC.cur, d = c && c.doc, s = d && d.slides ? d.slides[c.at] : null;
  // open a file by what it's called ("open the webinar deck", "show me the security packet")
  const op = n.match(/^open\s+(?:up\s+)?(?:the\s+)?(.+)$/i);
  if (op) { const x = fileNamed(op[1]); if (!x) return null;
    // the conversation in front of you hosts it: the full chat when it's up, else the item open on Home, else over the page
    const host = (document.documentElement.classList.contains("chat-full") && document.querySelector(".chat-shell.is-full")) || [...document.querySelectorAll(".gw-in")].find((e) => e.getBoundingClientRect().width > 0) || null;
    if (c && c.f.k === x.k && (c.host || null) === host) return `${x.t} is open`;
    showFile(x.k, null, host ? { host } : {}); return `Opened ${x.t}`; }
  if (!c) return null;
  if (/^(close|done|that['’]?s it|put it away)( it| this| the (deck|doc|file|report))?\.?$/i.test(n)) { c.close(); return "Closed"; }
  if (/\b(full ?screen|full view|make it (bigger|full))\b/i.test(n)) { c.setFull(true); return "Full view"; }
  if (/\b(exit full|make it smaller|shrink it|smaller)\b/i.test(n)) { c.setFull(false); return "Back beside"; }
  if (d && d.slides) { const N = d.slides.length;
    const go = n.match(/\b(?:go to |open |show )?slide (\d+)\b/i) && !/\b(change|make|add|remove|title|comment)\b/i.test(n) ? +n.match(/slide (\d+)/i)[1] : null;
    if (go) { c.setAt(Math.max(0, Math.min(N - 1, go - 1))); return `Slide ${Math.min(N, go)}`; }
    if (/^(next|forward)( slide)?\.?$|^next slide/i.test(n)) { c.setAt((i) => Math.min(N - 1, i + 1)); return `Slide ${Math.min(N, c.at + 2)}`; }
    if (/^(previous|prev|last|back)( a)? slide|^previous\.?$|^go back a slide/i.test(n)) { c.setAt((i) => Math.max(0, i - 1)); return `Slide ${Math.max(1, c.at)}`; } }
  // comment ("leave a comment for Paul: lead with this one") — pins on the slide and goes to the file's people
  const cm = both(raw, n, /^(?:leave |add |drop )?(?:a )?(?:comment|note)(?: for (\w+))?\s*[:,-]?\s*(.+)$/i);
  if (cm) { const t = tidy(cm[2].replace(/^(that|saying)\s+/i, "")); const p = { x: 0.62, y: 120 + (PINS[c.f.k] || []).filter((q) => q.slide === (d && d.slides ? c.at : null)).length * 56, slide: d && d.slides ? c.at : null, t };
    PINS[c.f.k] = [...(PINS[c.f.k] || []), p]; c.bump();
    const on = d && d.slides ? `On slide ${c.at + 1} of ${c.f.t}` : `On ${c.f.t}`;
    dispatchEvent(new CustomEvent("north:talk-send", { detail: c.f.chat ? { id: c.f.chat, text: `${on}: ${t}` } : { people: [c.f.by], text: `${on}: ${t}` } }));
    return `Comment left${cm[1] ? ` for ${cap(cm[1])}` : ""}`; }
  if (!s || !s.layout) return null;
  const done = (what) => { s.rev = true; c.bump(); return `Slide ${c.at + 1}: ${what}`; };
  if (/\b(title|headline|heading)\b/i.test(n) && /\b(change|make|set|update|rename|title)\b/i.test(n)) { const t = said(raw, n).replace(/^(the )?(title|headline|heading)\s*(to|as)?\s*/i, ""); if (t) { s.t = tidy(t); return done("title changed"); } }
  const cp = n.match(/\b(?:change|make|update|replace) (?:point|bullet|item|line) (\d+)\b/i);
  if (cp && s.items) { const i = +cp[1] - 1; if (s.items[i] != null) { s.items[i] = tidy(said(raw, n)); return done(`point ${i + 1} changed`); } }
  const ad = both(raw, n, /^(?:add|insert|put in)\s+(?:a |another )?(?:point|bullet|line|item)?\s*(?:that says|saying)?\s*[:,-]?\s*(.+)$/i);
  if (ad && s.items) { s.items.push(tidy(ad[1].replace(/^(to the list|that says)\s*/i, ""))); return done("point added"); }
  const rm = n.match(/^(?:remove|delete|cut|drop|take out)\s+(?:the )?(last|first|\d+)?\s*(?:point|bullet|line|item)\s*(\d+)?/i);
  if (rm && s.items && s.items.length) { const k = rm[2] || rm[1]; const i = !k || k === "last" ? s.items.length - 1 : k === "first" ? 0 : +k - 1; if (s.items[i] != null) { s.items.splice(i, 1); return done("point removed"); } }
  if (/\b(make it say|change it to|change the (text|copy|line|body) to|have it say|it should say)\b/i.test(n)) { if (s.layout === "list") return "This slide is a list: say “add a point…” or “change point 2 to…”"; s.sub = tidy(said(raw, n)); return done("text changed"); }
  return null;
});
// beside a conversation, the way an artifact opens: the conversation slides off the file (the talk is on top) and back over it
// on close. The divider
// drags: the file and the conversation trade width, and the split you leave is kept for next time.
const DOC_MIN = 360, TALK_MIN = 380;
const readFrac = () => { try { const v = parseFloat(localStorage.getItem("north:doc-frac")); return v > 0.2 && v < 0.85 ? v : 0.58; } catch { return 0.58; } };
// a piece of work or a task beside the talk: the work itself (desktop's own JobWork: where it stands, its chart, what it found) and
// whoever's doing it saying what you can ask; a task: when it's due, the thing to look at (Marco's visuals as he makes them), the
// moment it was asked, and its move at the foot, the OK or Not now (the phone's task page, desktop's way)
// what you're asked to do, beside the talk (or as its page): the thing itself at a size you can judge, who's asking in a line, and the
// move. Visuals to OK are the visuals; a slide to pick is the two slides; a call is the call; finished work is the work (Seth, Dec 21:
// "this would not be a real usecase of something like this")
const IMG_L = { time: "The time", seat: "The seat", yes: "One-tap confirm" };
// (who asked is the eyebrow, and the title is what they asked: their words aren't repeated under it. Seth, Dec 21: "why do i need the
// quote and the title. they say the same thing")
function SideAsk() { return null; }
function SideWork({ job, task, call, by, onClose, side }) {
  const A = typeof window !== "undefined" && window.__northAgents, [sel, setSel] = useState(null), [ch, setCh] = useState(""), [sent, setSent] = useState({});
  if (call) return <SideCall k={call} onClose={onClose} />;
  // finished work: what it found first (the line under the title), then its chart without repeating those numbers; its state is in
  // the eyebrow once, and the chat bar is the way to ask about it (Seth, Dec 21: "we have done in 2 places. we dont need calvin ask me
  // anything. at risk should be under the title")
  if (job) return <div className="sdw"><div className="sdw-work">{A && A.JobWork({ id: job.id, bare: true })}</div></div>;
  const { task: t, work, said, who, ok, okL } = task, look = work && work.j.kind === "images", opts = t.opts;
  const go = () => { ok && ok(); onClose(); };
  if (look) return <SideImages task={task} onClose={onClose} />;
  if (opts) return <SidePick task={task} onClose={onClose} />;
  return <div className="sdw">
    <SideAsk who={who} said={said} />
    {work && A ? <div className="sdw-work">{A.JobWork({ id: work.j.id })}</div> : null}
    <footer className="sdw-go"><OkGo l={okL} ok={ok} onClose={onClose} /></footer>
  </div>;
}
const AGENT_N = { marco: "Marco", riley: "Riley", orin: "Orin", calvin: "Calvin" };
// the OK at the foot of a page you act on: pressed, it says it took (a tick draws in, the done word) and only then does the page slide
// away, so it never just vanishes under you (Seth, Dec 21: "why does it go away so abubtly")
function OkGo({ l, did = "Done", ok, onClose }) {
  const [on, setOn] = useState(false);
  return <button type="button" className={`rt-b is-pri${on ? " is-did" : ""}`} aria-disabled={on || undefined} onClick={() => { if (on) return; setOn(true); if (ok) ok(); setTimeout(() => onClose && onClose(), 560); }}>
    {on ? <><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} /></svg>{did}</> : l}</button>;
}
// visuals to OK, beside the talk: the visuals themselves, made in front of you. While they're being made there's nothing to OK, only
// the agent's line and a way to tell it what to change; the moves come when it's done (Seth, Dec 21: "there shouldnt be buttons
// until its done creating. also i should be able to give feedback here")
function SideImages({ task, onClose }) {
  const A = typeof window !== "undefined" && window.__northAgents, { work, ok, okL } = task;
  const j = (A && A.jobs().find((x) => x.id === work.j.id)) || work.j, done = j.st === "done";
  useTick(!done); // the visuals fill in as it draws
  useEffect(() => { if (A && A.watch) A.watch(j.id); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // the visuals themselves, the same set the job's thread shows (agents-concept.jsx VisualSet: click one to open it big)
  return <div className="sdw">
    {A && A.Visuals ? A.Visuals({ j }) : null}
    {!done && <div className="sdw-pk"><Peek c={{ kind: "job", k: `job-${j.id}`, j, d: A && A.detail ? A.detail(j.id) : null }} title={false} act /></div>}
    <AnimatePresence initial={false}>{done && <motion.footer key="go" className="sdw-go" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
      <OkGo l={okL} did="OK’d" ok={ok} onClose={onClose} /></motion.footer>}</AnimatePresence>
  </div>;
}
// one slide, whole, scaled to whatever box it's in (the phone's pick carousel uses it)
export const SlideFit = ({ s }) => <Fit><Slide s={s} fk="webdeck" /></Fit>;
// two slides to choose between: each shown whole at the panel's width, one under the other, so you can read them; clicking one is the
// choice (no buttons, no Not now: closing the panel is not now). The one you chose stays, the other steps back, and you can take it
// back (Seth, Dec 21: "i should just be able to select the slide ... i need to be able make it bigger i can barely read it")
const PICKED = {};
// a slide picked by voice ("end on Next steps"): the same record as clicking it
export const pickOpt = (k, i) => { if (i == null) delete PICKED[k]; else PICKED[k] = i; };
export const pickedOf = (k) => PICKED[k];
// the phone's task page uses the same pick (say: its own toast, which sits over its ask bar)
export function SidePick({ task, onClose, say }) {
  const { task: t, ok } = task, [, bump] = useState(0), [going, setGoing] = useState(null), on = PICKED[t.k];
  // picking is the answer: the one you picked stays and the other folds away (the selection, unmistakable, no stroke), then the page
  // slides back off the chat and a toast says what happened, with Undo (Seth, Dec 21: "we need a better selection state. and the deck
  // ends up on next step should be a toast")
  const choose = (i) => { if (going != null) return; const was = on != null; PICKED[t.k] = i; if (!was && ok) ok(); setGoing(i); bump((v) => v + 1);
    setTimeout(() => { if (onClose) onClose();
      const msg = `The deck ends on ${t.opts[i].l}. Lisa has it.`, undo = () => { delete PICKED[t.k]; if (ok) ok(); };
      setTimeout(() => say ? say(msg, undo) : dispatchEvent(new CustomEvent("north:toast", { detail: { t: msg, undo } })), 380); }, 650); };
  const sel = going != null ? going : on;
  return <div className="sdw">
    <div className={`sdw-opts${sel != null ? " has-on" : ""}`}>{t.opts.map((o, i) => <motion.button key={o.k} type="button" className={`sdw-opt${sel === i ? " is-on" : ""}`} aria-pressed={sel === i} onClick={() => choose(i)}
      animate={going != null && going !== i ? { opacity: 0, height: 0, marginTop: 0 } : { opacity: 1, height: "auto" }} transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }} style={{ overflow: "hidden" }}>
      <Fit><Slide s={o} fk="webdeck" /></Fit><span>{o.l}</span></motion.button>)}</div>
  </div>;
}
// a call beside the talk: the phone's call page laid out for the panel. What's going on, what's at stake, the two ways with the one
// recommended first, and Not now; once made, what happens next (no tick: it's handed off, not done)
function SideCall({ k, onClose }) {
  const m = DECISIONS().find((x) => x.k === k), done = useDone();
  if (!m) return null;
  const chosen = done.did[m.k], aside = done.aside[m.k], rec = m.opts.find((x) => x.rec) || m.opts[0], alt = m.opts.filter((x) => x !== rec);
  const oc = chosen && (m.opts.find((x) => x.done === chosen) || rec);
  const pick = (x) => { DONE.did[m.k] = x.done || `${nameOf(x.to)} has it`; DONE.on.forEach((f) => f()); };
  const undo = () => { delete DONE.did[m.k]; delete DONE.aside[m.k]; DONE.on.forEach((f) => f()); };
  return <div className="sdw sdc">
    <p className="sdc-st"><PFace id={m.who} size={20} /><span>{nameOf(m.who)} wants your call · {m.stake.replace(/ \(sample\)/, "")}</span></p>
    <p className="sdc-sit">{m.sit}</p>
    {!chosen && !aside ? <>
      <ul className="sdc-o">{[rec, ...alt].map((x) => <li key={x.k} className={x === rec ? "is-rec" : ""}><b>{x.l}</b><span>{x.d}</span></li>)}</ul>
      <footer className="sdw-go"><button type="button" className="rt-b is-pri" onClick={() => pick(rec)}>{rec.btn}</button>
        {alt.map((x) => <button key={x.k} type="button" className="rt-b is-out" onClick={() => pick(x)}>{x.btn}</button>)}</footer></>
      : <section className="sdc-done"><p className="sdc-done-h"><span>{chosen ? (oc.done || chosen) : `Not now. ${snoozeLine(m.k)}.`}</span><button type="button" className="nmc-link" onClick={undo}>Undo</button></p>
        {chosen && oc.steps && <ul className="sdc-steps">{oc.steps.map(([w, t], i) => <li key={i}><PFace id={w} size={20} /><span>{t}</span></li>)}</ul>}</section>}
  </div>;
}
function SideDoc({ f, job, task, call, from, host, by, onClose, full0, back, onBack, min }) {
  const act = !!(job || task || call); // something you act on, not a file you read: no comments, no full view
  const [at, setAt] = useState(0), [fullS, setFull] = useState(!!full0), [cm, setCm] = useState(null), present = useIsPresent();
  useEffect(() => { setAt(0); setCm(null); }, [f.k]); // another file in the same panel starts at its top
  const [frac, setFrac] = useState(readFrac), [drag, setDrag] = useState(false);
  const [, setV] = useState(0); useDocCtl(f, { host, at, setAt, setFull, setCm, close: onClose, bump: () => setV((v) => v + 1) });
  const measure = () => { const hr = host.getBoundingClientRect(), lEl = host.dataset.dochostL && host.querySelector(host.dataset.dochostL);
    // the pane starts where its marker element does (in the chat: right of the list of conversations, under the header)
    // positions are inside the host's border (an absolute child is placed from its padding box)
    const bx = host.clientLeft, by = host.clientTop, lr = lEl && lEl.getBoundingClientRect();
    // on Home the card widens to the page card's edge (23px in) as the file arrives: size for where it's going, not where
    // it is mid-widen, so the panel and the conversation's room are set once and glide there together
    const m = host.classList.contains("gw-in") && document.querySelector(".main"), goal = m ? Math.round(m.getBoundingClientRect().right - 23 - hr.left - bx - 1) : 0;
    let pl = lr ? Math.max(0, Math.round(lr.left - hr.left - bx)) : 0, pt = lr ? Math.max(0, Math.round(lr.top - hr.top - by)) : 0, paneW = Math.round(Math.max(host.clientWidth, goal) - pl);
    // a small laptop: with the list of conversations open, the file would cover the talk. The list folds away as the file comes (in
    // step with it) and the pane starts where the list did; it comes back as the file goes (audit, Dec 21: at 1024 it hid the talk)
    const col = !m && host.querySelector(".chs-col"), cw = col ? Math.round(col.getBoundingClientRect().width) : 0, folded = host.classList.contains("doc-fold");
    const fold = cw > 0 && (folded || (paneW < DOC_MIN + TALK_MIN && paneW + cw >= DOC_MIN + TALK_MIN));
    if (fold) { pl = Math.max(0, Math.round(col.offsetLeft)); paneW = Math.round(Math.max(host.clientWidth, goal) - pl); } // where the list starts (its transform aside)
    return { hr: { left: hr.left + bx, top: hr.top + by }, pl, pt, paneW, h: Math.round(host.clientHeight - pt), fold }; };
  const [b0, setB] = useState(measure);
  // too narrow for the file and the talk side by side (a small laptop: the talk would be a sliver), the file takes the whole pane
  const tight = b0.paneW < DOC_MIN + TALK_MIN, full = fullS || tight;
  const b = { ...b0, w: Math.round(Math.min(Math.max(DOC_MIN, b0.paneW * frac), Math.max(DOC_MIN, b0.paneW - TALK_MIN))) };
  useEffect(() => { const ro = new ResizeObserver(() => setB(measure())); ro.observe(host); return () => ro.disconnect(); }, [host]); // eslint-disable-line react-hooks/exhaustive-deps
  // the conversation makes room as the file arrives, and takes it back the moment you close it
  // one file at a time owns the room it makes: when another replaces it, the leaving one mustn't hand the room back
  const me = useRef(Math.random().toString(36).slice(2)).current, mine = () => host.dataset.docOwner === me;
  const giveBack = () => { if (!mine()) return; delete host.dataset.docOwner; host.classList.remove("has-doc", "has-doc-full", "is-doc-drag", "doc-out", "doc-fold"); host.style.removeProperty("--doc-w"); host.style.removeProperty("--doc-l"); dispatchEvent(new CustomEvent("north:doc", { detail: { open: false, host } })); };
  // leaving: wait a frame, so a file that replaces this one has taken the room first (then this hands nothing back)
  // the talk's room is set from the file's edge every frame (onUpdate below), so the two edges never part: no crack, either way.
  // Leaving, it keeps the room until the edge has travelled back; the room is handed back when it's gone (or to the next file)
  useEffect(() => { if (!present) return; if (!mine()) { host.dataset.docOwner = me; dispatchEvent(new CustomEvent("north:doc", { detail: { open: true, host } })); }
    host.classList.add("has-doc"); host.classList.toggle("has-doc-full", full); host.classList.toggle("is-doc-drag", drag); host.classList.toggle("doc-fold", !!b0.fold && !full); }, [present, full, drag]); // eslint-disable-line react-hooks/exhaustive-deps
  // the talk's own right padding when no file is open, so the last frame of a close lands exactly where it rests (no settle)
  const rest = useRef(null); if (rest.current == null) { const g = host.querySelector(".gw-item .fx-msgs");
    // (the chat's talk keeps its column centred in what's left, so at no room it rests: its rest is no room at all)
    rest.current = host.classList.contains("has-doc") ? 0 : g ? Math.max(0, parseFloat(getComputedStyle(g).paddingRight) - 24) : 0; }
  // closing: the conversation goes straight to its own width (one move, its CSS curve) and the file slides away under its
  // edge on the same curve. Nothing waits on the file's edge, so the talk never holds and then jumps, or re-wraps twice
  useEffect(() => { if (present) return; const r = requestAnimationFrame(() => { if (!mine()) return; host.classList.add("doc-out"); host.classList.remove("has-doc", "has-doc-full", "is-doc-drag", "doc-fold");
      dispatchEvent(new CustomEvent("north:doc", { detail: { open: false, host } })); }); return () => cancelAnimationFrame(r); }, [present]); // eslint-disable-line react-hooks/exhaustive-deps
  // a file that fills the pane covers the talk: the talk keeps the room it had (its own width, opened full) and is never squeezed
  // into a sliver under the file's moving edge. Coming back from full to the side, the talk takes its side width at once, under
  // the file, which uncovers it already laid out (no re-wrapping as the edge travels)
  // the talk's column moves over to its place beside the file in step with the file (the same share of its way on the same frame),
  // never ahead of it: done by the file's edge alone, it swept over in the first tenth of the slide and sat still (297px in a frame)
  const edge = (l) => { if (!mine() || !present || full) return; const x = typeof l.left === "number" ? l.left : parseFloat(l.left); if (isNaN(x)) return;
    const room = Math.max(rest.current, Math.round(Math.min(b.pl + b.paneW - x, b.w))), col = parseFloat(getComputedStyle(host).getPropertyValue("--col")) || 760;
    const from = Math.max(28, (b.paneW - col) / 2), to = Math.max(28, (b.paneW - b.w - col) / 2), p = b.w ? Math.min(1, room / b.w) : 1;
    host.style.setProperty("--doc-w", `${room}px`); host.style.setProperty("--doc-l", `${Math.round(from + (to - from) * p)}px`); };
  useLayoutEffect(() => { if (full && present && !host.style.getPropertyValue("--doc-w")) host.style.setProperty("--doc-w", `${rest.current}px`); }, [full, present]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => giveBack, []); // eslint-disable-line react-hooks/exhaustive-deps
  useDocKeys(full, setFull, onClose, cm, setCm, !!full0 || tight); // opened full (a file from the chat's Files), or full for want of room: Esc closes it
  // drag the divider: the file's right edge stays put, its left edge follows the pointer
  const grab = (e) => { if (full) return; e.preventDefault(); const right = b.hr.left + b.pl + b.paneW, el = e.currentTarget; el.setPointerCapture(e.pointerId); setDrag(true);
    let last = frac; const mv = (ev) => { last = Math.min(Math.max(DOC_MIN, right - ev.clientX), Math.max(DOC_MIN, b.paneW - TALK_MIN)) / b.paneW; setFrac(last); };
    const up = () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); setDrag(false); try { localStorage.setItem("north:doc-frac", String(last)); } catch {} };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); };
  const nudge = (e) => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); const nf = Math.min(Math.max(DOC_MIN / b.paneW, frac + (e.key === "ArrowLeft" ? 0.03 : -0.03)), Math.max(DOC_MIN, b.paneW - TALK_MIN) / b.paneW); setFrac(nf); try { localStorage.setItem("north:doc-frac", String(nf)); } catch {} };
  const to = full ? { left: b.pl, top: b.pt, width: b.paneW, height: b.h } : { left: b.pl + b.paneW - b.w, top: b.pt, width: b.w, height: b.h };
  // closed, the file is a zero-wide strip at the pane's right edge. Opening, its left edge travels left with the conversation's
  // edge (same 500ms curve as the talk's padding), uncovering the file, which stays put under it: the talk is on top, so it
  // slides off the file and back over it, with no gap between them at any moment
  const shut = { left: to.left + to.width, top: to.top, width: 0, height: to.height };
  // it slides out once what's in it has been drawn (the page is calm again), so a heavy file never stalls the slide
  const [go, setGo] = useState(false); useEffect(() => whenCalm(() => setGo(true)), []);
  const doc = FILE_OF(f.k), T = drag ? { duration: 0 } : { duration: 0.5, ease: SX };
  // on Home the conversation's own controls (previous, next, close) join the file's, so the top right is one set
  const tb = host.classList.contains("gw-in") ? (l) => host.querySelector(`.fx-h-r button[aria-label="${l}"]`) : null;
  const I2 = (d) => <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--navy)" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
  const join = tb && tb("Close") ? <>
    <button type="button" className="ibtn fx-i" aria-label="Previous conversation" title="Previous (↑)" disabled={!!tb("Previous")?.disabled} onClick={() => tb("Previous")?.click()}>{I2("M3.5 8.5 7 5l3.5 3.5")}</button>
    <button type="button" className="ibtn fx-i" aria-label="Next conversation" title="Next (↓)" disabled={!!tb("Next")?.disabled} onClick={() => tb("Next")?.click()}>{I2("M3.5 5.5 7 9l3.5-3.5")}</button>
    <button type="button" className="ibtn fx-i" aria-label="Close conversation" title="Close the conversation" onClick={() => tb("Close")?.click()}>{I2("M3 3l8 8M11 3 3 11")}</button></> : null;
  return createPortal(
    <motion.div className={`sdoc${full ? " is-full" : ""}${drag ? " is-drag" : ""}`} role="dialog" aria-label={f.t} initial={shut} animate={go ? to : shut} exit={{ ...shut, transition: { duration: 0.5, ease: SX } }} transition={T} onUpdate={edge}>
      <div className="sdoc-p" style={{ width: to.width }}>
        <motion.div key={f.k} className="fm-in" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.12, duration: 0.25 } }} exit={{ opacity: 1 }}>
          <DocHead side f={f} by={by} full={full} setFull={setFull} noFull={tight || act} noX={act} pageBack={act} onClose={onClose} onComment={act ? null : () => setCm(cm ? null : { pick: true })} extra={join} back={back} onBack={onBack} />
          <div className={`fm-b${doc && doc.slides ? " is-deck" : ""}`}>{act ? <SideWork side job={job} task={task} call={call} by={by} onClose={onClose} /> : <Comments f={doc || f} at={at} cm={cm} setCm={setCm} by={by}>{doc && doc.room ? <AccountView room={ROOMS[doc.room]} renderFile={(k) => <FileCard key={k} f={FILE_OF(k)} />} /> : doc && doc.slides ? <DeckView deck={doc} at={at} setAt={setAt} /> : doc && doc.lines ? <TranscriptView doc={doc} min={min} /> : doc ? <DocView doc={doc} /> : null}</Comments>}</div>
        </motion.div>
      </div>
      {!full && <div className="sdoc-grip" role="separator" aria-orientation="vertical" aria-label="Drag to change the file’s width" aria-valuenow={Math.round(frac * 100)} tabIndex={0} onPointerDown={grab} onKeyDown={nudge} onDoubleClick={() => { setFrac(0.58); try { localStorage.removeItem("north:doc-frac"); } catch {} }}><i /></div>}
    </motion.div>, host);
}
// the OK, where the thing being OK'd is: two buttons at the foot of the file, the OK (navy) or Not now (it stays yours to do)
// what you're asked to OK, over the file at the spot: who's asking and the words themselves. A video's quote plays from its mark
// (the words light as they're said, the time runs), so you hear it before you OK it
function AskQuote({ ask, video }) {
  const [t, setT] = useState(null), words = String(ask.quote || "").split(" "), DUR = 8;
  useEffect(() => { if (t == null) return; if (t >= DUR) { const id = setTimeout(() => setT(null), 700); return () => clearTimeout(id); } const id = setTimeout(() => setT((v) => +(v + 0.1).toFixed(1)), 100); return () => clearTimeout(id); }, [t]);
  const lit = t == null ? words.length : Math.floor((t / DUR) * (words.length + 1));
  return <section className="fm-ask"><h4>{ask.head}</h4>
    <blockquote>{words.map((w, i) => <span key={i} className={i < lit ? "" : "is-dim"}>{w}{i < words.length - 1 ? " " : ""}</span>)}</blockquote>
    {video && <button type="button" className="fm-ask-play" onClick={() => setT(t == null ? 0 : null)}>{t == null ? <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2.4v7.2a.5.5 0 0 0 .76.43l5.9-3.6a.5.5 0 0 0 0-.86l-5.9-3.6a.5.5 0 0 0-.76.43Z" fill="currentColor" /></svg>
      : <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="3" y="2.5" width="2" height="7" rx=".5" fill="currentColor" /><rect x="7" y="2.5" width="2" height="7" rx=".5" fill="currentColor" /></svg>}
      <span>{t == null ? "Play from 0:40" : `0:${String(40 + Math.floor(t)).padStart(2, "0")}`}</span></button>}</section>;
}
// ---- desktop: a file opened as the page it is (the need page's system, for everything already made). The words on the left,
// stacked: what it says (a report's numbers, a doc's agenda) and the conversation on it, comments with the composer at the foot.
// The thing itself big on the right: a deck's slide with its strip (comments are on the slide you're on, and move with you), a
// report's charts, a doc's picture. A doc that's only words is the paper on the right, the comments beside it
const PN_F = { seth: "Beyonce", sam: "Sam", paul: "Paul", heather: "Heather", jordan: "Jordan", lisa: "Lisa", caleb: "Caleb", dustin: "Dustin" };
const canPage = (doc) => !!doc && !doc.room && !doc.lines;
function FilePage({ f, doc, at, setAt, by }) {
  // a report whose numbers are "how far along" reads as the chat's rings on the right; those rows leave the words on the left
  const gauges = !doc.slides ? gaugesIn(doc) : [], ring = gauges.length >= 2;
  const words = ring ? { ...doc, body: doc.body.map(([k, v]) => k === "kv" ? [k, v.filter((r) => !gaugeOf(r))] : [k, v]).filter(([k, v]) => k !== "kv" || v.length) } : doc;
  const deck = !!doc.slides, art = !deck && (ring || hasCoverArt(doc.k)), [, bump] = useState(0), [draft, setDraft] = useState(""), me = getWho();
  const pins = (PINS[f.k] || []).filter((p) => (deck ? p.slide === at : p.slide == null));
  const send = (e) => { e.preventDefault(); const t = draft.trim(); if (!t) return; addPin(f.k, deck ? at : null, t, me); setDraft(""); bump((v) => v + 1);
    const on = deck ? `On slide ${at + 1} of ${f.t}` : `On ${f.t}`;
    dispatchEvent(new CustomEvent("north:talk-send", { detail: f.chat ? { id: f.chat, text: `${on}: ${t}` } : { people: [f.by], text: `${on}: ${t}` } })); };
  const item = (i) => ({ initial: { opacity: 0, y: 8, filter: "blur(4px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.2 + i * 0.05 } } });
  const comments = <section className="fp-cm">
    {!deck && <h4>Comments</h4>}{/* a deck's slide number is already lit in its strip and in the composer: said once */}
    <AnimatePresence initial={false} mode="popLayout">{pins.map((p, i) => <motion.div key={`${at}-${i}-${p.t}`} className="fp-c" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
      <Av k={p.by || me} size={24} /><span><b>{PN_F[p.by || me] || p.by}</b>{p.t}</span></motion.div>)}</AnimatePresence>
    <form className="fp-in" onSubmit={send}><Av k={me} size={24} /><GrowField value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={deck ? `Comment on slide ${at + 1}…` : `Comment for ${by}…`} aria-label="Comment" /></form>
  </section>;
  // a deck is the hero: the slide as big as the window allows with its strip, and its comments under it, not a column beside it
  // that outweighs it (Seth, Dec 21: "the deck should be the hero. especially if there aren't any comments")
  if (deck) return (
    <div className="fp is-deck">
      <motion.div className="fp-r" {...item(0)}><DeckView deck={doc} at={at} setAt={setAt} /></motion.div>
      <motion.aside className="fp-l" {...item(1)}>{comments}</motion.aside>
    </div>);
  return (
    <div className={`fp${art ? " is-art" : " is-paper"}`}>
      <motion.aside className="fp-l" {...item(0)}>
        {art && <DocView doc={words} noArt />}
        {comments}
      </motion.aside>
      <motion.div className="fp-r" {...item(1)}>
        {ring ? <GaugeGrid gauges={gauges} /> : art ? <div className="fp-art"><CoverArt k={doc.k} crop live /></div> : <article className="fp-paper"><DocView doc={doc} noArt /></article>}
      </motion.div>
    </div>);
}
// ---- a piece of work still being made, as a page: the steps on the left (done, now, next; hover the one it's on to see that part
// of the work; tell its maker what to change), and the work itself big on the right as it comes together. A hand-off (work a person
// is doing for you) has no picture yet: its working mark, and the step it's on lit as it happens
function JobPage({ c }) {
  useTick(true);
  const A = typeof window !== "undefined" && window.__northAgents, made = c.kind === "job" && A && A.Made ? A.Made({ id: c.j.id }) : null;
  const item = (i) => ({ initial: { opacity: 0, y: 8, filter: "blur(4px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.2 + i * 0.05 } } });
  return (
    <div className="fp is-job">
      <motion.aside className="fp-l" {...item(0)}><Peek c={c} title={false} flat act /></motion.aside>
      <motion.div className="fp-r" {...item(1)}>{made ? <div className="fp-made">{made}</div> : <div className="fp-mark"><DotSphere seed={c.k} run stage={0} size={64} /></div>}</motion.div>
    </div>);
}
// ---- a clip's waveform, drawn for the page that asks you about it: over glass (soft colour moving under frosted paper), the bars
// grained like paper, the part already heard in North's violet-to-navy, the rest frosted white. Your mark (the place you're
// asked about) and the playhead are salmon; the mark carries its label on a glass chip
const WV_N = 84, WV_LEN = 134, WV_AT = 40;
const WV_H = Array.from({ length: WV_N }, (_, i) => { const a = Math.sin(i * 0.37) * 0.5 + Math.sin(i * 0.11 + 1.3) * 0.35 + Math.sin(i * 1.7) * 0.25, env = 0.55 + 0.45 * Math.abs(Math.sin(i * 0.09 + 0.6));
  return Math.max(0.12, Math.min(1, (0.55 + a * 0.45) * env)); });
function Wave({ t }) {
  // it shows the 32 seconds around your part, so the quote spans a quarter of it and you see it come on
  // the clip as it plays: what's been heard is violet, what hasn't is frosted; the part you're asked about (0:40 to the end of the
  // quote) is salmon, pale until it's heard and full as it comes on. No lines, no label: the colour says where it is
  const X0 = 40, X1 = 960, S = 28, E = 60, x = (sec) => X0 + (X1 - X0) * ((sec - S) / (E - S)), mark = x(WV_AT), end = x(WV_AT + 8), play = x(WV_AT + (t || 0)), heard = t == null ? mark : play;
  return (
    <span className={`wv${t != null ? " is-on" : ""}`} aria-hidden="true">
      <i className="wv-blob wv-b1" /><i className="wv-blob wv-b2" /><i className="wv-blob wv-b3" /><i className="wv-glass" /><i className="wv-grain" />
      <svg className="wv-svg" viewBox="0 0 1000 420" preserveAspectRatio="none">
        <defs>
          <filter id="wv-grain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="1.6 0.9" numOctaves="3" seed="7" result="n" /><feColorMatrix in="n" type="saturate" values="0" result="g" />
            <feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope="1.8" intercept="-.4" /><feFuncG type="linear" slope="1.8" intercept="-.4" /><feFuncB type="linear" slope="1.8" intercept="-.4" /><feFuncA type="linear" slope="0" intercept=".8" /></feComponentTransfer>
            <feComposite in="g2" in2="SourceGraphic" operator="in" result="gi" /><feBlend in="gi" in2="SourceGraphic" mode="overlay" /></filter>
        </defs>
        <g filter="url(#wv-grain)">{WV_H.map((h, i) => { const bx = X0 + (X1 - X0) * (i / (WV_N - 1)), hh = h * 300, q = bx >= mark - 1 && bx <= end + 1, on = bx <= heard + 1, near = t != null && Math.abs(bx - play) < 14;
          return <rect key={i} x={bx - 3.6} y={210 - hh / 2 - (near ? 6 : 0)} width="7.2" height={hh + (near ? 12 : 0)} rx="0" fill={q ? (on && t != null ? C.coral : "#ffc2b6") : on ? "#5a43b5" : "#c9c6d6"} style={{ transition: "y .25s, height .25s, fill .3s" }} />; })}</g>
      </svg>
    </span>);
}
// ---- desktop: something that needs you, as the page it is. The thing itself big on the left (a video plays where it is: click
// it, the playhead runs from the mark, the quote lights as it's said); on the right, what's asked, the words, why, and the move
// with Not now. The doc's own "what they need" isn't said again: the column on the right says it
function NeedDoc({ f, doc, ask, onClose }) {
  const [t, setT] = useState(null), box = useRef(null), [mk, setMk] = useState(null), DUR = 8, words = String(ask.quote || "").split(" ");
  useLayoutEffect(() => { const b = box.current; if (!b) return; const r = b.getBoundingClientRect();
    const ln = [...b.querySelectorAll("line")].map((l) => l.getBoundingClientRect()).find((q) => q.height > r.height * 0.3 && q.width < 3);
    setMk(ln ? { x: (ln.left - r.left) / r.width } : { x: 0.3 }); }, []);
  useEffect(() => { if (t == null) return; if (t >= DUR) { const id = setTimeout(() => setT(null), 700); return () => clearTimeout(id); } const id = setTimeout(() => setT((v) => +(v + 0.1).toFixed(1)), 100); return () => clearTimeout(id); }, [t]);
  const lit = t == null ? words.length : Math.floor((t / DUR) * (words.length + 1)), now = `0:${String(40 + Math.floor(t || 0)).padStart(2, "0")}`, video = f.kind === "Video";
  const body = doc ? doc.body.slice(0, Math.max(0, doc.body.findIndex(([k, v]) => k === "h" && /needs$/i.test(v))) || doc.body.length) : [];
  const ok = () => { dispatchEvent(new CustomEvent("north:file-ok", { detail: { k: f.k } })); onClose(); }, later = () => { dispatchEvent(new CustomEvent("north:file-later", { detail: { k: f.k } })); onClose(); };
  useSayPage({ k: f.k, t: ask.head || ask.l, act: () => { ok(); return ask.said || "Done"; }, aside: () => { later(); return "Not now"; }, close: onClose }); // said to: "do it", "not now", "back"
  const item = (i) => ({ initial: { opacity: 0, y: 8, filter: "blur(4px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.22 + i * 0.05 } } });
  return (
    <div className="fm-need">
      <div className="fm-need-s">
        <motion.p className="fm-need-k" {...item(0)}>{ask.head}</motion.p>
        <motion.blockquote {...item(1)}>{words.map((w, i) => <span key={i} className={i < lit ? "" : "is-dim"}>{w}{i < words.length - 1 ? " " : ""}</span>)}</motion.blockquote>
        {ask.why && <motion.p className="fm-need-why" {...item(2)}>{ask.why}</motion.p>}
        <motion.div className="fm-need-go" {...item(3)}><button type="button" className="fm-need-ok" onClick={ok}>{ask.l}</button><button type="button" className="fm-need-later" onClick={later}>Not now</button></motion.div>
        {doc && <motion.div className="fm-need-doc" {...item(4)}><DocView doc={{ ...doc, body }} noArt /></motion.div>}
      </div>
      <motion.button type="button" ref={box} className={`fm-need-media${t != null ? " is-on" : ""}`} aria-label={t == null ? "Play from 0:40" : "Pause"} onClick={() => video && setT(t == null ? 0 : null)} {...item(1)}>
        {video ? <Wave t={t} /> : hasCoverArt(f.k) ? <CoverArt k={f.k} crop /> : null}
        {video && <span className="fm-need-play">{t == null ? <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2.4v7.2a.5.5 0 0 0 .76.43l5.9-3.6a.5.5 0 0 0 0-.86l-5.9-3.6a.5.5 0 0 0-.76.43Z" fill="currentColor" /></svg>
          : <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true"><rect x="3" y="2.5" width="2" height="7" rx=".5" fill="currentColor" /><rect x="7" y="2.5" width="2" height="7" rx=".5" fill="currentColor" /></svg>}
          <em>{t == null ? "0:40" : now}</em></span>}
      </motion.button>
    </div>);
}
function AskOk({ ask, k, onClose }) {
  const ok = () => { dispatchEvent(new CustomEvent("north:file-ok", { detail: { k } })); onClose(); };
  useSayPage({ k, t: ask.head || ask.l, act: () => { ok(); return ask.said || "Done"; }, aside: () => { dispatchEvent(new CustomEvent("north:file-later", { detail: { k } })); onClose(); return "Not now"; }, close: onClose });
  return <motion.div className="fm-ok" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.45, duration: 0.3, ease: [0.22, 1, 0.36, 1] } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
    <button type="button" className="fm-ok-go" onClick={ok}>{ask.l}</button><button type="button" className="fm-ok-later" onClick={() => { dispatchEvent(new CustomEvent("north:file-later", { detail: { k } })); onClose(); }}>Not now</button></motion.div>;
}
// page: it takes over the page itself (the main panel, beside the sidebar), as a page you went into, not a window over everything
export function FileModal({ f, from, onClose: onClose0, by, startFull, min, ask, page, act, call, job, task, play, view, at0 = 0, onPrev, backTo }) {
  // closing a page that took over: the sidebar unfolds at the very moment the page folds back into its row (one move, not a
  // close, then a slide, then the sidebar)
  const railed = useRef(false), unrail = () => { if (!railed.current) return; railed.current = false; const r = document.documentElement.classList; r.add("side-anim"); r.remove("is-rail"); setTimeout(() => r.remove("side-anim"), 640); };
  // a page hands the page under it back inside its host's turn, unseen (handing it back first re-laid out the whole page under it
  // before the close could even start fading)
  const onClose = () => { if (!page) document.documentElement.classList.remove("fm-paged"); unrail(); onClose0(); };
  const [at, setAt] = useState(at0), [full, setFull] = useState(!!startFull), // the expand button opens it full screen straight away
    [cm, setCm] = useState(null);
  const [, setV] = useState(0); useDocCtl(f, { at, setAt, setFull, setCm, close: onClose, bump: () => setV((v) => v + 1) });
  useDocKeys(full, setFull, onClose, cm, setCm, startFull); // opened full screen from its corner button: Esc closes it
  const W = typeof window !== "undefined" ? window.innerWidth : 1440, H = typeof window !== "undefined" ? window.innerHeight : 900;
  // on North Mobile it fills the phone (its frame, when the phone sits on a desktop page): there's no room for a window
  const phone = typeof document !== "undefined" && document.documentElement.classList.contains("is-mobile") && document.querySelector(".mx"), pr = phone && phone.getBoundingClientRect();
  // a page you go into takes the main panel beside the sidebar (it no longer folds the sidebar: that reflow was the jank); the file takes the whole
  // main panel beside it (as wide as the panel will be once the rail has folded). Closing gives the sidebar back
  const mn = page && !pr && typeof document !== "undefined" && document.querySelector(".main"), mr0 = mn && mn.getBoundingClientRect(), RAIL_W = 64;
  // the sidebar stays where it is: folding it while the page uncovers re-laid out the whole app every frame (the jank on open and close)
  const mr = mr0 && { left: mr0.left, top: mr0.top, width: mr0.width, height: mr0.height };
  useEffect(() => () => document.documentElement.classList.remove("fm-paged"), []);
  const w = Math.min(1040, W - 120), h = Math.min(820, H - 80), to = pr ? { left: pr.left, top: pr.top, width: pr.width, height: pr.height } : mr && !full ? { left: mr.left, top: mr.top, width: mr.width, height: mr.height } : full ? { left: 13, top: 13, width: W - 26, height: H - 26 } : { left: (W - w) / 2, top: (H - h) / 2, width: w, height: h }; // full view keeps the frame's 13px edge
  // on the phone too a file grows out of what you tapped (its picture) into the whole screen, and folds back into it: North's open
  const start = from ? { left: from.left, top: from.top, width: from.width, height: from.height } : { ...to, top: to.top + 20 };
  // a page grows by uncovering, not by resizing: the box sits at its final place and a clip opens from the row you clicked to the
  // whole panel (and closes back to it). Nothing is laid out again on any frame, so it doesn't stutter. While it's open, the page
  // under it stops painting
  const ins = (r) => `inset(${Math.max(0, r.top - to.top)}px ${Math.max(0, to.left + to.width - r.left - r.width)}px ${Math.max(0, to.top + to.height - r.top - r.height)}px ${Math.max(0, r.left - to.left)}px round ${r === to ? 16 : 10}px)`;
  // it grows once what's in it has been laid out and drawn (the page is calm again): a heavy page mounting as it grew stalled the
  // grow, and it landed all at once
  const [go, setGo] = useState(false); useEffect(() => whenCalm(() => setGo(true)), []);
  // something to act on, opened from a conversation (a finished job, a task, a call), is a page over the chat that doesn't move itself:
  // FileHost brings it in through turn() (the one transition), which waits until it has drawn and the page is calm (data-calm, its first
  // heavy frames done while unseen), then it rises from below as it fades, and sinks on Back (shell.html .fm.is-over[data-turn]).
  // It used to slide 360px while its chart and list were still drawing: frames dropped, it froze mid-way for half a second and landed
  // all at once, and closing stuttered the same way (Seth, Dec 21: "the opening and closing of the drawer is not working")
  const still = { style: { left: to.left, top: to.top, width: to.width, height: to.height, borderRadius: 16 }, initial: false, exit: { opacity: 0, transition: { duration: 0 } }, "data-calm": go ? "" : undefined };
  const pageMotion = { style: { left: to.left, top: to.top, width: to.width, height: to.height, borderRadius: 16, "--fm-rgap": `${Math.max(0, W - (to.left + to.width))}px` }, initial: { clipPath: ins(start) }, animate: { clipPath: go ? ins(to) : ins(start) },
    exit: { clipPath: ins(start), opacity: 0, transition: { duration: 0.4, ease: [0.32, 0.72, 0, 1], opacity: { delay: 0.34, duration: 0.06 } } }, transition: { duration: 0.4, ease: [0.32, 0.72, 0, 1] },
    // only once it has finished opening: the close animation completes too, and hiding the page under it then flashed it out for a frame
    onAnimationComplete: (d) => { if (d && d.clipPath === ins(to)) document.documentElement.classList.add("fm-paged"); } };
  const doc = FILE_OF(f.k);
  return (
    <>
      {!(mr && !full) && <motion.div className="fm-veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose} />}
      <motion.div className={`fm hz${mr && !full ? " is-page" : ""}${act ? " is-over" : ""}`} role="dialog" aria-label={f.t} {...(act && mr && !full ? still : mr && !full ? pageMotion : { initial: { ...start, borderRadius: 14 }, animate: { ...to, borderRadius: 16 } })} {...(mr && !full ? {} : { exit: { ...start, opacity: 0, transition: { duration: 0.36, ease: [0.32, 0.72, 0, 1], opacity: { delay: 0.28, duration: 0.08 } } }, transition: { duration: 0.5, ease: [0.32, 0.72, 0, 1] } })}> {/* a page moves with the sidebar: the same .4s on the same curve */}
        {/* a file, a task, a breakdown or a routine wears the hierarchy on its own (the .hz on its root, not the page's html), so the
            page under it keeps its own until it's walked (Seth, Dec 17: "these screens now feel old with blue type everywhere") */}
        {/* laid out at its full size from the first frame, so the box uncovers it as it grows (no empty card, no reflow) */}
        <motion.div className="fm-in" style={{ width: to.width, height: to.height }} onScrollCapture={(e) => { const b = e.target; if (b.classList && b.classList.contains("fm-b")) e.currentTarget.classList.toggle("is-scrolled", b.scrollTop > 8); }} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.08, delay: 0.28 } }}>
          <DocHead f={f} by={by} full={full} setFull={setFull} onClose={onClose} noX={!!act} noFull={!!(act || job || task || play || view)} pageBack={!!(act || job || task || play || view)} onPrev={onPrev} backTo={backTo} lead={view && view.head ? view.head : job && typeof window !== "undefined" && window.__northAgents && window.__northAgents.JobMove ? window.__northAgents.JobMove({ id: job.id }) : null} onComment={act || job || task || play || view ? null : () => setCm(cm ? null : { pick: true })} />
          {/* asked to OK something: you see the exact thing first (the quote, in its words, where it sits), and the OK sits with it */}
          {ask && !(mr && !full) && <AskOk ask={ask} k={f.k} onClose={onClose} />}
          {act ? <div className="fm-b fm-b-need"><div className="sdw-page"><SideWork job={job} task={task} call={call} by={by} onClose={onClose} /></div></div> : task ? <div className="fm-b fm-b-need"><div className="sdw-page"><SideWork task={task} by={by} onClose={onClose} /></div></div> : view ? <div className="fm-b fm-b-need" key={view.id}><ViewPage v={view} /></div> : play ? <div className="fm-b fm-b-need"><PlayPage p={play} /></div> : job ? <div className="fm-b fm-b-need"><JobPage c={job} /></div> : ask && mr && !full ? <div className="fm-b fm-b-need"><NeedDoc f={f} doc={doc} ask={ask} onClose={onClose} /></div> : mr && !full && canPage(doc) ? <div className="fm-b fm-b-need"><FilePage f={f} doc={doc} at={at} setAt={setAt} by={by} /></div> : <div className={`fm-b${doc && doc.slides && !pr ? " is-deck" : ""}${ask ? " has-ok" : ""}`}>{ask && <AskQuote ask={ask} video={f.kind === "Video"} />}<Comments f={doc || f} at={at} cm={cm} setCm={setCm} by={by}>{doc && doc.room ? <AccountView room={ROOMS[doc.room]} renderFile={(k) => <FileCard key={k} f={FILE_OF(k)} />} /> : doc && doc.slides ? (pr ? <DeckStream deck={doc} at0={at0} cm={cm} setCm={setCm} by={by} /> : <DeckView deck={doc} at={at} setAt={setAt} />) : doc && doc.lines ? <TranscriptView doc={doc} min={min} /> : doc ? <DocView doc={doc} /> : null}</Comments></div>}
        </motion.div>
      </motion.div>
    </>
  );
}

// one place every file opens from, over whatever page you're on (the chat included), growing out of what you clicked
export function FileHost({ names }) {
  const [o, setO] = useState(null);
  // a file opened as a page is a page in the panel: closing it, or another page taking its place, is the panel's one transition
  // (turn.js): it fades off and what's next fades in (it used to fold back into its row, its words squeezed over the row's)
  const turnPage = (change, to, ready, over) => turn("panel", { to, change, ready, over });
  // something to act on comes and goes over a conversation through the one transition, over it (turn()'s `over`): the conversation
  // stays drawn and still, the page is drawn unseen and comes in once calm, and on Back only it goes. The phone has its own move
  const overPage = () => typeof document !== "undefined" && !document.documentElement.classList.contains("is-mobile");
  // the conversation's field lets go as a page comes over it: what you type next (K, a word) brings you back to it, never into it unseen
  const openAct = (n) => { const a = document.activeElement; if (a && a.closest && a.closest(".chat-shell")) a.blur(); if (!overPage()) { setO(n); return; } turnPage(() => setO(n), "file", () => !!document.querySelector(".fm.is-over[data-calm]"), true); };
  const oRef = useRef(null); oRef.current = o;
  // closing closes: nothing reopens on its own. A file opened from inside another (the packet from the account's Files)
  // swaps in place in the same panel (no shut and reopen) and keeps a way back, the "← Coastline Brokers" in its header
  const close = () => { const c = oRef.current; if (c && c.act && !c.host && overPage() && document.querySelector(".fm.is-over")) { turnPage(() => setO(null), document.querySelector(".chat-shell.is-full") ? "chat" : "page", null, true); return; } setO(null); };
  const back = () => setO((c) => { if (!c || !c.back) return c; const f = FILE_OF(c.back); return { ...c, f: { ...f, n: f.slides ? f.slides.length : null }, back: null }; });
  useEffect(() => { const h = (e) => { const c = e.detail.job, tk = e.detail.task, cl = e.detail.call && DECISIONS().find((m) => m.k === e.detail.call);
      // inside a conversation a piece of work, a task of yours or a call slides in beside the talk as a file does (Seth, Dec 21: "i
      // prefer that opening in the dock next to it"; "it should all happen in the chat"). Its eyebrow says who and when
      // the button that opened it closes it: the same thing asked for again, while it's open beside the talk, puts it away (Seth, Dec
      // 21: "if were going to open up like that clicking the button should close it")
      const same = (k) => oRef.current && oRef.current.host === e.detail.host && oRef.current.f.k === k;
      // in a conversation it opens over the talk and Back puts it away (Seth, Dec 21: "i prefer it opening up on top and clicking back")
      // something to act on takes the whole chat, its list of conversations too, as a page with one Back (Seth, Dec 21: "if were going
      // to have it take over we just had one back arrow that went over the chat nav")
      if (cl && e.detail.host) { if (same(`call-${cl.k}`)) { close(); return; } openAct({ f: { k: `call-${cl.k}`, t: cl.t, by: cl.who, kind: "Your call", eye: `From ${names(cl.who)} · your call` }, act: true, call: cl.k, from: e.detail.from, host: null, page: true, full: false, t: Date.now(), back: null }); return; }
      const kindOf = (it) => (tk ? (it.task.late ? "Late" : `Due ${it.task.due}`) : "Done");
      const DAY = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday" }, nm = (k) => names(k);
      const eyeOf = (it) => (tk ? `From ${nm(it.face)} · ${it.task.late ? "late" : `due ${DAY[it.task.due] || it.task.due}`}` : `From ${nm(it.face)}`);
      if ((c || tk) && e.detail.host) { const it = c || tk; if (same(it.k)) { close(); return; } openAct({ f: { k: it.k, t: it.t, by: it.face, kind: kindOf(it), eye: eyeOf(it) }, act: true, job: c || null, task: tk || null, from: e.detail.from, host: null, page: true, full: false, t: Date.now(), back: null }); return; }
      // a task opened from a page (Your Day's Open) is its own page, grown out of its row
      if (tk) { setO({ f: { k: tk.k, t: tk.t, by: tk.face, kind: kindOf(tk), eye: eyeOf(tk) }, task: tk, page: true, from: e.detail.from, host: null, full: false, t: Date.now(), back: null }); return; }
      if (c) { setO({ f: { k: c.k, t: c.t, by: c.face, kind: "Task" }, job: c, page: true, from: e.detail.from, host: null, full: false, t: Date.now(), back: null }); return; }
      // a page opened from inside a page (a deal from its stage's list) swaps in place and keeps the way back to it
      const vw = e.detail.view; if (vw) { const under = pageUnder(); const put = () => setO((c) => { const inV = c && c.view && !c.host; return { f: { k: `view-${vw.id}`, t: vw.t, by: "north", kind: vw.kind || "Breakdown", eye: vw.eye ?? null }, view: vw, under: inV ? c.under : under, page: true, from: inV ? c.from : e.detail.from, host: null, full: false, t: inV ? c.t : Date.now(), back: null, prev: inV ? c : null }; });
        if (oRef.current && oRef.current.view && !oRef.current.host) turnPage(put, "file"); else put(); return; }
      const pl = e.detail.play; if (pl) { setO({ f: { k: `play-${pl.id}`, t: pl.goal, by: "north", kind: "Role-play" }, play: pl, page: true, from: e.detail.from, host: null, full: false, t: Date.now(), back: null }); return; }
      const f = FILE_OF(e.detail.k); if (!f) return; const host = e.detail.host || null;
      setO((c) => { const same = c && host && c.host === host;
        return { f: { ...f, n: f.slides ? f.slides.length : null }, min: e.detail.min, ask: e.detail.ask || null, page: !!e.detail.page, at: e.detail.at || 0, from: e.detail.from, host, full: same ? c.full : !!e.detail.full, t: same ? c.t : Date.now(), back: same && c.f.k !== f.k ? c.f.k : null }; }); };
    addEventListener("north:file", h); return () => removeEventListener("north:file", h); }, []);
  // the page you're acting on, said to whatever lists it (the plan's Needs your eyes shows its row as the open one, and checks it off
  // only once the page has gone)
  const actOn = o && o.act ? o.f.k : null;
  useEffect(() => { dispatchEvent(new CustomEvent("north:act", { detail: actOn })); }, [actOn]);
  // a breakdown switched in place (another week picked on its chart) renames its page
  useEffect(() => { const h = (e) => setO((c) => (c && c.view ? { ...c, f: { ...c.f, t: e.detail } } : c)); addEventListener("north:view-title", h); return () => removeEventListener("north:view-title", h); }, []);
  // a conversation moving on (another thread, no account) folds its account away; a file someone opened stays
  // asking North over a finished job (the sidebar's Ask North, K, typing): it goes the way Back does, and the conversation under it takes
  // the words (chat.jsx api.here)
  useEffect(() => { const h = () => { const c = oRef.current; if (c && c.act && !c.host) close(); }; addEventListener("north:over-back", h); return () => removeEventListener("north:over-back", h); });
  useEffect(() => { const h = (e) => setO((c) => (c && c.host === e.detail.host && (!e.detail.onlyRoom || c.f.room) ? null : c)); addEventListener("north:file-close", h); return () => removeEventListener("north:file-close", h); }, []);
  // the conversation it was opened from may close under it (Esc on Home, the chat shutting): then the file goes too
  useEffect(() => { if (!o || !o.host) return; const id = setInterval(() => { if (!o.host.isConnected) setO(null); }, 300); return () => clearInterval(id); }, [o]);
  if (typeof document === "undefined") return null;
  return <>
    <AnimatePresence>{o && o.host && <SideDoc key={o.t} f={o.f} job={o.job} task={o.task} call={o.call} from={o.from} host={o.host} full0={o.full} min={o.min} by={names(o.f.by)} onClose={close} back={o.back} onBack={back} />}</AnimatePresence>
    {createPortal(<AnimatePresence>{o && !o.host && <FileModal key={o.t} f={o.f} act={!!o.act} call={o.call} job={o.job} task={o.task} play={o.play} view={o.view} backTo={o.view ? (o.prev ? o.prev.f.t : o.under) : null} onPrev={o.prev ? () => turnPage(() => setO(o.prev), "file") : null} at0={o.at} from={o.from} min={o.min} ask={o.ask} startFull={o.full} page={o.page} by={names(o.f.by)} onClose={() => (o.act ? close() : o.page ? turnPage(() => { document.documentElement.classList.remove("fm-paged"); setO(null); }, "page") : setO(null))} />}</AnimatePresence>, document.body)}
  </>;
}
