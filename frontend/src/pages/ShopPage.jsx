import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, Check, SlidersHorizontal } from 'lucide-react';
import { api } from '../utils/api';
import { staticProducts } from '../data/products';
import { useCurrency } from '../context/CurrencyContext';

const PRICE_RANGES = [
  { id: 'under-250', min: 0, max: 250 },
  { id: '250-500', min: 250, max: 500 },
  { id: '500-750', min: 500, max: 750 },
  { id: 'over-750', min: 750, max: Infinity },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'newest', label: 'Newest' },
];

const ITEMS_PER_PAGE = 9;

const COLLECTION_META = {
  'washable-rugs': {
    title: 'Washable Rugs',
    description:
      'Discover easy-care washable rugs crafted with timeless artistry, natural fibers, and everyday durability.',
  },
  'large-rugs': {
    title: 'Large Rugs',
    description:
      'Our large rug collection of 6×9 ft to 9×12 ft hand-knotted carpets is well suited for living and dining spaces.',
  },
  'area-rugs': {
    title: 'Area Rugs',
    description:
      'Shop handcrafted area rugs in hand-knotted wool, pure silk, and natural jute weaves for every room.',
  },
  'wool-rugs': {
    title: 'Wool Rugs',
    description:
      'Shop wool rugs crafted from one of the most durable and naturally resilient luxury fibers.',
  },
  'indian-rugs': {
    title: 'Indian Rugs',
    description:
      'Our bespoke Indian rug collection, hand-knotted by master artisans in Kashmir and Bhadohi.',
  },
};

const DEFAULT_META = {
  title: 'World Weave Carpets | Handcrafted, Large & Washable Rugs',
  description:
    'Handcrafted, design-forward carpets — woven with quality materials, traditional Indian techniques, and bespoke craftsmanship. Discover large, washable, wool, and area rugs online.',
};

function getPageNumbers(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, '...', total];
  if (current >= total - 2) return [1, '...', total - 3, total - 2, total - 1, total];
  return [1, '...', current - 1, current, current + 1, '...', total];
}

