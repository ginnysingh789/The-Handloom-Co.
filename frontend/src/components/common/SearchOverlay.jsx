import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { api } from '../../utils/api';
import { staticProducts } from '../../data/products';
import { useCurrency } from '../../context/CurrencyContext';

export default function SearchOverlay({ isOpen, isOverlay = false, query, onQueryChange, onClose }) {
  const { formatPrice } = useCurrency();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!isOpen) setResults([]);
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        // Always search static data
        const q = query.toLowerCase();
        const staticResults = staticProducts
          .filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.category?.toLowerCase().includes(q) ||
              p.collection?.toLowerCase().includes(q) ||
              p.material?.toLowerCase().includes(q) ||
              (p.tags || []).some((t) => t.toLowerCase().includes(q)),
          )
          .map((p) => ({
            ...p,
            images: p.images || p.variants?.[0]?.color?.images || [],
          }));

        // Try API too
        const apiResults = await api.searchProducts(query);
        if (apiResults && apiResults.length > 0) {
          // Merge: API results first, then static that aren't duplicates
          const apiIds = new Set(apiResults.map((r) => r._id));
          const merged = [...apiResults, ...staticResults.filter((s) => !apiIds.has(s._id))];
          setResults(merged);
        } else {
          setResults(staticResults);
        }
      } catch {
        const q = query.toLowerCase();
        setResults(
          staticProducts
            .filter(
              (p) =>
                p.name.toLowerCase().includes(q) ||
                p.category?.toLowerCase().includes(q) ||
                p.collection?.toLowerCase().includes(q) ||
                p.material?.toLowerCase().includes(q) ||
                (p.tags || []).some((t) => t.toLowerCase().includes(q)),
            )
            .map((p) => ({
              ...p,
              images: p.images || p.variants?.[0]?.color?.images || [],
            })),
        );
      }
      setLoading(false);
    }, 250);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop — closes on click */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[55] bg-black/20 sm:bg-transparent"
        onClick={onClose}
      />

      {/* Dropdown panel */}
      <div
        ref={panelRef}
        className={`fixed top-[76px] right-4 sm:right-8 z-[60] w-[calc(100vw-2rem)] sm:w-[400px] rounded-2xl backdrop-blur-xl overflow-hidden transition-colors ${
          isOverlay
            ? 'bg-black/55 text-white border border-white/20 shadow-[0_24px_64px_rgba(0,0,0,0.45)]'
            : 'bg-[#FAF6EF]/85 text-[#1c1917] border border-[#e8dfd1] shadow-[0_24px_64px_rgba(0,0,0,0.16)]'
        }`}
      >
        {/* Mobile / Tablet Search Input Bar (visible whenever header GooeyInput is hidden below xl) */}
        <div className={`xl:hidden flex items-center gap-2 px-4 py-3 border-b ${isOverlay ? 'border-white/15' : 'border-[#e8dfd1]'}`}>
          <div className="relative flex-1 flex items-center">
            <Search className={`size-4 absolute left-3 pointer-events-none ${isOverlay ? 'text-white/75' : 'text-[#6b655c]'}`} />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search rugs, silk, Persian..."
              className={`w-full pl-9 pr-8 py-2 rounded-full text-sm focus:outline-none focus:ring-2 ${
                isOverlay
                  ? 'bg-white/15 text-white placeholder:text-white/70 focus:ring-white/25'
                  : 'bg-[#ebe4d8]/75 text-[#1c1917] placeholder:text-[#6b655c] focus:ring-[#1c1917]/15'
              }`}
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Clear search"
                className={`absolute right-2.5 p-0.5 ${isOverlay ? 'text-white/75 hover:text-white' : 'text-[#6b655c] hover:text-[#1c1917]'}`}
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className={`size-9 rounded-full flex items-center justify-center transition-colors shrink-0 ${
              isOverlay ? 'text-white hover:bg-white/15' : 'text-[#1c1917] hover:bg-[#ebe4d8]'
            }`}
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto">
          {/* Empty state — quick tags */}
          {!query.trim() && (
            <div className="px-5 py-5 text-center">
              <p className={`text-xs mb-3 ${isOverlay ? 'text-white/75' : 'text-[#6b655c]'}`}>Quick search</p>
              <div className="flex flex-wrap justify-center gap-2">
                {['Persian', 'Silk', 'Wool', 'Bohemian', 'Modern', 'Jute'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onQueryChange(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      isOverlay
                        ? 'bg-white/15 border border-white/20 text-white hover:bg-white hover:text-[#1c1917]'
                        : 'bg-[#ebe4d8]/75 text-[#1c1917] hover:bg-[#1A1613] hover:text-[#FAF6EF]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading */}
          {query.trim() && loading && (
            <div className="flex justify-center py-8">
              <div className={`w-6 h-6 border-2 rounded-full animate-spin ${isOverlay ? 'border-white/20 border-t-white' : 'border-[#e8dfd1] border-t-[#1A1613]'}`} />
            </div>
          )}

          {/* No results */}
          {query.trim() && !loading && results.length === 0 && (
            <div className="text-center py-8 px-5">
              <p className={`text-sm ${isOverlay ? 'text-white/75' : 'text-[#6b655c]'}`}>
                No results for "<strong className={isOverlay ? 'text-white' : 'text-[#1c1917]'}>{query}</strong>"
              </p>
            </div>
          )}

          {/* Results list */}
          {results.length > 0 && (
            <div className={`divide-y ${isOverlay ? 'divide-white/15' : 'divide-[#e8dfd1]'}`}>
              <p className={`px-5 pt-3 pb-2 text-[11px] font-medium uppercase tracking-wider ${isOverlay ? 'text-white/70' : 'text-[#6b655c]'}`}>
                {results.length} result{results.length !== 1 ? 's' : ''}
              </p>
              {results.map((product) => (
                <Link
                  key={product._id}
                  to={`/product/${product.slug}`}
                  onClick={onClose}
                  className={`flex items-center gap-4 px-5 py-3 transition-colors group ${
                    isOverlay ? 'hover:bg-white/10' : 'hover:bg-[#EFE7DA]/80'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 ${isOverlay ? 'bg-white/10' : 'bg-[#ebe4d8]'}`}>
                    <img
                      src={product.images?.[0] || product.variants?.[0]?.color?.images?.[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-semibold text-sm transition-colors truncate ${
                      isOverlay ? 'text-white group-hover:text-[#86efac]' : 'text-[#1c1917] group-hover:text-[#0A2E18]'
                    }`}>
                      {product.name}
                    </h4>
                    <p className={`text-xs truncate ${isOverlay ? 'text-white/75' : 'text-[#6b655c]'}`}>
                      {product.material} · {product.category}
                    </p>
                  </div>
                  <span className={`text-sm font-semibold shrink-0 ${isOverlay ? 'text-[#86efac]' : 'text-[#0A2E18]'}`}>
                    {formatPrice(product.basePrice)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
