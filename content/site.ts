// Every word, link and colour of the site. Components read from here and never hardcode copy.
export const UPWORK = "https://www.upwork.com/freelancers/~01856887f78ee46418";
export const GITHUB = "https://github.com/ashrefmehri";
export const RESUME = "/Achref-Mehri-resume.pdf";

/** To fill in. While a value is null, the element that uses it is not rendered. */
export const PHOTO: string | null = null; // "/img/achref.webp": replaces the logo on the "Meet the dealer" card
export const EMAIL: string | null = null; // a second way to reach Achref on the contact page

export const site = {
  url: "https://example.com", // the real domain, once it exists
  title: "Achref Mehri, web developer",
  description:
    "I’m Achref, and I build fast websites and online stores. Every card here hides a piece of my work.",
  hero: { lines: ["Pick a card,", "any card"] },
  credit: {
    menu: ["© 2027 Achref Mehri", "Designed and developed by me"],
    contact: "Designed and developed by Achref Mehri © 2027",
  },
  bar: "Got an idea? Deal me in",
  copied: "Link copied",
  notCopied: "Copy did not work",
  loading: "Dealing the cards",
  endHome: "Nothing up my sleeve. The trick is in the cards.",
  endPage: "End of the page. Try another card.",
  home: "Home",
  links: { github: "GitHub", upwork: "Upwork" },
  menu: {
    button: "Resume and code",
    resume: ["Keep my resume", "PDF"],
    code: ["Look inside my code", "github.com/ashrefmehri"],
    drawer: "My resume",
  },
  // read aloud by screen readers, never shown
  labels: { logo: "Achref, home", deck: "Pages", tabs: "Menu", copy: "Copy my Upwork link", openMenu: "Open menu", closeMenu: "Close menu", reel: "Four projects, scroll sideways" },
} as const;

export type CardKey = "websites" | "how-its-done" | "ai-that-sees" | "my-next-trick" | "meet-the-dealer";

export type Card = {
  key: CardKey; // also the route: /websites
  nav: string; // word in the navbar and the phone menu
  color: string;
  ink: string; // text on the colour
  face: [string, string]; // two lines on the card
  fact: string; // white label on the card
  lines: [string, string]; // title of the page; also the home headline while the card is pointed at
  dots: number; // dots under the active word in the navbar
};

export const cards: Card[] = [
  { key: "websites", nav: "Websites", color: "#5C8BD7", ink: "#fff", face: ["Ta-da!", "Websites"], fact: "4 projects, 3 live", lines: ["Look,", "I made these"], dots: 4 },
  { key: "how-its-done", nav: "How it’s done", color: "#D1757D", ink: "#fff", face: ["How", "it’s done"], fact: "Next.js to MongoDB", lines: ["The secret", "is in the code"], dots: 1 },
  { key: "ai-that-sees", nav: "AI that sees", color: "#C087EA", ink: "#000", face: ["AI that", "sees"], fact: "Reads eye photos", lines: ["I taught a", "computer to see"], dots: 1 },
  { key: "my-next-trick", nav: "My next trick", color: "#79DC75", ink: "#000", face: ["My next", "trick"], fact: "Python in 12 weeks", lines: ["Still practising", "this one"], dots: 6 },
  { key: "meet-the-dealer", nav: "Meet the dealer", color: "#E5C442", ink: "#000", face: ["Meet", "the dealer"], fact: "Open for work", lines: ["The hand", "behind the cards"], dots: 1 },
];

/** The contact page has no card in the fan, but it uses the same transition. */
export const contactCard = { key: "contact", nav: "Contact", color: "#000", ink: "#fff", face: ["Deal", "me in"], fact: "Your turn", lines: ["Your turn,", "what’s the idea?"], dots: 1 } as const;

/** The 404 page. */
export const missing = {
  nav: "Not found",
  color: "#79DC75",
  ink: "#000",
  lines: ["This card is", "not in the deck."],
  text: "Check the address, or pick another card.",
  back: "Back to the deck",
} as const;

export type Shot = { src: string; alt: string };
export type Project = {
  lead: string;
  name: string;
  text: string;
  tags: string[];
  cta: string;
  href: string;
  wide: [Shot, Shot, Shot]; // desktop: one big, two small
  phone: [Shot, Shot, Shot]; // phones: front, left, right
};

const shots = (id: string, wide: string[], phone: string[]) => ({
  wide: wide.map((alt, i) => ({ src: `/img/${id}${i ? `-${i + 1}` : ""}.webp`, alt })) as [Shot, Shot, Shot],
  phone: phone.map((alt, i) => ({ src: `/img/${id}-m${i + 1}.webp`, alt })) as [Shot, Shot, Shot],
});

/** What Google shows under /websites. */
export const projectsDescription =
  "Four projects by Achref Mehri: an online store, a landing page, a carpooling app and an AI product. Three are live.";

