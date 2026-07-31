import type {
  Album,
  AlumniProfile,
  AssociationStats,
  Campaign,
  Committee,
  Election,
  EventItem,
  FeedPost,
  FinancialSummary,
  JobPost,
  LedgerEntry,
  NewsItem,
  ResourceFile,
  Role,
  Transaction,
  User,
  VerificationRequest,
} from "./types";

/**
 * Seeded demo content used as a graceful fallback until the Express API is live.
 * Every screen reads through the typed API client first (see lib/api.ts).
 */

const baseUser: Omit<User, "id" | "fullName" | "email" | "role" | "memberId"> = {
  phone: "01711223344",
  sscBatch: 2009,
  profession: "Software Engineer",
  organization: "Brain Station 23",
  location: "Dhaka, Bangladesh",
  bio: "Batch of 2009. Section B. Still owes the library a copy of Feluda.",
  directoryVisible: true,
  membershipStatus: "active",
  membershipExpiresAt: "2027-01-31",
  createdAt: "2023-04-11",
};

export const demoUsers: Record<Role, User> = {
  member: {
    ...baseUser,
    id: "u-1",
    fullName: "Tanvir Ahmed",
    email: "tanvir@example.com",
    role: "member",
    memberId: "RZSAA-2009-0431",
  },
  moderator: {
    ...baseUser,
    id: "u-2",
    fullName: "Nusrat Jahan",
    email: "nusrat@example.com",
    role: "moderator",
    memberId: "RZSAA-2012-0118",
    sscBatch: 2012,
    profession: "Journalist",
  },
  committee_admin: {
    ...baseUser,
    id: "u-3",
    fullName: "Rezaul Karim",
    email: "rezaul@example.com",
    role: "committee_admin",
    memberId: "RZSAA-1998-0022",
    sscBatch: 1998,
    profession: "Chartered Accountant",
  },
  super_admin: {
    ...baseUser,
    id: "u-4",
    fullName: "Dr. Abdul Momin",
    email: "momin@example.com",
    role: "super_admin",
    memberId: "RZSAA-1985-0001",
    sscBatch: 1985,
    profession: "Professor of Physics",
  },
};

export const demoStats: AssociationStats = {
  totalMembers: 4287,
  activeMembers: 3164,
  fundBalance: 8_642_500,
  batchesRepresented: 68,
};

const professions = [
  "Software Engineer",
  "Physician",
  "Civil Servant",
  "Banker",
  "Teacher",
  "Advocate",
  "Agronomist",
  "Architect",
  "Entrepreneur",
  "Army Officer",
];
const locations = [
  "Rangpur, Bangladesh",
  "Dhaka, Bangladesh",
  "Chattogram, Bangladesh",
  "Sylhet, Bangladesh",
  "Toronto, Canada",
  "Kuala Lumpur, Malaysia",
  "London, UK",
  "Melbourne, Australia",
];
const firstNames = [
  "Tanvir",
  "Shahriar",
  "Mahmudul",
  "Faisal",
  "Rakibul",
  "Imtiaz",
  "Sabbir",
  "Anisur",
  "Kamrul",
  "Zahid",
  "Nayeem",
  "Ashraful",
];
const lastNames = ["Ahmed", "Hossain", "Islam", "Rahman", "Chowdhury", "Karim", "Sarker", "Mia"];

export const demoDirectory: AlumniProfile[] = Array.from({ length: 60 }, (_, i) => {
  const batch = 1972 + ((i * 7) % 52);
  return {
    id: `a-${i}`,
    fullName: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
    sscBatch: batch,
    profession: professions[i % professions.length],
    organization: i % 3 === 0 ? "Government of Bangladesh" : "Private Sector",
    location: locations[i % locations.length],
    memberId: `RZSAA-${batch}-${String(100 + i).padStart(4, "0")}`,
  };
});

const positionsList = [
  "President",
  "Senior Vice President",
  "General Secretary",
  "Joint Secretary",
  "Treasurer",
  "Organising Secretary",
  "Cultural Secretary",
  "Sports Secretary",
  "Executive Member",
];

