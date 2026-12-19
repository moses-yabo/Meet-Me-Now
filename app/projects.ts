export const enterprise = "Shopify Plus & Enterprise eCommerce";
export const personal = "Personal Projects & Entrepreneurship";
export const lab = "Portfolio builds";
export const filters = [
  "All Projects",
  "Shopify Plus",
  "Enterprise Applications",
  "Personal Projects",
  "Artificial Intelligence",
  "eCommerce",
  "Real-Time Systems",
  "Automation",
  "Hackathon Projects",
  "Entrepreneurship",
];
export const links = {
  liveUrl: "Live website",
  repositoryUrl: "GitHub",
  demoUrl: "Demo",
  videoUrl: "Video",
  documentationUrl: "Documentation",
};
export const statuses = [
  "Not specified",
  "Concept",
  "Prototype",
  "In development",
  "In review",
  "Live",
  "Completed",
  "On hold",
  "Archived",
];
export const attribution =
  "Internal professional project developed during my employment at Pepkor Speciality. Intellectual property belongs to the employer.";
export type Settings = {
  status: string;
  role: string;
  stack: string[];
  coverImage: string;
  logo: string;
  screenshots: string[];
} & Record<keyof typeof links, string>;
type Brief = {
  slug: string;
  liveUrl?: string;
  name: string;
  title: string;
  category: string;
  tags: string[];
  description: string;
  problem: string;
  solution: string;
  features: string[];
  flow: string[];
  related: string[];
  stack: string[];
  role: string;
};
export type Project = Brief & Settings;
const shop = {
  category: enterprise,
  tags: ["Shopify Plus", "Enterprise Applications", "eCommerce"],
  stack: ["Shopify"],
};
const venture = {
  category: personal,
  tags: ["Personal Projects", "Entrepreneurship", "eCommerce"],
  stack: [],
};
const hack = { ...venture, tags: [...venture.tags, "Hackathon Projects"] };
const build = { category: lab, tags: ["Personal Projects"] };
export const briefs: Brief[] = [
  {
    ...venture,
    slug: "omyquant",
    liveUrl: "https://omyquant.onrender.com/",
    name: "OMYQUANT",
    title: "Multi-Service Digital Marketplace",
    description:
      "One marketplace for booking a taxi, sending a parcel, renting a trailer or finding a local agricultural seller.",
    problem:
      "Customers have to search separate networks for transport, delivery and farm goods. A business offering several services can end up managing a different profile for each.",
    solution:
      "Bring independent operators and sellers into one directory. A business can register once, apply for approval and offer services across several categories.",
    role: "Entrepreneurial initiative bringing the agricultural marketplace from YM Farm and the taxi courier model from Quanter Deliver into a single product.",
    features: [
      "Local and long-distance minibus taxi bookings",
      "Courier and parcel delivery through taxi networks",
      "Trailer rentals",
      "Agricultural produce marketplace",
      "Livestock marketplace",
      "Staff and charter transport",
      "Customer registration and authentication",
      "Business registration and multi-category accounts",
      "Business verification and approval",
      "Service discovery and booking management",
      "Role-based access control",
      "Centralised administration",
    ],
    flow: [
      "Customer and business accounts",
      "Verification and role permissions",
      "Service listings and discovery",
      "Booking management and administration",
    ],
    related: ["ym-farm", "quanter-deliver"],
  },
  {
    ...hack,
    slug: "ym-farm",
    name: "YM Farm",
    title: "Agricultural Marketplace",
    description:
      "A hackathon project connecting agricultural sellers with potential customers.",
    problem:
      "A customer looking for farm goods needs a way to discover sellers outside their immediate network.",
    solution:
      "Organise agricultural offers around the seller and the products a customer wants to find.",
    role: "Hackathon contribution to the agricultural marketplace concept that later informed OMYQUANT’s produce and livestock categories.",
    features: [
      "Agricultural seller discovery",
      "Product listings",
      "Connections between buyers and sellers",
    ],
    flow: ["Agricultural seller", "Product listing", "Customer discovery"],
    related: ["omyquant", "quanter-deliver"],
  },
  {
    ...hack,
    slug: "quanter-deliver",
    name: "Quanter Deliver",
    title: "Transport-Based Courier Platform",
    description:
      "A hackathon courier concept built around existing minibus taxi routes.",
    problem:
      "A parcel needs a way to travel between communities already connected by passenger transport.",
    solution:
      "Use the journeys minibus taxis already make to carry parcels between collection and delivery points.",
    role: "Hackathon contribution to the transport-based delivery concept that became the courier service in OMYQUANT.",
    features: [
      "Parcel collection",
      "Transport through minibus taxi networks",
      "Delivery handoff",
    ],
    flow: ["Parcel request", "Taxi route", "Recipient handoff"],
    related: ["omyquant", "ym-farm"],
  },
  {
    ...shop,
    slug: "equate",
    liveUrl: "https://product-compare-b22e0f1da0ba.herokuapp.com/#access",
    name: "Product Compare",
    title: "Product Comparison Platform",
    description:
      "Shoppers compare clothing, footwear, accessories and electronics side by side.",
    problem:
      "A useful comparison for a pair of shoes looks very different from one for an electronic device.",
    solution:
      "Choose attributes by product category so shoppers see relevant differences between selected items.",
    role: "Development of category-specific comparison experiences within Shopify.",
    features: [
      "Product selection",
      "Category-specific attributes",
      "Side-by-side comparisons",
    ],
    flow: ["Selected products", "Category attributes", "Comparison view"],
    related: ["metafield-manager", "account-extensions"],
  },
  {
    ...shop,
    slug: "returns",
    liveUrl: "https://return-exchange-fdf0897f66ea.herokuapp.com/",
    name: "Returns & Refunds",
    title: "Nine brands, one returns workflow",
    description:
      "A central portal for returns, exchanges and refunds across nine Pepkor Speciality brands.",
    problem:
      "Customers and merchants need a consistent way to handle returns while applying the right refund and collection rules for each store.",
    solution:
      "Bring store management and customer requests into one portal with conditional collection fees and multiple refund options.",
    role: "Development of multi-store returns, exchange and merchant administration workflows.",
    features: [
      "Multi-store management",
      "Customer returns and exchanges",
      "Store credit and gift card refunds",
      "Conditional return collection fees",
      "Centralised merchant administration",
    ],
    flow: [
      "Store and return request",
      "Collection rules",
      "Exchange or refund",
      "Merchant administration",
    ],
    related: ["account-extensions", "notifications"],
  },
  {
    ...shop,
    slug: "pwa-manager",
    name: "PWA Manager",
    title: "Installable Shopify storefronts",
    stack: ["Shopify", "PWA", "Service workers"],
    description:
      "A Shopify application that turns storefronts into Progressive Web Applications.",
    problem:
      "Customers need to return to a storefront quickly and retain functionality when connectivity drops.",
    solution:
      "Use Theme App Extensions, dynamic manifests and service workers to support installation and offline behaviour.",
    role: "Development of storefront installation and offline capabilities.",
    features: [
      "Installable storefront experiences",
      "Service workers",
      "Offline functionality",
      "Dynamic web app manifests",
      "Theme App Extensions",
    ],
    flow: [
      "Shopify storefront",
      "Theme App Extension",
      "Manifest and service worker",
      "Installable web app",
    ],
    related: ["notifications", "account-extensions"],
  },
  {
    ...shop,
    slug: "metafield-manager",
    name: "Metafield Manager",
    title: "Automated catalogue management",
    tags: [...shop.tags, "Automation"],
    stack: ["Shopify", "GraphQL"],
    description:
      "Bulk management of product metafields, tags, classifications and catalogue attributes across stores.",
    problem:
      "Manual edits across large catalogues make consistent product classification difficult.",
    solution:
      "Process products in the background and apply classifications and attributes through Shopify GraphQL.",
    role: "Development of automated product classification and bulk catalogue processing.",
    features: [
      "Bulk product processing",
      "Automated classification",
      "Background processing",
      "Multi-store support",
      "Shopify GraphQL integration",
    ],
    flow: [
      "Store catalogue",
      "Background processing",
      "Classification",
      "GraphQL updates",
    ],
    related: ["equate", "notifications"],
  },
  {
    ...shop,
    slug: "coach",
    name: "COACH",
    title: "AI-Powered Sports Content Platform",
    tags: [
      ...shop.tags,
      "Artificial Intelligence",
      "Real-Time Systems",
      "Automation",
    ],
    stack: ["Shopify", "WebSockets", "RAG"],
    description:
      "A sports content platform for Cross Trainer combining live scores with editorial tools.",
    problem:
      "Sports updates move quickly, while editorial teams still need to review what customers read.",
    solution:
      "Classify and summarise content with AI, use retrieval-augmented generation for context and keep publishing under editorial approval.",
    role: "Development of AI-assisted editorial workflows and live sports content integration.",
    features: [
      "AI classification and summarisation",
      "Retrieval-Augmented Generation (RAG)",
      "Real-time sports scores",
      "WebSocket communication",
      "Editorial approvals",
      "Shopify content integration",
    ],
    flow: [
      "Sports content and live scores",
      "Retrieval and AI assistance",
      "Editorial approval",
      "Shopify publishing",
    ],
    related: ["notifications", "metafield-manager"],
  },
  {
    ...shop,
    slug: "notifications",
    name: "Push Notification Platform",
    title: "Automated customer engagement",
    tags: [...shop.tags, "Automation"],
    stack: ["Shopify", "Web Push"],
    description: "Event-driven web push notifications for eCommerce customers.",
    problem:
      "Merchants need to follow up on abandoned carts and see whether notifications reached customers.",
    solution:
      "Trigger notification workflows from commerce events and track delivery.",
    role: "Development of automated customer engagement and notification tracking workflows.",
    features: [
      "Abandoned cart notifications",
      "Automated notification workflows",
      "Delivery tracking",
      "Event-driven processing",
      "Customer engagement management",
    ],
    flow: ["Commerce event", "Workflow", "Web push", "Delivery tracking"],
    related: ["pwa-manager", "coach"],
  },
  {
    ...shop,
    slug: "account-extensions",
    name: "Customer Account UI Extensions",
    title: "Shopify customer account enhancements",
    description:
      "Custom account functionality integrated with Shopify’s passwordless customer experience.",
    problem:
      "Customers need access to additional account actions without leaving the familiar Shopify account experience.",
    solution:
      "Extend account screens through Shopify Customer Account UI Extensions and integrate with passwordless authentication.",
    role: "Development of custom account interfaces and authentication integration.",
    features: [
      "Shopify Customer Account UI Extensions",
      "Passwordless accounts",
      "Secure authentication",
      "Custom account functionality",
    ],
    flow: [
      "Customer sign-in",
      "Shopify account",
      "Extension interface",
      "Account actions",
    ],
    related: ["returns", "equate"],
  },
  {
    ...build,
    slug: "meet-me-now",
    name: "Meet Me Now",
    title: "Interactive portfolio",
    stack: ["React Router", "React", "TypeScript", "Motion", "SCSS"],
    description: "The full-stack portfolio you’re exploring now.",
    problem:
      "Visitors need quick access to projects without losing the freedom to explore.",
    solution:
      "Render pages on the server, then layer filters, motion and quests onto the content.",
    role: "Portfolio design and full-stack implementation.",
    features: [
      "Server-rendered pages",
      "Interactive filters",
      "Responsive layout",
    ],
    flow: ["Request", "Route loader", "Rendered page", "Interactive UI"],
    related: ["live-inbox", "quest-log"],
  },
  {
    ...build,
    slug: "live-inbox",
    name: "Live inbox",
    title: "Real-time messaging",
    tags: [...build.tags, "Real-Time Systems"],
    stack: ["Socket.IO", "MongoDB", "Node.js"],
    description:
      "A private conversation between a visitor and the portfolio administrator.",
    problem:
      "Each visitor needs timely replies while conversations stay separate.",
    solution:
      "Save messages before notifying the relevant browsers to reload their own history.",
    role: "Session integration and message delivery.",
    features: ["Visitor sessions", "Live updates", "Email notifications"],
    flow: [
      "Form action",
      "Message storage",
      "Socket notification",
      "History refresh",
    ],
    related: ["meet-me-now", "quest-log"],
  },
  {
    ...build,
    slug: "quest-log",
    name: "Quest log",
    title: "Browser mini-game",
    stack: ["React", "TypeScript"],
    description: "Four challenges with progress that survives a return visit.",
    problem: "Repeat visits should preserve badges without duplicating points.",
    solution:
      "Store distinct quest identifiers in the browser and derive a score from completed challenges.",
    role: "Challenge design and progress tracking.",
    features: ["Four badges", "Persistent XP", "Five ranks"],
    flow: ["Challenge", "Unique badge", "Browser storage", "Rank"],
    related: ["meet-me-now", "live-inbox"],
  },
];
