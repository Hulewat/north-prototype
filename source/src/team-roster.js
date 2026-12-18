import { HEAVY } from "./heavy.js";
// Who is on each team at Fello's size today (about 130 people). The leads are the prototype's own people; everyone else is a sample
// name with a real-shaped role, so the header's team menu holds a team's true headcount. Engineering fills this from the HR system.
const FIRST = ["Ava", "Marcus", "Priya", "Dev", "Hannah", "Omar", "Grace", "Leo", "Nina", "Tyler", "Mei", "Andre", "Sofia", "Ben", "Rosa", "Kai", "Elena", "Jamal", "Chloe", "Ravi",
  "Maya", "Noah", "Isla", "Diego", "Tess", "Owen", "Lena", "Sami", "Jade", "Felix", "Nora", "Theo", "Ana", "Cole", "Zara", "Ivan", "Ruth", "Eli", "Mila", "Jon", "Yuki", "Ezra",
  "Lucy", "Amir", "Kate", "Hugo", "Bea", "Raj", "Ines", "Wes", "Lila", "Sean", "Vera", "Tom", "Aisha", "Max", "June", "Luis", "Ida", "Paolo"];
const LAST = ["Chen", "Okafor", "Patel", "Rivera", "Kim", "Haddad", "Nguyen", "Brooks", "Silva", "Moreno", "Walsh", "Ito", "Grant", "Novak", "Reyes", "Shah", "Lund", "Ortiz",
  "Price", "Adeyemi", "Fischer", "Costa", "Hayes", "Jain", "Murphy", "Sato", "Bauer", "Diaz", "Ellis", "Khan", "Lopez", "Mendes", "Park", "Quinn", "Ross", "Tan", "Vega", "Ward"];
let n = 0;
const nm = () => { const k = n++; return HEAVY && k % 5 === 0 ? ["Alexandra Montgomery-Vanderbilt", "Maximilian Okonkwo-Fairweather", "Anastasia Papadopoulou-Reyes"][(k / 5) % 3] : `${FIRST[(k * 7) % FIRST.length]} ${LAST[(k * 11) % LAST.length]}`; }; // ?heavy: every fifth name the longest a real roster has
const many = (count, role) => Array.from({ length: count }, () => ({ n: nm(), role }));
// [lead keys with their role on this team], then everyone else
export const ROSTER = {
  Sales: { leads: [["heather", "VP Sales"], ["caleb", "SDR manager"], ["sam", "Account executive · New Business"]],
    rest: [...many(13, "Account executive · New Business"), ...many(5, "Account executive · Expansion"), ...many(9, "SDR · Outbound"), ...many(3, "Sales engineer"), ...many(2, "Sales enablement")] },
  Marketing: { leads: [["lisa", "Owns the numbers"], ["paul", "Owns PMM"]],
    rest: [...many(2, "Demand generation"), ...many(1, "Events"), ...many(2, "Content"), ...many(1, "Lifecycle and email"), ...many(1, "Paid media"), ...many(1, "Marketing ops"), ...many(2, "Brand design")] },
  Onboarding: { leads: [],
    rest: [...many(1, "Head of onboarding"), ...many(9, "Onboarding specialist"), ...many(3, "Implementation engineer"), ...many(1, "Training")] },
  "Customer Value": { leads: [["jordan", "Customer success · SMB"]],
    rest: [...many(1, "Renewals lead"), ...many(11, "Customer success manager"), ...many(4, "Support"), ...many(2, "Renewals")] },
  RevOps: { leads: [], rest: [...many(1, "Head of RevOps"), ...many(2, "HubSpot admin"), ...many(2, "Revenue analyst")] },
  "Product & Eng": { leads: [["dustin", "Owns the numbers"]],
    rest: [...many(6, "Product manager"), ...many(4, "Product designer"), ...many(24, "Engineer"), ...many(3, "Data engineer"), ...many(3, "QA")] },
};
export const headcount = (dept) => { const r = ROSTER[dept]; return r ? r.leads.length + r.rest.length : 0; };