export const demoCommittee: Committee = {
  id: "c-2025",
  termLabel: "2025 – 2027",
  isCurrent: true,
  members: positionsList.map((position, i) => ({
    id: `cm-${i}`,
    fullName: `${firstNames[(i + 3) % firstNames.length]} ${lastNames[(i + 2) % lastNames.length]}`,
    position,
    sscBatch: 1984 + i * 3,
    termStart: "2025-02-01",
    termEnd: "2027-01-31",
  })),
};

export const demoCommitteeArchive: Committee[] = ["2023 – 2025", "2021 – 2023", "2019 – 2021"].map(
  (termLabel, idx) => ({
    id: `c-${idx}`,
    termLabel,
    isCurrent: false,
    members: positionsList.slice(0, 6).map((position, i) => ({
      id: `cm-${idx}-${i}`,
      fullName: `${firstNames[(i + idx) % firstNames.length]} ${lastNames[(i + idx) % lastNames.length]}`,
      position,
      sscBatch: 1980 + i * 4,
      termStart: `${2019 + idx * 2}-02-01`,
      termEnd: `${2021 + idx * 2}-01-31`,
    })),
  }),
);

const votingOpensAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 12).toISOString();

export const demoElection: Election = {
  id: "e-2027",
  title: "Executive Committee Election 2027–2029",
  status: "nomination_open",
  nominationOpensAt: "2026-07-01",
  nominationClosesAt: "2026-08-15",
  votingOpensAt,
  votingClosesAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(),
  eligibleVoters: 3164,
  votesCast: 0,
  positions: [
    { id: "p-1", title: "President", seats: 1, nominationFee: 15000 },
    { id: "p-2", title: "General Secretary", seats: 1, nominationFee: 12000 },
    { id: "p-3", title: "Treasurer", seats: 1, nominationFee: 10000 },
    { id: "p-4", title: "Executive Member", seats: 7, nominationFee: 5000 },
  ],
  candidates: [
    {
      id: "cand-1",
      positionId: "p-1",
      fullName: "Rezaul Karim",
      sscBatch: 1998,
      status: "approved",
      votes: 1284,
      manifesto:
        "A three-year plan to endow a permanent scholarship fund for 100 students each year, publish quarterly audited accounts, and rebuild the school science laboratory with alumni contributions.",
    },
    {
      id: "cand-2",
      positionId: "p-1",
      fullName: "Shahriar Hossain",
      sscBatch: 1994,
      status: "approved",
      votes: 1041,
      manifesto:
        "Focus on regional chapters — Dhaka, Chattogram and overseas — so members outside Rangpur can participate. Digital-first membership and a transparent, member-auditable ledger.",
    },
    {
      id: "cand-3",
      positionId: "p-2",
      fullName: "Mahmudul Islam",
      sscBatch: 2002,
      status: "approved",
      votes: 1533,
      manifesto:
        "Modernise the secretariat: online notices, published minutes within 72 hours of every meeting, and an annual general meeting streamed for members abroad.",
    },
    {
      id: "cand-4",
      positionId: "p-3",
      fullName: "Nusrat Jahan",
      sscBatch: 2012,
      status: "approved",
      votes: 1712,
      manifesto:
        "Every taka in, every taka out, published with receipts. Independent audit each year and a public reserve target of BDT 1 crore by 2029.",
    },
    {
      id: "cand-5",
      positionId: "p-4",
      fullName: "Faisal Rahman",
      sscBatch: 2007,
      status: "pending",
      manifesto:
        "Organise the annual reunion and revive inter-batch football. Build a mentorship pipeline connecting current students with alumni professionals.",
    },
  ],
};

export const demoFinance: FinancialSummary = {
  totalIncome: 12_480_000,
  totalExpense: 3_837_500,
  balance: 8_642_500,
  updatedAt: "2026-07-28",
  reportUrl: "#",
  incomeBySource: [
    { source: "membership_fee", amount: 6_120_000 },
    { source: "donation", amount: 4_460_000 },
    { source: "nomination_fee", amount: 1_150_000 },
    { source: "event_fee", amount: 750_000 },
  ],
};