export default function ShopPage() {
  const { collectionSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const collectionMeta = collectionSlug ? COLLECTION_META[collectionSlug] : null;

  useEffect(() => {
    const title = collectionMeta
      ? `${collectionMeta.title} | World Weave Carpets`
      : 'The Collection | World Weave Carpets';
    const description = collectionMeta?.description || DEFAULT_META.description;
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);
    return () => {
      document.title = DEFAULT_META.title;
      if (metaDesc) metaDesc.setAttribute('content', DEFAULT_META.description);
    };
  }, [collectionMeta]);
  const [products, setProducts] = useState(staticProducts);
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get('category') || 'All',
  );
  const [selectedPrices, setSelectedPrices] = useState([]);
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [categoriesOpen, setCategoriesOpen] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);
  const gridTopRef = useRef(null);
  const { formatPrice } = useCurrency();

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const prodData = await api.getProducts();
      if (!cancelled && prodData?.length) {
        const dbSlugs = new Set(prodData.map((p) => p.slug));
        const uniqueStatic = staticProducts.filter((p) => !dbSlugs.has(p.slug));
        setProducts([...prodData, ...uniqueStatic]);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!sortOpen) return;
    const onClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [sortOpen]);

  const categories = useMemo(
    () => ['All', ...new Set(products.map((p) => p.category).filter(Boolean))],
    [products],
  );

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const togglePriceRange = (rangeId) => {
    setSelectedPrices((prev) =>
      prev.includes(rangeId) ? prev.filter((id) => id !== rangeId) : [...prev, rangeId],
    );
  };

  const formatRangeLabel = (range) => {
    if (range.min === 0) return `Under ${formatPrice(range.max)}`;
    if (range.max === Infinity) return `Over ${formatPrice(range.min)}`;
    return `${formatPrice(range.min)} – ${formatPrice(range.max)}`;
  };

  const filteredProducts = useMemo(() => {
    let list = products;

    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (selectedPrices.length > 0) {
      const activeRanges = PRICE_RANGES.filter((r) => selectedPrices.includes(r.id));
      list = list.filter((p) => {
        const price = Number(p.basePrice) || 0;
        return activeRanges.some((r) => price >= r.min && (r.max === Infinity ? true : price < r.max));
      });
    }

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.basePrice || 0) - (b.basePrice || 0));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.basePrice || 0) - (a.basePrice || 0));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
    } else {
      sorted.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
    }

    return sorted;
  }, [products, selectedCategory, selectedPrices, sortBy]);

  const activeSortLabel = SORT_OPTIONS.find((o) => o.id === sortBy)?.label || 'Featured';
  const activeFilterCount = (selectedCategory !== 'All' ? 1 : 0) + selectedPrices.length;
  const hasFilters = activeFilterCount > 0;

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedPrices, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const goToPage = (page) => {
    const next = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(next);
    gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#1c1917] pt-24 sm:pt-32 lg:pt-36 pb-16 sm:pb-24">
      {/* Centered Editorial Title */}
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 text-center mb-8 sm:mb-14 lg:mb-16">
        <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-[#1c1917]">
          {collectionMeta?.title || 'The Collection'}
        </h1>
        <p className="mt-3 max-w-lg mx-auto text-sm sm:text-base text-[#524c44] leading-relaxed">
          {collectionMeta?.description ||
            'Hand-knotted essentials for the discerning home. Craftsmanship that speaks for itself.'}
        </p>
      </div>

      {/* Main Two-Column Shop Layout */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 xl:gap-12 items-start">
          {/* Left Filter Sidebar (collapsible on <lg via Filters button, sticky sidebar on lg+) */}
          <aside
            className={`${
              mobileFiltersOpen ? 'block' : 'hidden'
            } lg:block w-full lg:w-[200px] xl:w-[230px] shrink-0 lg:sticky lg:top-28 max-lg:bg-white max-lg:border max-lg:border-[#e6e2da] max-lg:p-5`}
          >
            {/* Categories */}
            <div>
              <button
                type="button"
                onClick={() => setCategoriesOpen((o) => !o)}
                className="w-full flex items-center justify-between text-left font-serif text-lg font-semibold text-[#1c1917] mb-3.5 sm:mb-4"
              >
                <span>Categories</span>
                <ChevronDown
                  className={`size-4 text-[#524c44] transition-transform duration-200 ${
                    categoriesOpen ? '' : '-rotate-90'
                  }`}
                />
              </button>

              {categoriesOpen && (
                <ul className="flex flex-wrap gap-2 lg:block lg:space-y-3 text-sm lg:text-[15px]">
                  {categories.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <li key={cat}>
                        <button
                          type="button"
                          onClick={() => handleCategoryChange(cat)}
                          className={`text-left transition-colors max-lg:px-3 max-lg:py-1.5 max-lg:border ${
                            active
                              ? 'font-semibold text-[#1c1917] lg:underline lg:underline-offset-4 lg:decoration-[#1c1917] max-lg:bg-[#1c1917] max-lg:text-white max-lg:border-[#1c1917]'
                              : 'text-[#4a453e] hover:text-[#1c1917] max-lg:border-[#dedad2] max-lg:bg-[#FAF9F7]'
                          }`}
                        >
                          {cat}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <hr className="border-[#e6e2da] my-5 lg:my-7" />

            {/* Price Filter */}
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#1c1917] mb-3.5 sm:mb-4">Price</h2>
              <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 lg:gap-0 lg:space-y-3 text-sm text-[#4a453e]">
                {PRICE_RANGES.map((range) => {
                  const checked = selectedPrices.includes(range.id);
                  return (
                    <li key={range.id}>
                      <label className="flex items-center gap-2.5 cursor-pointer select-none hover:text-[#1c1917] transition-colors">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePriceRange(range.id)}
                          className="size-4 rounded-[3px] border-[#c8c2b8] text-[#1c1917] focus:ring-0 focus:ring-offset-0 accent-[#1c1917] cursor-pointer shrink-0"
                        />
                        <span className={checked ? 'text-[#1c1917] font-semibold' : ''}>
                          {formatRangeLabel(range)}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  handleCategoryChange('All');
                  setSelectedPrices([]);
                }}
                className="mt-5 lg:mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#524c44] hover:text-[#1c1917] underline underline-offset-4 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </aside>

          {/* Right Product Grid Area */}
          <div ref={gridTopRef} className="flex-1 min-w-0 w-full scroll-mt-28">
            {/* Count, Mobile Filter Toggle & Sort Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <p className="text-xs sm:text-sm font-medium text-[#524c44]">
                {totalPages > 1
                  ? `Showing ${startIdx + 1}–${Math.min(startIdx + ITEMS_PER_PAGE, filteredProducts.length)} of ${filteredProducts.length} Products`
                  : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'Product' : 'Products'}`}
              </p>

              <div className="flex items-center gap-2 ml-auto">
                {/* Mobile / Tablet Filter Toggle */}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((o) => !o)}
                  aria-expanded={mobileFiltersOpen}
                  className={`lg:hidden inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                    mobileFiltersOpen || hasFilters
                      ? 'border-[#1c1917] bg-[#1c1917] text-white'
                      : 'border-[#dedad2] bg-transparent text-[#1c1917] hover:border-[#b9b3a7]'
                  }`}
                >
                  <SlidersHorizontal className="size-3.5" />
                  <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
                </button>

                {/* Sort Dropdown */}
                <div className="relative" ref={sortRef}>
                  <button
                    type="button"
                    onClick={() => setSortOpen((o) => !o)}
                    aria-haspopup="listbox"
                    aria-expanded={sortOpen}
                    className="inline-flex items-center gap-1.5 sm:gap-2 border border-[#dedad2] bg-transparent hover:border-[#b9b3a7] px-3 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#1c1917] transition-colors whitespace-nowrap"
                  >
                    <span>Sort: {activeSortLabel}</span>
                    <ChevronDown
                      className={`size-4 text-[#524c44] transition-transform duration-200 ${
                        sortOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {sortOpen && (
                    <div
                      role="listbox"
                      className="absolute right-0 mt-1.5 w-56 bg-[#FAF9F7] border border-[#e2ddd4] shadow-lg py-1 z-30"
                    >
                      {SORT_OPTIONS.map((option) => {
                        const active = sortBy === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            role="option"
                            aria-selected={active}
                            onClick={() => {
                              setSortBy(option.id);
                              setSortOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${
                              active
                                ? 'bg-[#f0ece4] text-[#1c1917] font-semibold'
                                : 'text-[#4a453e] hover:bg-[#f4f1ea] hover:text-[#1c1917]'
                            }`}
                          >
                            <span>{option.label}</span>
                            {active && <Check className="size-4 text-[#1c1917]" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="py-24 text-center border border-dashed border-[#e2ddd4]">
                <p className="font-serif text-xl text-[#1c1917]">No rugs match your filters</p>
                <p className="text-sm text-[#524c44] mt-2">
                  Try selecting a different category or price range.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleCategoryChange('All');
                    setSelectedPrices([]);
                  }}
                  className="mt-5 inline-block border border-[#1c1917] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1c1917] hover:bg-[#1c1917] hover:text-white transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 sm:gap-x-6 lg:gap-x-7 gap-y-8 sm:gap-y-12">
                  {paginatedProducts.map((product) => {
                    const coverImage =
                      product.images?.[0] || product.variants?.[0]?.color?.images?.[0] || '';
                    const discountPct =
                      product.discountPercent > 0
                        ? product.discountPercent
                        : product.originalPrice && product.originalPrice > product.basePrice
                        ? Math.round(((product.originalPrice - product.basePrice) / product.originalPrice) * 100)
                        : 0;
                    return (
                      <Link
                        key={product._id || product.slug}
                        to={`/product/${product.slug}`}
                        className="group block"
                      >
                        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#efece6]">
                          <img
                            src={coverImage}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                          {discountPct > 0 && (
                            <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-[#8B3A2B] text-white text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5 sm:px-2.5 sm:py-1">
                              {discountPct}% OFF
                            </span>
                          )}
                        </div>
                        <div className="mt-2.5 sm:mt-4 text-center px-1 sm:px-2">
                          <h3 className="text-sm sm:text-base font-semibold text-[#1c1917] group-hover:text-[#0A2E18] transition-colors line-clamp-2 sm:line-clamp-none">
                            {product.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#6b655c] mt-0.5 sm:mt-1">{product.category}</p>
                          <div className="flex flex-wrap items-baseline justify-center gap-1.5 sm:gap-2 mt-1 sm:mt-1.5">
                            <p className="text-sm sm:text-base font-medium text-[#1c1917]">
                              {formatPrice(product.basePrice)}
                            </p>
                            {product.originalPrice && product.originalPrice > product.basePrice && (
                              <span className="text-xs sm:text-sm text-[#8a8378] line-through">
                                {formatPrice(product.originalPrice)}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* Client-side Pagination */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Pagination"
                    className="mt-14 pt-8 border-t border-[#e6e2da] flex items-center justify-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => goToPage(safePage - 1)}
                      disabled={safePage === 1}
                      aria-label="Previous page"
                      className="inline-flex items-center gap-1.5 h-10 px-3.5 border border-[#dedad2] text-xs font-semibold uppercase tracking-[0.14em] text-[#1c1917] hover:border-[#1c1917] transition-colors disabled:opacity-35 disabled:pointer-events-none"
                    >
                      <ChevronLeft className="size-4" />
                      <span className="hidden sm:inline">Prev</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {getPageNumbers(safePage, totalPages).map((entry, idx) =>
                        entry === '...' ? (
                          <span
                            key={`ellipsis-${idx}`}
                            className="w-9 h-10 flex items-center justify-center text-sm text-[#6b655c] select-none"
                          >
                            …
                          </span>
                        ) : (
                          <button
                            key={entry}
                            type="button"
                            onClick={() => goToPage(entry)}
                            aria-current={entry === safePage ? 'page' : undefined}
                            className={`min-w-10 h-10 px-3 text-sm font-medium border transition-colors ${
                              entry === safePage
                                ? 'bg-[#1c1917] text-[#FAF9F7] border-[#1c1917]'
                                : 'border-[#dedad2] text-[#4a453e] hover:border-[#1c1917] hover:text-[#1c1917]'
                            }`}
                          >
                            {entry}
                          </button>
                        ),
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => goToPage(safePage + 1)}
                      disabled={safePage === totalPages}
                      aria-label="Next page"
                      className="inline-flex items-center gap-1.5 h-10 px-3.5 border border-[#dedad2] text-xs font-semibold uppercase tracking-[0.14em] text-[#1c1917] hover:border-[#1c1917] transition-colors disabled:opacity-35 disabled:pointer-events-none"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="size-4" />
                    </button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