export const projects: Project[] = [
  {
    lead: "Look,",
    name: "Shasha",
    text: "An activewear store you can walk through, from the home page to a demo checkout. The design is inspired by a Behance concept.",
    tags: ["Online store", "Next.js", "TypeScript", "Tailwind CSS"],
    cta: "Step inside",
    href: "https://shasha-activewear-v0.vercel.app",
    ...shots("shasha", ["Home page with three dancers in a bright studio", "Home page, tennis collection at sunset", "Shop page with four products and filters"], ["Home page on a phone", "Shop page on a phone", "Product page on a phone"]),
  },
  {
    lead: "Next,",
    name: "Kova",
    text: "A landing page for a made-up bank for freelancers. Type a payment and watch it split into three pots.",
    tags: ["Landing page", "Next.js", "TypeScript", "Motion"],
    cta: "Open the bank",
    href: "https://kova-fintech-demo.vercel.app",
    ...shots("kova", ["Home page with a phone showing three money pots", "The three pots: tax, savings and spending", "The security section"], ["The app preview on a phone", "Home page on a phone", "The tax day section on a phone"]),
  },
  {
    lead: "Also,",
    name: "Green Mobility",
    text: "Carpooling for students: search a ride, book a seat and see how much CO₂ you saved. Built without any framework.",
    tags: ["Web app", "HTML", "CSS", "JavaScript"],
    cta: "Take a ride",
    href: "https://ashrefmehri.github.io/poly-exm-project-/",
    ...shots("green", ["Home page in French with a route from Tunis to Mahdia", "Search page with filters and rides", "My trips page with statistics"], ["Home page on a phone", "Search page on a phone", "My trips page on a phone"]),
  },
  {
    lead: "Soon,",
    name: "Rasla",
    text: "An AI that answers customers for shops on Messenger, and turns the chat into an order. I am still building it.",
    tags: ["AI product", "Next.js", "PostgreSQL", "In progress"],
    cta: "See the code",
    href: "https://github.com/ashrefmehri/rasla-app-v0",
    ...shots("rasla", ["Home page in French beside a phone with a customer chat", "How it works, with the message inbox", "What Rasla does: answers, orders, control"], ["Home page on a phone", "The three steps on a phone", "The message inbox on a phone"]),
  },
];

export const stack = {
  text: "One person for both sides of your site: the button people press and the database behind it.",
  layers: [
    { title: "The look, what you see", tools: "Next.js, React, TypeScript, Tailwind CSS", link: "See it in Shasha", href: "https://shasha-activewear-v0.vercel.app" },
    { title: "The engine, what answers", tools: "Node.js, Express, REST APIs", link: "See Rasla’s API code", href: "https://github.com/ashrefmehri/rasla-app-v0/tree/main/app/api" },
    { title: "The memory, where data stays", tools: "MongoDB, MySQL, PostgreSQL, Firebase", link: "See Rasla’s database code", href: "https://github.com/ashrefmehri/rasla-app-v0/tree/main/db" },
    { title: "The launch, how it goes live", tools: "Git, GitHub, Vercel", link: "See Kova online", href: "https://kova-fintech-demo.vercel.app" },
  ],
};

export const eye = {
  // "Move" with a mouse, "Slide" on phones
  text: ["It looks for diabetic retinopathy, an eye disease. It is a learning prototype, not a medical device.", "over the drawing to see what it saw."],
  verb: { mouse: "Move", touch: "Slide" },
  photo: { src: "/img/eye-r.webp", alt: "Drawing of the back of an eye with small dark and yellow spots" },
  heat: { src: "/img/heat-r.webp", alt: "The same eye with red areas over the spots, where the model looked" },
  labels: ["The photo", "What the AI saw"],
  slider: "Show more of the heat map",
  facts: [
    { value: "0.878", text: "How well it agrees with eye doctors on photos it had never seen. 1 is perfect." },
    { value: "5 grades", text: "Every photo gets one, from healthy to severe." },
  ],
};

export const study = {
  text: { wide: "Twelve weeks of Python in six steps. I started in December 2026.", phone: "12 weeks of Python, from December 2026." },
  now: 0, // index of the step Achref is at today
  steps: [
    { when: "Weeks 1 to 3", name: "Basics", text: "I am here. Types, loops, classes and files, then a task manager for the terminal." },
    { when: "Week 4", name: "FastAPI", text: "Routes and validation, then an API with a Next.js front." },
    { when: "Weeks 5 and 6", name: "Data", text: "NumPy, Pandas and charts, then a full study of one dataset." },
    { when: "Weeks 7 and 8", name: "Machine learning", text: "scikit-learn and honest testing, then a model that predicts prices." },
    { when: "Weeks 9 to 11", name: "PyTorch", text: "Neural networks and computer vision, then a better version of my eye AI." },
    { when: "Week 12", name: "Online", text: "Docker and a clear README, then one AI app, live for everyone." },
  ],
};

export const about = {
  text: "I’m Achref, a software engineering student in Tunisia. I build websites and online stores, and I fix the ones that are broken.",
  into: "What I’m into right now",
  tags: ["Online stores", "Landing pages", "AI that reads images", "Learning Python", "Clients in Europe and the US East"],
  open: ["Open for work", "Message me on Upwork"],
  hello: ["Aslema!", "Hello!", "Bonjour!"],
};

export const contact = {
  text: "Two lines are enough. I’ll come back with a plan, a timeline and a fixed price.",
  pick: "Pick a card",
  letter: ["Hi Achref,", "I need"], // ends with the picked card: "I need a website."
  needs: [
    { name: "A website", color: "#5C8BD7", ink: "#fff" },
    { name: "An online store", color: "#C087EA", ink: "#000" },
    { name: "A landing page", color: "#79DC75", ink: "#000" },
    { name: "A bug fixed", color: "#E5C442", ink: "#000" },
  ],
  idea: "Here is the idea",
  placeholder: "A shop for my candles, ready before March",
  send: "Copy and open Upwork",
  hint: "Your message is copied, then you paste it on Upwork.",
  // what the button and the line under it say after a click
  done: { button: "Copied, now paste it", line: "Copied. Now paste it on Upwork." },
  failed: { button: "Open Upwork", line: "Copy did not work here. Select your text and copy it by hand." },
  message: (need: string, idea: string) => `Hi Achref, I need ${need.toLowerCase()}.${idea.trim() ? ` ${idea.trim()}` : ""}`,
};