export const demoLedger: LedgerEntry[] = [
  {
    id: "l-1",
    date: "2026-07-24",
    type: "expense",
    category: "Scholarship",
    description: "Merit scholarship disbursement — 40 students, Class IX–X",
    amount: 800_000,
    receiptUrl: "#",
  },
  {
    id: "l-2",
    date: "2026-07-18",
    type: "income",
    category: "donation",
    description: "Donation — Batch 1994 reunion collection",
    amount: 1_250_000,
  },
  {
    id: "l-3",
    date: "2026-07-11",
    type: "expense",
    category: "Infrastructure",
    description: "Science laboratory equipment (phase 1) — invoice #4471",
    amount: 1_120_000,
    receiptUrl: "#",
  },
  {
    id: "l-4",
    date: "2026-07-02",
    type: "income",
    category: "membership_fee",
    description: "Membership fees collected — June 2026 (312 members)",
    amount: 624_000,
  },
  {
    id: "l-5",
    date: "2026-06-27",
    type: "expense",
    category: "Administration",
    description: "Office rent and utilities — Q2 2026",
    amount: 187_500,
    receiptUrl: "#",
  },
  {
    id: "l-6",
    date: "2026-06-15",
    type: "income",
    category: "nomination_fee",
    description: "Nomination fees — Election 2027 (first tranche)",
    amount: 415_000,
  },
  {
    id: "l-7",
    date: "2026-06-04",
    type: "expense",
    category: "Welfare",
    description: "Medical assistance grant — two retired teachers",
    amount: 230_000,
    receiptUrl: "#",
  },
  {
    id: "l-8",
    date: "2026-05-22",
    type: "income",
    category: "event_fee",
    description: "Grand Reunion 2026 — delegate registrations",
    amount: 750_000,
  },
];

export const demoEvents: EventItem[] = [
  {
    id: "ev-1",
    slug: "grand-reunion-2027",
    title: "Grand Reunion 2027 — 195 Years of Rangpur Zilla School",
    startsAt: "2027-01-08T09:00:00+06:00",
    endsAt: "2027-01-09T21:00:00+06:00",
    venue: "School Grounds, Rangpur",
    description:
      "Two days of batch tents, a memorial ceremony for departed teachers, cultural night, and the formal handover of the new science laboratory to the school.",
    fee: 2500,
    capacity: 3000,
    rsvpCount: 1874,
    isPast: false,
  },
  {
    id: "ev-2",
    slug: "annual-general-meeting-2026",
    title: "Annual General Meeting 2026",
    startsAt: "2026-09-19T10:00:00+06:00",
    venue: "RZS Auditorium, Rangpur",
    description:
      "Presentation of the audited accounts, the executive committee's report, and open floor for member resolutions. Streamed live for overseas members.",
    fee: 0,
    rsvpCount: 421,
    isPast: false,
  },
  {
    id: "ev-3",
    slug: "career-clinic-dhaka",
    title: "Career Clinic — Dhaka Chapter",
    startsAt: "2026-08-22T15:00:00+06:00",
    venue: "Gulshan Club, Dhaka",
    description:
      "Alumni mentors from medicine, engineering, civil service and business sit with recent graduates for one-to-one guidance.",
    fee: 500,
    capacity: 120,
    rsvpCount: 98,
    isPast: false,
  },
  {
    id: "ev-4",
    slug: "iftar-mahfil-2026",
    title: "Iftar Mahfil & Doa Mahfil 2026",
    startsAt: "2026-03-14T17:30:00+06:00",
    venue: "Rangpur Town Hall",
    description:
      "Over 900 alumni and their families gathered for iftar and prayers for departed members of the association.",
    fee: 800,
    rsvpCount: 912,
    isPast: true,
  },
  {
    id: "ev-5",
    slug: "inter-batch-football-2025",
    title: "Inter-Batch Football Championship 2025",
    startsAt: "2025-12-05T08:00:00+06:00",
    venue: "School Playground, Rangpur",
    description:
      "Sixteen batch teams competed over three weekends. Batch 2004 lifted the trophy after a penalty shootout.",
    fee: 0,
    rsvpCount: 640,
    isPast: true,
  },
];

