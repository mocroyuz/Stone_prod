import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import WarpGrid, { type WarpItem } from "../components/product/WarpGrid";

type ProductCategory = "All" | "Product" | "Design" | "Startup Growth";
type FeatureItem = WarpItem & { categories: Exclude<ProductCategory, "All">[] };

const CATEGORIES: ProductCategory[] = ["All", "Product", "Design", "Startup Growth"];

const FEATURE_ITEMS: FeatureItem[] = [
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
.product-page-header{min-height:395px;background:#090909;color:#f5f5f5;padding:16px 24px 62px}
.product-page-title{margin:0;font-size:clamp(34px,3.18vw,64px);line-height:1.12;letter-spacing:-.045em;font-weight:600}
.product-page-subtitle{margin-top:24px;color:#a6a6a6;font-size:clamp(18px,1.78vw,36px);line-height:1.3;letter-spacing:-.02em}
.product-page-controls{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-top:108px}
.product-page-filters{display:inline-flex;align-items:center;gap:4px;padding:5px;border-radius:19px;background:#292929}
.product-page-filter{height:51px;padding:0 23px;border:1px solid transparent;border-radius:15px;color:#a5a5a5;font-size:clamp(14px,1.35vw,25px);font-weight:550;white-space:nowrap;transition:background .2s ease,color .2s ease,border-color .2s ease}
.product-page-filter[aria-pressed=true]{background:#303030;border-color:#494949;color:#f7f7f7;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.product-page-search{display:flex;align-items:center;gap:13px;width:min(405px,32vw);height:57px;padding:0 20px;border:1px solid #393939;border-radius:19px;background:#171717;color:#a6a6a6}
.product-page-search input{width:100%;border:0;outline:0;background:transparent;color:#f5f5f5;font-size:clamp(14px,1.25vw,23px)}
.product-page-search input::placeholder{color:#a6a6a6;opacity:1}
.product-page-grid{background:#fff;padding:62px 24px 112px}
.product-page-grid-inner{max-width:1600px;margin:0 auto}
.product-page-empty{padding:80px 20px;text-align:center;color:#777}
@media(max-width:900px){
 .product-page-header{min-height:0;padding:26px 20px 42px}
 .product-page-controls{margin-top:54px;align-items:stretch;flex-direction:column;gap:16px}
 .product-page-filters{width:100%;overflow-x:auto}
 .product-page-filter{flex:1;padding:0 15px;height:46px;font-size:14px}
 .product-page-search{width:100%;height:52px}
 .product-page-grid{padding:42px 20px 80px}
}
@media(max-width:560px){
 .product-page-title{font-size:clamp(32px,9vw,44px);line-height:1.08}
 .product-page-subtitle{margin-top:18px;font-size:18px;line-height:1.45}
 .product-page-controls{margin-top:38px}
 .product-page-filters{gap:2px;padding:4px;border-radius:15px}
 .product-page-filter{padding:0 11px;height:42px;font-size:12px;border-radius:11px}
}
@media(prefers-reduced-motion:reduce){
 .product-page-filter{transition:none}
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
          <Search className="h-6 w-6 shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search"
            aria-label="Search product features"
          />
        </label>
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
