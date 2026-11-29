import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { api } from '../utils/api';
import { getCachedSettings } from '../utils/contactConfig';
import { staticProducts } from '../data/products';

export default function WishlistPage() {
  const { cart, removeItem, clearCart } = useCart();
  const { formatPrice } = useCurrency();
  const [waNumbers, setWaNumbers] = useState([]);

  useEffect(() => {
    api.getWhatsAppNumbers().then((d) => {
      if (d) setWaNumbers(d);
    });
  }, []);

  const items = cart.items || [];

  const getWaNum = (waId) => {
    if (waId && waNumbers.length > 0) {
      const found = waNumbers.find((w) => w._id === waId);
      if (found) return found.number;
    }
    const { whatsappNumber } = getCachedSettings();
    return (whatsappNumber || '').replace(/[^0-9]/g, '');
  };

  const buildItemWhatsAppLink = (item) => {
    const targetNum = getWaNum(item.whatsappNumberId);
    const price = item.lineTotal || (item.variant?.price || 0) * item.quantity;
    const text = `Hi! I'm interested in the following rug from my saved wishlist:\n\n• ${item.productName}\n  Color: ${item.variant?.color || 'N/A'}\n  Size: ${item.variant?.size || 'N/A'}\n  Qty: ${item.quantity}\n  Price: ${formatPrice(price)}\n\nCould you share more details and availability?`;
    return `https://wa.me/${targetNum}?text=${encodeURIComponent(text)}`;
  };

  const findProductSlug = (item) => {
    const match = staticProducts.find(
      (p) => p._id === item.productId || p.name === item.productName,
    );
    return match?.slug || null;
  };

  return (
    <div className="min-h-screen bg-[#FAF6EF] text-[#1c1917] pt-28 pb-20 px-6 sm:px-10 lg:px-16">
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between gap-4 border-b border-[#e5dccb] pb-6 mb-10">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-[42px] font-light tracking-[0.06em] uppercase text-[#1c1917] leading-none">
              Saved Heirlooms
            </h1>
            <p className="mt-3 text-[11px] font-medium tracking-[0.2em] uppercase text-[#6b655c]">
              {items.length} {items.length === 1 ? 'Item' : 'Items'}
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#1c1917] underline underline-offset-4 hover:text-[#8B3A2B] transition-colors shrink-0"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Empty State */}
        {items.length === 0 ? (
          <div className="py-24 flex flex-col items-center justify-center text-center">
            <div className="size-14 rounded-full border border-[#e5dccb] bg-white flex items-center justify-center mb-5">
              <Heart className="size-6 text-[#8B3A2B]/60" />
            </div>
            <h2 className="font-serif text-2xl font-light tracking-[0.04em] text-[#1c1917]">
              No Saved Heirlooms Yet
            </h2>
            <p className="mt-2 text-sm text-[#6b655c] max-w-sm">
              Save your favorite hand-knotted rugs and carpets to revisit or enquire about them anytime.
            </p>
            <Link
              to="/#collections"
              className="mt-8 inline-flex items-center justify-center h-11 px-8 border border-[#1c1917] text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1c1917] hover:bg-[#1F4536] hover:border-[#1F4536] hover:text-white transition-colors"
            >
              Explore Collections
            </Link>
          </div>
        ) : (
          /* Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {items.map((item) => {
              const price = item.lineTotal || (item.variant?.price || 0) * item.quantity;
              const slug = findProductSlug(item);
              const badgeLabel = item.variant?.size || 'Hand-Knotted';

              const imageBlock = (
                <div className="relative aspect-[3/4] w-full rounded-lg overflow-hidden bg-[#ebe4d8]">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#6b655c]/40">
                      <Heart className="size-10" />
                    </div>
                  )}

                  {/* Top-left tag */}
                  <span className="absolute top-3 left-3 bg-[#1F4536]/90 text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-2.5 py-1 rounded">
                    {badgeLabel}
                  </span>

                  {/* Bottom-right remove heart */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeItem(item._id);
                    }}
                    aria-label={`Remove ${item.productName} from wishlist`}
                    className="absolute bottom-3 right-3 size-9 rounded-full bg-white shadow-md flex items-center justify-center hover:scale-105 transition-transform"
                  >
                    <Heart className="size-4 fill-[#8B3A2B] text-[#8B3A2B]" />
                  </button>
                </div>
              );

              return (
                <div key={item._id} className="group flex flex-col">
                  {slug ? <Link to={`/product/${slug}`}>{imageBlock}</Link> : imageBlock}

                  <div className="mt-3.5 flex-1">
                    {slug ? (
                      <Link
                        to={`/product/${slug}`}
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#1c1917] hover:text-[#1F4536] transition-colors truncate"
                      >
                        {item.productName}
                      </Link>
                    ) : (
                      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1c1917] truncate">
                        {item.productName}
                      </h2>
                    )}
                    <p className="mt-1 text-xs text-[#6b655c] truncate">
                      {item.variant?.color || 'Handcrafted'}
                      {item.quantity > 1 ? ` · Qty ${item.quantity}` : ''}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#1c1917]">
                      {formatPrice(price)}
                    </p>
                  </div>

                  <a
                    href={buildItemWhatsAppLink(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 w-full h-11 border border-[#1c1917] bg-transparent hover:bg-[#1F4536] hover:border-[#1F4536] hover:text-white text-[#1c1917] text-[11px] font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-colors duration-200"
                  >
                    <MessageCircle className="size-3.5" />
                    Enquire on WhatsApp
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