export const demoNews: NewsItem[] = [
  {
    id: "n-1",
    slug: "science-lab-phase-one-complete",
    title: "Alumni-funded science laboratory completes phase one",
    excerpt:
      "The first tranche of BDT 11.2 lakh has been spent on equipment for the physics and chemistry laboratories.",
    body: "The association's infrastructure sub-committee has confirmed that phase one of the science laboratory renovation is complete. Equipment for the physics and chemistry laboratories — including 24 workbenches, fume hoods and a full set of optics kits — was handed over to the headmaster on 11 July 2026.\n\nFunding came entirely from the alumni development fund, with the largest single contribution from the Batch of 1994 reunion collection. All invoices and receipts are published in the public ledger on the Financial Transparency page.\n\nPhase two, covering the biology laboratory and a computer lab refresh, will begin after the Annual General Meeting subject to member approval.",
    publishedAt: "2026-07-14",
    author: "Infrastructure Sub-Committee",
  },
  {
    id: "n-2",
    slug: "election-2027-schedule-announced",
    title: "Election 2027–2029: nomination schedule announced",
    excerpt:
      "Nominations open 1 July and close 15 August. Voting will be conducted online for all active members.",
    body: "The election commission has published the schedule for the 2027–2029 executive committee election. Nominations opened on 1 July 2026 and will close on 15 August 2026.\n\nOnly members whose subscription is active on the record date are eligible to vote or file candidacy. Nomination fees are fixed per position and are non-refundable; they are recorded as income in the public ledger.\n\nVoting will be conducted online, one vote per position per member, with results published on this website immediately after the count closes.",
    publishedAt: "2026-06-28",
    author: "Election Commission",
  },
  {
    id: "n-3",
    slug: "scholarship-2026-recipients",
    title: "Forty students receive the 2026 merit scholarship",
    excerpt:
      "BDT 8 lakh disbursed to forty students of Class IX and X selected on merit and need.",
    body: "Forty current students of Rangpur Zilla School received the association's merit scholarship for 2026 at a ceremony held in the school auditorium on 24 July.\n\nRecipients were selected by a panel of three teachers and two alumni representatives on a combination of academic merit and financial need. Each scholarship covers the full year's tuition, examination fees and a book allowance.",
    publishedAt: "2026-07-25",
    author: "Scholarship Committee",
  },
];

export const demoFeed: FeedPost[] = [
  {
    id: "f-1",
    authorName: "Imtiaz Chowdhury",
    authorBatch: 1996,
    isAnonymous: false,
    category: "memories",
    body: "Found my old school ID card while clearing out my father's almirah in Rangpur. 1996, Section A, roll 17. Does anyone remember Hafiz sir's geography classes and the map he drew freehand on the board in under two minutes?",
    createdAt: "2026-07-27T09:12:00+06:00",
    reactions: 143,
    comments: [
      {
        id: "fc-1",
        authorName: "Sabbir Karim",
        isAnonymous: false,
        body: "Freehand Bangladesh with every district border. Nobody believed us when we told other schools.",
        createdAt: "2026-07-27T10:02:00+06:00",
      },
      {
        id: "fc-2",
        authorName: "Anonymous Alum",
        isAnonymous: true,
        body: "He caught me passing notes and made me draw the map instead. Best punishment I ever got.",
        createdAt: "2026-07-27T11:40:00+06:00",
      },
    ],
  },
  {
    id: "f-2",
    authorName: "Anonymous Alum",
    isAnonymous: true,
    category: "help",
    body: "A junior from batch 2019 is struggling with medical college admission costs. His family cannot cover the hostel deposit. Is there a welfare fund process for current-year cases, or should this go through a campaign?",
    createdAt: "2026-07-26T20:30:00+06:00",
    reactions: 87,
    comments: [
      {
        id: "fc-3",
        authorName: "Rezaul Karim",
        isAnonymous: false,
        body: "Please email the welfare sub-committee with details. We have a standing allocation for exactly this and it does not need a public campaign.",
        createdAt: "2026-07-26T21:15:00+06:00",
      },
    ],
  },
  {
    id: "f-3",
    authorName: "Nusrat Jahan",
    authorBatch: 2012,
    isAnonymous: false,
    category: "announcement",
    body: "June accounts are up on the transparency page, including receipts for the lab equipment invoice. If any line item is unclear, reply here and I will explain it publicly rather than over DM.",
    createdAt: "2026-07-24T14:05:00+06:00",
    reactions: 210,
    comments: [],
  },
  {
    id: "f-4",
    authorName: "Kamrul Sarker",
    authorBatch: 2004,
    isAnonymous: false,
    category: "career",
    body: "We are hiring two junior civil engineers in Rangpur. Preference to RZS alumni, but the bar stays the same for everyone. Posting it on the job board too.",
    createdAt: "2026-07-22T08:45:00+06:00",
    reactions: 64,
    comments: [],
  },
];

