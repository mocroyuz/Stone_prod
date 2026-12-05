import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import WarpGrid, { type WarpItem } from "../components/product/WarpGrid";
import { Nav } from "./Landing";

type ProductCategory = "All" | "Product" | "Design" | "Startup Growth";
type FeatureItem = WarpItem & { categories: Exclude<ProductCategory, "All">[] };

const CATEGORIES: ProductCategory[] = ["All", "Product", "Design", "Startup Growth"];

const FEATURE_ITEMS: FeatureItem[] = [
  {
    src: "/images/product/content-approval.svg",
    alt: "Stone content approval dashboard with posts awaiting review and approve or request changes actions",
    title: "Content Approval",
    meta: "Review drafts, leave feedback and approve posts before they are scheduled.",
    categories: ["Product", "Startup Growth"],
  },
  {
    src: "/images/product/mcp-ai-server.svg",
    alt: "Stone MCP server dashboard connecting AI assistants with permission-controlled workspace tools",
    title: "MCP Server for AI",
    meta: "Connect AI assistants to Stone to consult your workspace, prepare content and surface insights—with permissions under your control.",
    categories: ["Product", "Design", "Startup Growth"],
  },
  {
    src: "/images/product/co-working.svg",
    alt: "Stone shared team workspace with assigned tasks, team members and shared content calendar",
    title: "Co-working",
    meta: "Bring your team into one shared workspace to assign work, coordinate calendars and stay aligned.",
    categories: ["Product", "Startup Growth"],
  },
  {
    src: "/images/product/tags.svg",
    alt: "Stone tags workspace showing a shared colour-coded library of ideas and posts",
    title: "Tags",
    meta: "Organise ideas, drafts and campaigns with your own shared labels.",
    categories: ["Product", "Design", "Startup Growth"],
  },
  {
    src: "/images/product/two-factor.svg",
    alt: "Stone security settings showing two-factor authentication methods",
    title: "Two-factor authentication",
    meta: "Protect sign-ins with an authenticator app or an email verification code.",
    categories: ["Product", "Startup Growth"],
  },
  {
    src: "/images/product/community.svg",
    alt: "Stone Community inbox showing YouTube comments and reply actions",
    title: "Community",
    meta: "Keep up with YouTube comments, mark them as read and reply from Stone.",
    categories: ["Product", "Startup Growth"],
  },
];

const HEADER_STYLES = `
.product-page-header{background:#fff;color:#111;padding:124px 24px 40px}
.product-page-header-inner{max-width:1600px;margin:0 auto}
.product-page-title{margin:0;font-size:clamp(30px,2.6vw,44px);line-height:1.15;letter-spacing:-.035em;font-weight:600}
.product-page-subtitle{margin:12px 0 0;color:#6b6b6b;font-size:clamp(16px,1.15vw,19px);line-height:1.5;letter-spacing:-.01em}
.product-page-controls{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:44px}
.product-page-filters{display:inline-flex;align-items:center;gap:2px;padding:4px;border-radius:12px;background:#f2f2f2}
.product-page-filter{height:36px;padding:0 16px;border:1px solid transparent;border-radius:9px;background:transparent;color:#6b6b6b;font-size:14px;font-weight:500;white-space:nowrap;cursor:pointer;transition:background .2s ease,color .2s ease,border-color .2s ease}
.product-page-filter:hover{color:#111}
.product-page-filter[aria-pressed=true]{background:#fff;border-color:#e4e4e4;color:#111;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.product-page-filter:focus-visible{outline:2px solid #111;outline-offset:2px}
.product-page-search{display:flex;align-items:center;gap:10px;width:min(320px,30vw);height:44px;padding:0 14px;border:1px solid #e4e4e4;border-radius:12px;background:#fff;color:#8a8a8a;transition:border-color .2s ease}
.product-page-search:focus-within{border-color:#b5b5b5}
.product-page-search input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#111;font-size:14px}
.product-page-search input::placeholder{color:#8a8a8a;opacity:1}
.product-page-grid{background:#fff;padding:32px 24px 112px}
.product-page-grid-inner{max-width:1600px;margin:0 auto}
.product-page-empty{padding:80px 20px;text-align:center;color:#777}
@media(max-width:900px){
 .product-page-header{padding:116px 20px 32px}
 .product-page-controls{margin-top:32px;align-items:stretch;flex-direction:column;gap:12px}
 .product-page-filters{display:flex;width:100%;overflow-x:auto;scrollbar-width:none}
 .product-page-filters::-webkit-scrollbar{display:none}
 .product-page-filter{flex:1 0 auto;padding:0 14px}
 .product-page-search{width:100%}
 .product-page-grid{padding:28px 20px 80px}
}
@media(max-width:560px){
 .product-page-header{padding:108px 20px 28px}
 .product-page-title{font-size:clamp(26px,7.5vw,32px);line-height:1.12}
 .product-page-subtitle{margin-top:10px;font-size:15px}
 .product-page-controls{margin-top:24px}
 .product-page-filter{height:34px;padding:0 10px;font-size:13px;border-radius:8px}
 .product-page-search{height:42px}
}
@media(prefers-reduced-motion:reduce){
 .product-page-filter,.product-page-search{transition:none}
}
`;

function ProductHeader({
  category,
  onCategoryChange,
  search,
  onSearchChange,
}: {
  category: ProductCategory;
  onCategoryChange: (category: ProductCategory) => void;
  search: string;
  onSearchChange: (value: string) => void;
}) {
  return (
    <header className="product-page-header">
      <div className="product-page-header-inner">
        <h1 className="product-page-title">Build Better Products with Insights &amp; Inspiration.</h1>
        <p className="product-page-subtitle">
          Practical insights and real stories to guide your product from vision to reality.
        </p>

        <div className="product-page-controls">
          <nav className="product-page-filters" aria-label="Filter product features">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                className="product-page-filter"
                aria-pressed={category === item}
                onClick={() => onCategoryChange(item)}
              >
                {item}
              </button>
            ))}
          </nav>

          <label className="product-page-search">
            <Search size={18} strokeWidth={1.8} className="shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search"
              aria-label="Search product features"
            />
          </label>
        </div>
      </div>
    </header>
  );
}

export default function Product() {
  const [category, setCategory] = useState<ProductCategory>("Startup Growth");
  const [search, setSearch] = useState("");

  const visibleItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    return FEATURE_ITEMS.filter((item) => {
      const matchesCategory = category === "All" || item.categories.includes(category);
      const matchesSearch =
        !term || `${item.title} ${item.meta} ${item.categories.join(" ")}`.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  return (
    <>
      <style>{HEADER_STYLES}</style>
      <Nav />
      <main className="min-h-screen bg-white font-display text-[#111]">
        <ProductHeader
          category={category}
          onCategoryChange={setCategory}
          search={search}
          onSearchChange={setSearch}
        />

        <section className="product-page-grid">
          <div className="product-page-grid-inner">
            {visibleItems.length > 0 ? (
              <WarpGrid items={visibleItems} warp={1} aspect={3 / 2} />
            ) : (
              <p className="product-page-empty">No features found. Try another search.</p>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
