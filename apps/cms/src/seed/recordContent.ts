import type { ImageSlot, SlotImages } from "./figmaImages";
import type { CategorySlug } from "./pageContent";

type PostSeed = {
  slug: string;
  title: string;
  excerpt?: string;
  category: CategorySlug;
  date: string;
  image?: ImageSlot;
  role?: "featured" | "detail" | "highlight";
};

export const POSTS: PostSeed[] = [
  {
    slug: "driving-industrial-progress-through-continuous-improvement",
    title: "Driving Industrial Progress Through Continuous Improvement",
    excerpt:
      "Explore a highlighted story featuring the latest developments, initiatives, and milestones from our business ecosystem.",
    category: "company-news",
    date: "2026-03-12",
    image: "publication-featured",
    role: "featured",
  },
  {
    slug: "driving-industrial-progress-through-continuous-improvement-story",
    title: "Driving Industrial Progress Through Continuous Improvement",
    excerpt:
      "Explore a highlighted story featuring the latest developments, initiatives, and milestones from our business ecosystem.",
    category: "company-news",
    date: "2025-12-10",
    image: "publication-detail-lead",
    role: "detail",
  },
  {
    slug: "new-global-headquarters-opens",
    title: "New Global Headquarters Opens",
    excerpt:
      "DILM's new eco-friendly headquarters reflects commitment to innovation and sustainability.",
    category: "company-news",
    date: "2026-10-12",
    image: "publication-card-10",
  },
  {
    slug: "carbon-neutrality-goal-set-for-2040",
    title: "Carbon Neutrality Goal Set for 2040",
    excerpt:
      "DILM commits to offsetting all carbon emissions and investing in green technologies.",
    category: "sustainability",
    date: "2026-09-30",
    image: "publication-card-9",
  },
  {
    slug: "dilm-hosts-annual-innovation-hackathon",
    title: "DILM Hosts Annual Innovation Hackathon",
    excerpt:
      "Employees collaborate to develop new solutions that boost sustainability and efficiency.",
    category: "events-and-activities",
    date: "2026-08-25",
    image: "publication-card-8",
  },
  {
    slug: "dilm-introduces-advanced-ai-systems",
    title: "DILM Introduces Advanced AI Systems",
    excerpt:
      "Implementation of AI-driven processes enhances productivity and quality control.",
    category: "company-news",
    date: "2026-07-19",
    image: "publication-card-7",
  },
  {
    slug: "water-conservation-efforts-achieve-major-milestone",
    title: "Water Conservation Efforts Achieve Major Milestone",
    excerpt:
      "DILM reduces water usage by 25% across all facilities through innovative recycling methods.",
    category: "sustainability",
    date: "2026-06-14",
    image: "publication-card-6",
  },
  {
    slug: "community-outreach-program-expands",
    title: "Community Outreach Program Expands",
    excerpt:
      "DILM increases support for local education and health initiatives in underserved areas.",
    category: "events-and-activities",
    date: "2026-05-08",
    image: "publication-card-5",
  },
  {
    slug: "dilm-reports-record-quarterly-profits",
    title: "DILM Reports Record Quarterly Profits",
    excerpt:
      "Strong market demand and operational efficiency drive a 15% increase in quarterly earnings.",
    category: "company-news",
    date: "2026-04-02",
    image: "publication-card-4",
  },
  {
    slug: "dilm-launches-renewable-energy-initiative",
    title: "DILM Launches Renewable Energy Initiative",
    excerpt:
      "The company commits to sourcing 60% of its energy needs from renewable sources by 2030.",
    category: "sustainability",
    date: "2026-03-10",
    image: "publication-card-3",
  },
  {
    slug: "annual-dilm-leadership-summit-2026",
    title: "Annual DILM Leadership Summit 2026",
    excerpt:
      "Executives and industry experts convene to discuss future trends and company growth strategies.",
    category: "events-and-activities",
    date: "2026-02-20",
    image: "publication-card-2",
  },
  {
    slug: "dilm-partners-with-global-tech-innovators",
    title: "DILM Partners with Global Tech Innovators",
    excerpt:
      "DILM announces a strategic partnership with leading technology firms to enhance digital transformation across its operations.",
    category: "company-news",
    date: "2026-01-15",
    image: "publication-card-1",
  },
  {
    slug: "global-shipping-trends-preparing-for-the-new-era-of-sustainability",
    title:
      "Global Shipping Trends: Preparing for the New Era of Sustainability",
    category: "company-news",
    date: "2025-12-05",
    role: "highlight",
  },
  {
    slug: "technological-advancements-in-maritime-navigation-for-enhanced-safety",
    title:
      "Technological Advancements in Maritime Navigation for Enhanced Safety",
    category: "company-news",
    date: "2025-12-04",
    role: "highlight",
  },
  {
    slug: "port-innovations-the-impact-of-automation-on-cargo-efficiency",
    title: "Port Innovations: The Impact of Automation on Cargo Efficiency",
    category: "company-news",
    date: "2025-12-03",
    role: "highlight",
  },
  {
    slug: "regulatory-changes-in-international-shipping-what-to-expect-in-2026",
    title:
      "Regulatory Changes in International Shipping: What to Expect in 2026",
    category: "company-news",
    date: "2025-12-02",
    role: "highlight",
  },
  {
    slug: "future-of-logistics-integrating-ai-in-supply-chain-management",
    title: "Future of Logistics: Integrating AI in Supply Chain Management",
    category: "company-news",
    date: "2025-12-01",
    role: "highlight",
  },
];

export const JOB_SUMMARY =
  "Support our operations and contribute to continuous improvements across our production processes.";