export const demoAlbums: Album[] = [
  {
    id: "al-1",
    slug: "grand-reunion-2026",
    title: "Grand Reunion 2026",
    year: 2026,
    coverUrl: "",
    items: Array.from({ length: 9 }, (_, i) => ({
      id: `al-1-${i}`,
      url: "",
      type: i === 3 ? ("video" as const) : ("photo" as const),
      caption: ["Batch tents at dawn", "Memorial ceremony", "Cultural night", "Reunion highlights reel"][i % 4],
    })),
  },
  {
    id: "al-2",
    slug: "school-heritage",
    title: "Heritage of the School",
    year: 2024,
    coverUrl: "",
    items: Array.from({ length: 6 }, (_, i) => ({
      id: `al-2-${i}`,
      url: "",
      type: "photo" as const,
      caption: ["The old red building", "Assembly ground", "Library interior", "The pond", "Main gate", "Boarding house"][i],
    })),
  },
  {
    id: "al-3",
    slug: "inter-batch-football-2025",
    title: "Inter-Batch Football 2025",
    year: 2025,
    coverUrl: "",
    items: Array.from({ length: 7 }, (_, i) => ({
      id: `al-3-${i}`,
      url: "",
      type: "photo" as const,
      caption: `Match day ${i + 1}`,
    })),
  },
];

export const demoResources: ResourceFile[] = [
  {
    id: "r-1",
    title: "Association Constitution (amended 2024)",
    category: "notice",
    fileUrl: "#",
    sizeKb: 842,
    updatedAt: "2024-11-02",
  },
  {
    id: "r-2",
    title: "Membership Application Form",
    category: "form",
    fileUrl: "#",
    sizeKb: 216,
    updatedAt: "2026-01-15",
  },
  {
    id: "r-3",
    title: "Nomination Form — Election 2027",
    category: "form",
    fileUrl: "#",
    sizeKb: 198,
    updatedAt: "2026-07-01",
  },
  {
    id: "r-4",
    title: "Audited Financial Report FY 2025–26",
    category: "report",
    fileUrl: "#",
    sizeKb: 3120,
    updatedAt: "2026-06-30",
  },
  {
    id: "r-5",
    title: "SSC Syllabus Archive 1990–2005",
    category: "syllabus",
    fileUrl: "#",
    sizeKb: 5480,
    updatedAt: "2023-08-19",
  },
  {
    id: "r-6",
    title: "Notice: Annual General Meeting 2026",
    category: "notice",
    fileUrl: "#",
    sizeKb: 124,
    updatedAt: "2026-07-20",
  },
];

