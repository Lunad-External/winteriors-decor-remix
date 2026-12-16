import { SITE_URL } from "./seo";

const APEX = "winteriorsdecor.com";

const TURNKEY = "/services/turnkey-fit-outs";
const DESIGN = "/services/interior-design";
const OFFICE_DESIGN = "/services/interior-design/office-interior-design";
const FURNITURE = "/services/turnkey-fit-outs/ffande-procurement";

// Old-site URLs (from the web.archive.org index) and duplicate pages. Keys are lowercase.
const MOVED: Record<string, string> = {};
const move = (to: string, from: string) => from.split(" ").forEach((p) => (MOVED[`/${p}`] = to));

move(TURNKEY, "fitout-dubai fitout_dubai fitout-abu-dhabi fitout-abu-dhabi.html blogs/fitout-abu-dhabi.html office-fitout");
move(DESIGN, "interior-design interior_design interior- interior-design-dubai interior-design-dubai.html interior-design-abu-dhabi interior-design-abu-dhabi.html commercial-company-design");
move(OFFICE_DESIGN, "office-interior-design-dubai office-interior-design-dubai.html office-interior-design-duabi.html blogs/office-interior-design-dubai");
move(FURNITURE, "furnitures furnitures.html office-furniture-in-dubai office-furniture-in-dubai.html office-furniture-in-abu-dhabi office-furniture-in-abu-dhabi.html blogs/office-furniture-in-dubai");
move("/contact", "contactus contactus.html contact-us contact_us contact. blogs/contact");
move("/about", "aboutus.html blogs/about");
move("/services", "services.html catelogue catelogue.html blogs/services");
move("/clientele", "clients clients.html client-testimonial testimonial testimonial2 testimonial3 testimonial4 testionial-1");
move("/projects", "featured-project blogs/projects index.php/projects/index adveti-library al-gharbia-pipe-company al-rakha-group alpha-data alpha-data-2 department-of-municipalities-transport eai emirates-future-investment-real-estate falcor-1 gulf-tech national-life-general-insurance office-breakout-area prysmian rais-hassan-saadi reneco rhd index.php/projects/index/16 samsung-khalidiya-mall sts-library tapi-pipe-line-company upc-majlis zayed-university");
move("/projects/aes-office-auh", "aes");
move("/blogs", "blog blog-1 blogdetail blogs/blog-1");
move("/blogs", "discover-the-best-office-furniture-in-dubai-style-meets-functionality fit-out-excellence-top-companies-in-abu-dhabi how-fit-out-contractors-can-help-optimise-your-space-for-functionality style-meets-function-best-office-furniture-in-dubai the-role-of-technology-in-dubais-leading-interior-design-companies top-interior-design-firms-in-dubai-creating-luxury-and-elegance upgrade-your-workspace-buy-office-furniture-in-dubai-online");
move("/services/turnkey-fit-outs/retail-fit-out", "retail");
move("/", "home index.html index-2.html");
// Wrong letter case of a main page (/Contact) goes to the lowercase one.
["about", "services", "projects", "clientele", "blogs", "contact", "enquiry"].forEach((p) => move(`/${p}`, p));

// shortcut: frozen list of the old-site blog slugs that still exist; the old site adds no new ones.
const OLD_BLOGS = new Set(
  `a-comprehensive-guide-to-selecting-premium-office-furniture-in-abu-dhabi-balancing-functionality-aesthetics-and-comfort
designing-for-productivity-how-office-interiors-in-dubai-are-evolving-for-the-hybrid-work-era
exploring-market-dynamics-in-commercial-interior-fit-out-projects
how-interior-design-impacts-your-mental-health
how-to-choose-the-best-interior-design-firms-in-dubai-for-your-project
how-to-create-timeless-interiors
how-to-set-the-right-mood-through-lighting
next-gen-workspaces-how-ai-and-smart-technology-are-redefining-office-interiors-in-dubai
lifecycle-assessment-how-dubai-fit-out-companies-manage-end-to-end-project-delivery
political-stability-and-its-role-in-facilitating-growth-in-the-commercial-furnishing-sector
space-saving-office-furniture-in-abu-dhabi-maximising-efficiency-in-small-workspaces
the-impact-of-office-furniture-on-cognitive-performance-insights-from-dubais-best-designs
the-ultimate-guide-to-creating-a-stunning-colour-scheme-for-your-interior
tips-for-reducing-office-fit-out-costs-without-compromising-quality
top-reasons-why-winteriors-decor-llc-is-one-of-the-best-fit-out-companies-in-dubai-for-your-next-project
where-precision-meets-style-abu-dhabis-top-interior-fit-out-companies-revealed
why-abu-dhabis-top-companies-trust-these-office-furniture-companies
why-you-should-consider-an-interior-design-company-for-office-interiors-and-fit-outs
your-dream-space-awaits-choosing-the-best-fit-out-company-in-abu-dhabi`.split("\n"),
);

function newPath(pathname: string): string | undefined {
  const path = pathname.toLowerCase().replace(/(.)\/+$/, "$1");
  if (Object.hasOwn(MOVED, path)) return MOVED[path];
  if (/^\/projects\/(\d+$|casestudy(\/|$))/.test(path)) return "/projects";
  const oldBlog = path.match(/^\/blogs(?:\/blogs)?\/blogdetail(?:\/(.*))?$/);
  if (oldBlog) return OLD_BLOGS.has(oldBlog[1]) ? `/blogs/${oldBlog[1]}` : "/blogs";
  if (OLD_BLOGS.has(path.slice(1))) return `/blogs${path}`;
}

/** 301 for old URLs and the non-www host, both in one hop; null if the request is fine. */
export function redirectFor(request: Request): Response | null {
  // POSTs from already-open tabs must not turn into GETs.
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  const { pathname, search } = new URL(request.url);
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "")
    .split(",")[0]
    .trim()
    .replace(/:\d+$/, "")
    .toLowerCase();
  const apex = host === APEX;
  const target = newPath(pathname);
  const path = target ?? pathname;
  if (!apex && path === pathname) return null;

  // Fixed origin: a forged Host header can never choose where we send people.
  const location = (apex ? SITE_URL : "") + path + search;
  return new Response(null, { status: 301, headers: { location } });
}