function text(value: string) {
  return {
    type: "text",
    version: 1,
    text: value,
    format: 0,
    detail: 0,
    mode: "normal",
    style: "",
  };
}

function element(type: string, children: unknown[], extra: object = {}) {
  return {
    type,
    version: 1,
    format: "" as const,
    indent: 0,
    direction: "ltr" as const,
    ...extra,
    children,
  };
}

const paragraph = (value: string) =>
  element("paragraph", [text(value)], { textFormat: 0, textStyle: "" });

const heading = (tag: "h2" | "h3", value: string) =>
  element("heading", [text(value)], { tag });

const bullets = (values: string[]) =>
  element(
    "list",
    values.map((value, index) =>
      element("listitem", [text(value)], { value: index + 1 }),
    ),
    { listType: "bullet", tag: "ul", start: 1 },
  );

const imageNode = (slot: ImageSlot, images: SlotImages) => ({
  type: "block",
  version: 2,
  format: "" as const,
  fields: {
    id: `seed-${slot}`,
    blockName: "",
    blockType: "image",
    image: images[slot],
  },
});

const document = (children: unknown[]) => ({
  root: element("root", children),
});

export function postBody(company: string, images: SlotImages) {
  return document([
    heading("h2", "Building a Foundation for Industrial Progress"),
    paragraph(
      "As industries continue to evolve, the demand for reliable chemical products and efficient manufacturing processes remains essential. Industrial chemical manufacturers play an important role in supporting production activities across a wide range of sectors, from water treatment and infrastructure to manufacturing and industrial processing.",
    ),
    paragraph(
      `Established in 1978, ${company} has developed its presence in Indonesia's chemical industry by supplying essential products such as sulfuric acid, aluminium sulfate, and sodium silicate.`,
    ),
    paragraph(
      "Continuous improvement provides an important framework for responding to changing industry needs while maintaining a focus on product quality, operational reliability, and responsible business practices.",
    ),
    imageNode("publication-card-4", images),
    heading("h2", "Strengthening Operational Excellence"),
    paragraph(
      "Operational excellence is built through consistent evaluation, disciplined processes, and a willingness to identify opportunities for improvement.",
    ),
    paragraph(
      "In chemical manufacturing, even small improvements in production planning, equipment maintenance, and process coordination can contribute to more reliable operations.",
    ),
    paragraph(
      "A continuous improvement approach may include reviewing operational procedures, strengthening internal coordination, and exploring opportunities to optimize resource use.",
    ),
    paragraph(
      "These practices can help manufacturers adapt to changing customer requirements while maintaining the consistency needed across industrial supply chains.",
    ),
    imageNode("publication-card-9", images),
    heading("h2", "Supporting Quality and Reliability"),
    paragraph(
      "Quality and reliability remain important considerations for businesses that depend on industrial chemicals as part of their operations.",
    ),
    paragraph(
      "Products such as sulfuric acid, aluminium sulfate, and sodium silicate serve a variety of applications, each with specific technical and operational requirements.",
    ),
    paragraph(
      "Maintaining a consistent approach to product quality involves attention to production processes, material handling, and coordination across relevant operational functions.",
    ),
    paragraph(
      "By prioritizing reliability and continuous improvement, chemical manufacturers can better support customers seeking dependable industrial inputs.",
    ),
    imageNode("publication-card-8", images),
    heading("h2", "Collaboration as a Driver of Improvement"),
    paragraph(
      "Meaningful progress often depends on collaboration between people, teams, and business partners.",
    ),
    paragraph(
      "From production and quality-related functions to logistics and customer support, effective coordination can contribute to smoother operations and more responsive service.",
    ),
    paragraph(
      "Knowledge sharing, open communication, and a willingness to evaluate existing practices can create opportunities for improvement across different areas of a business.",
    ),
    paragraph(
      "Within the broader Lautan Luas business ecosystem, collaboration also represents an opportunity to connect industry experience and complementary capabilities in support of diverse industrial needs.",
    ),
    heading("h2", "Looking Toward the Future"),
    paragraph(
      "Industrial development continues to create new expectations around operational efficiency, product reliability, and responsible manufacturing.",
    ),
    paragraph(
      "For chemical manufacturers, continuous improvement is not a single initiative but an ongoing approach to identifying opportunities, evaluating performance, and adapting to changing needs.",
    ),
    paragraph(
      `As ${company} looks toward the future, the principles of quality, collaboration, and continuous improvement provide a relevant foundation for supporting industrial progress.`,
    ),
    paragraph(
      "Through a long-standing presence in Indonesia's chemical industry, the company remains connected to the essential materials and applications that help industries move forward.",
    ),
  ]);
}

export function jobBody() {
  return document([
    paragraph(
      "As a Process Enginerr, you will work closely with our team to support key initiatives, solve challenges, and contribute to the continuous improvement of our business and operations.",
    ),
    heading("h3", "What You'll Do"),
    bullets([
      "Support day-to-day activities related to the assigned function.",
      "Collaborate with cross-functional teams to achieve business objectives.",
      "Identify opportunities for process and operational improvements.",
      "Prepare reports, documentation, and recommendations as required.",
      "Ensure activities are performed according to company standards and procedures.",
    ]),
    heading("h3", "What We're Looking For"),
    bullets([
      "Bachelor's degree in a relevant field.",
      "Relevant experience in a similar role or industry.",
      "Strong analytical and problem-solving skills.",
      "Good communication and collaboration skills.",
      "Ability to work independently and as part of a team.",
    ]),
    heading("h3", "Attention!"),
    bullets([
      "We never request any payment for our recruitment process.",
      "Only shortlisted candidates will be contacted for the recruitment process.",
    ]),
  ]);
}
