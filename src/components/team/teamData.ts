// Team page content. Edit this file to change names, bios, tags, links or add a photo.
// To use a headshot: put the image in /public/team/ and set `photo: "/team/sayid.jpg"`.
// The monogram (initials) shows whenever `photo` is empty.

export type TeamLink = { kind: "linkedin" | "x" | "crunchbase"; href: string; label: string };

export type TeamMember = {
  initials: string;
  name: string;
  role: string; // shown in mono caps
  bio: string;
  tags: string[];
  founder?: boolean; // shown in the founders section instead of the carousel
  photo?: string;
  cardPhoto?: string; // portrait crop used by the carousel (falls back to photo)
  links: TeamLink[];
};

export const TEAM: TeamMember[] = [
  {
    initials: "SM",
    name: "Sayid M.",
    role: "FOUNDER & CEO",
    founder: true,
    photo: "/team/sayid.jpg",
    bio: "Sayid is breaking risk out of the silos of traditional banks. Dexetera extends the major contracts that run global finance into a permissionless, on-chain marketplace where anyone can price and hedge any measurable risk, from El Niño to GPU rental rates. He leads the engineering behind the platform. Before Dexetera he founded GPlay Studios, a play-to-earn blockchain game studio, and built Web3 commerce infrastructure and Ethereum smart contracts as a full-stack engineer at Mueshi Global. He is also an eMerge Americas Hackathon winner.",
    tags: ["eMerge Americas", "GPlay Studios", "Mueshi Global"],
    links: [
      { kind: "linkedin", href: "https://www.linkedin.com/in/sayiddexetera", label: "Sayid M. on LinkedIn" },
      { kind: "x", href: "https://x.com/dexeteralabs", label: "Dexetera on X" },
    ],
  },
  {
    initials: "TC",
    name: "Terry C.",
    role: "CHIEF GROWTH OFFICER",
    photo: "/team/terry.jpg",
    bio: "Terry has spent more than twenty years selling weather data to the businesses that live and die by it. He was Vice President of Business Development at The Weather Company, then a business unit executive at IBM after it bought the company. He went on to lead North American sales at Meteomatics and catastrophe model sales to insurers and reinsurers at CoreLogic. He runs 3Cweather and 3Cclimate, which help companies in energy, agriculture and real estate manage weather risk. At Dexetera he leads growth, bringing the platform to the weather desks, insurers and businesses that carry this risk.",
    tags: ["The Weather Company", "IBM", "CoreLogic", "3Cclimate"],
    links: [
      { kind: "linkedin", href: "https://www.linkedin.com/in/tcasey44/", label: "Terry Casey on LinkedIn" },
    ],
  },
  {
    initials: "MB",
    name: "Marc B.",
    role: "CO-FOUNDER",
    founder: true,
    photo: "/team/marc.jpg",
    bio: "Marc has spent nearly three decades turning new technology into Miami companies. He built Digiport, an early data center and hosting provider, launched the Incubate Miami accelerator in 2009, and co-founded Itopia and the boat rental marketplace Boatsetter. Today he is founder and CEO of Blackdove, the digital art platform, and Media Distribution Exchange. A Penn economics graduate and CPA, as co-founder he brings an operator's discipline to Dexetera.",
    tags: ["Blackdove", "MDX", "Boatsetter", "Itopia", "Incubate Miami"],
    links: [
      { kind: "linkedin", href: "https://www.linkedin.com/in/marcbillings", label: "Marc Billings on LinkedIn" },
    ],
  },
  {
    initials: "RN",
    name: "Rodrigo N.",
    role: "ADVISOR",
    photo: "/team/rodrigo.svg",
    bio: "Rodrigo is Senior Vice President and Head of International Trading at StoneX in Miami, where he oversees commodities trading. Before that he spent fifteen years at Cargill, where he led price risk solutions and sold hedges to growers, exporters and food companies across Latin America. At Dexetera he advises on agricultural hedging and opens doors to the hedgers who would use these markets.",
    tags: ["StoneX", "Cargill", "Agricultural hedging"],
    links: [
      { kind: "linkedin", href: "https://www.linkedin.com/in/rodrigo-navarro-1a11352a/", label: "Rodrigo Navarro on LinkedIn" },
    ],
  },
  {
    initials: "CH",
    name: "Cyril H.",
    role: "INVESTOR",
    photo: "/team/cyril-wide.jpg",
    cardPhoto: "/team/cyril.jpg",
    bio: "Cyril helped invent how the internet knows where you are. He founded InfoSplit in 1999, patented core IP geolocation technology still used across the web, and sold the company to Quova in 2004. He went on to build Navizon, one of the first systems to locate phones from Wi-Fi and cell signals rather than GPS, and led Dexetera's friends and family round.",
    tags: ["InfoSplit", "Navizon"],
    links: [
      { kind: "crunchbase", href: "https://www.crunchbase.com/person/cyril-houri", label: "Cyril H. on Crunchbase" },
    ],
  },
];

export const FOUNDERS = TEAM.filter((m) => m.founder);
export const CAROUSEL = TEAM.filter((m) => !m.founder);