export const demoCampaigns: Campaign[] = [
  {
    id: "cp-1",
    slug: "science-lab-phase-two",
    title: "Science Laboratory — Phase Two",
    summary:
      "Equip the biology laboratory and refresh the computer lab with 30 workstations for students of Class VI to X.",
    goal: 4_500_000,
    raised: 2_780_000,
    donors: 412,
    endsAt: "2026-12-31",
  },
  {
    id: "cp-2",
    slug: "endowed-scholarship-fund",
    title: "Endowed Scholarship Fund",
    summary:
      "A permanent endowment so that one hundred students receive full tuition every year, funded from returns rather than annual collection.",
    goal: 20_000_000,
    raised: 7_640_000,
    donors: 903,
    endsAt: "2028-01-31",
  },
  {
    id: "cp-3",
    slug: "teachers-welfare-fund",
    title: "Retired Teachers' Welfare Fund",
    summary:
      "Medical and living support for retired teachers of Rangpur Zilla School who taught for at least ten years.",
    goal: 3_000_000,
    raised: 2_910_000,
    donors: 587,
    endsAt: "2026-10-15",
  },
];

export const demoJobs: JobPost[] = [
  {
    id: "j-1",
    title: "Junior Civil Engineer (2 posts)",
    company: "Sarker Construction Ltd.",
    location: "Rangpur, Bangladesh",
    type: "full_time",
    postedBy: "Kamrul Sarker",
    postedByBatch: 2004,
    postedAt: "2026-07-22",
    description:
      "Site supervision for residential projects in Rangpur division. B.Sc in Civil Engineering, 0–2 years experience. RZS alumni encouraged to apply; selection is on merit.",
    applyUrl: "#",
  },
  {
    id: "j-2",
    title: "Mentorship: Medical College Admission",
    company: "Personal offer",
    location: "Online",
    type: "mentorship",
    postedBy: "Dr. Anisur Rahman",
    postedByBatch: 1999,
    postedAt: "2026-07-18",
    description:
      "I can mentor up to five HSC candidates through the medical admission process — study planning, question patterns and interview preparation. Two evenings a week, free of cost.",
  },
  {
    id: "j-3",
    title: "Software Engineering Intern",
    company: "Brain Station 23",
    location: "Dhaka, Bangladesh",
    type: "internship",
    postedBy: "Tanvir Ahmed",
    postedByBatch: 2009,
    postedAt: "2026-07-10",
    description:
      "Six-month paid internship on a React and .NET product team. Final-year CSE students preferred. Remote-friendly for candidates still based in Rangpur.",
    applyUrl: "#",
  },
  {
    id: "j-4",
    title: "Agriculture Officer",
    company: "Department of Agricultural Extension",
    location: "Rangpur Division",
    type: "full_time",
    postedBy: "Ashraful Islam",
    postedByBatch: 1993,
    postedAt: "2026-07-02",
    description:
      "Government circular shared for the benefit of members. Application through the official portal; deadline 20 August 2026.",
    applyUrl: "#",
  },
];

export const demoTransactions: Transaction[] = [
  {
    id: "t-1",
    date: "2026-02-01",
    purpose: "renewal",
    amount: 2000,
    status: "paid",
    reference: "SSL-2026-889231",
  },
  {
    id: "t-2",
    date: "2026-01-08",
    purpose: "event",
    amount: 2500,
    status: "paid",
    reference: "SSL-2026-771044",
  },
  {
    id: "t-3",
    date: "2025-11-19",
    purpose: "donation",
    amount: 10000,
    status: "paid",
    reference: "SSL-2025-664120",
  },
  {
    id: "t-4",
    date: "2025-02-03",
    purpose: "renewal",
    amount: 2000,
    status: "paid",
    reference: "SSL-2025-110938",
  },
];

export const demoVerifications: VerificationRequest[] = [
  {
    id: "v-1",
    fullName: "Rakibul Hasan",
    email: "rakibul@example.com",
    sscBatch: 2014,
    documentUrl: "#",
    submittedAt: "2026-07-28",
    status: "pending",
  },
  {
    id: "v-2",
    fullName: "Zahid Mia",
    email: "zahid@example.com",
    sscBatch: 1991,
    documentUrl: "#",
    submittedAt: "2026-07-27",
    status: "pending",
  },
  {
    id: "v-3",
    fullName: "Nayeem Hossain",
    email: "nayeem@example.com",
    sscBatch: 2018,
    documentUrl: "#",
    submittedAt: "2026-07-26",
    status: "pending",
  },
];

export const demoFeedList = demoFeed;
