import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  Star,
  Calendar,
  Truck,
  Sparkles,
  Leaf,
  ChevronDown,
  CheckCircle2,
  X,
  MessageCircle,
} from 'lucide-react';
import { api } from '../utils/api';
import { staticProducts, staticAddons } from '../data/products';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { getCachedSettings } from '../utils/contactConfig';
import { InfiniteSlider } from '@/components/ui/logo-marquee';

const FEATURE_CARDS = [
  {
    title: 'A real heirloom',
    desc: 'Soft, textural, and substantial underfoot — hand-knotted to stay beautiful for generations.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955281/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_18.jpg',
  },
  {
    title: 'Artisan precision',
    desc: 'Each knot tied individually by master weavers using centuries-old handloom traditions.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955283/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_19.jpg',
  },
  {
    title: 'Elevated designs',
    desc: 'Traditional Persian florals, modern minimalist textures, and everything in between.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955288/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_26.jpg',
  },
  {
    title: 'Natural materials',
    desc: 'Pure New Zealand wool, lustrous mulberry silk, and plant-based dyes woven without synthetics.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955284/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_22.jpg',
  },
  {
    title: 'Thoughtfully crafted',
    desc: 'Ethically sourced from master weaver communities with insured, plastic-free global delivery.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955279/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_15.jpg',
  },
];

const LIFESTYLE_PHOTOS = [
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955281/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_18.jpg',
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955283/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_19.jpg',
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955288/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_26.jpg',
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955284/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_22.jpg',
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955279/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_15.jpg',
];

function loadLocalReviews(slug) {
  try {
    const raw = localStorage.getItem(`wwc_product_reviews_${slug}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalReviews(slug, list) {
  try {
    localStorage.setItem(`wwc_product_reviews_${slug}`, JSON.stringify(list));
  } catch { /* ignore */ }
}

function formatReviewDate(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' });
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { cart, addToCart, removeItem } = useCart();
  const { formatPrice } = useCurrency();

  const [product, setProduct] = useState(null);
  const [addons, setAddons] = useState(staticAddons);
  const [reviews, setReviews] = useState(() => loadLocalReviews(slug));
  const [loading, setLoading] = useState(true);
  const [waNumbers, setWaNumbers] = useState([]);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: '', headline: '', text: '', rating: 5 });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const localRevs = loadLocalReviews(slug);
      setReviews(localRevs);

      const [prodData, addonData, reviewData] = await Promise.all([
        api.getProductBySlug(slug),
        api.getAddons(),
        api.getReviews(),
      ]);

      if (cancelled) return;
      if (prodData) {
        setProduct(prodData);
      } else {
        const fallback = staticProducts.find((p) => p.slug === slug);
        setProduct(fallback || staticProducts[0]);
      }
      if (addonData?.length) setAddons(addonData);
      if (reviewData?.length) {
        const mapped = reviewData.map((r) => ({
          _id: r._id,
          name: r.name,
          headline: r.role || 'Customer Review',
          text: r.text,
          rating: r.rating || 5,
          date: formatReviewDate(r.createdAt),
        }));
        const apiIds = new Set(mapped.map((r) => r._id));
        const uniqueLocal = localRevs.filter((r) => !apiIds.has(r._id));
        setReviews([...uniqueLocal, ...mapped]);
      }
      setLoading(false);
    }
    load();
    api.getWhatsAppNumbers().then((d) => {
      if (!cancelled && d) setWaNumbers(d);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = reviewForm.name.trim();
    const trimmedText = reviewForm.text.trim();
    const trimmedHeadline = reviewForm.headline.trim();
    if (!trimmedName || !trimmedText) {
      setReviewError('Please enter your name and feedback.');
      return;
    }

    setReviewError('');
    setReviewSubmitting(true);

    const payload = {
      name: trimmedName,
      role: trimmedHeadline || 'Customer Review',
      text: trimmedText,
      rating: reviewForm.rating,
    };

    const apiResult = await api.submitReview(payload);
    const newReview = {
      _id: apiResult?._id || `local_${Date.now()}`,
      name: trimmedName,
      headline: trimmedHeadline || 'Customer Review',
      text: trimmedText,
      rating: reviewForm.rating,
      date: formatReviewDate(apiResult?.createdAt),
    };

    const updatedLocal = [newReview, ...loadLocalReviews(slug)];
    saveLocalReviews(slug, updatedLocal);
    setReviews((prev) => [newReview, ...prev.filter((r) => r._id !== newReview._id)]);
    setReviewForm({ name: '', headline: '', text: '', rating: 5 });
    setReviewSubmitting(false);
    setShowReviewForm(false);
  };

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
      : null;

  useEffect(() => {
    setSelectedVariantIdx(0);
    setSelectedSizeIdx(0);
    setAddedToCart(false);
  }, [product?._id]);

  const variant = product?.variants?.[selectedVariantIdx];
  const size = variant?.sizes?.[selectedSizeIdx];
  const currentImages =
    variant?.color?.images?.length > 0
      ? variant.color.images
      : product?.images?.length > 0
        ? product.images
        : LIFESTYLE_PHOTOS.slice(0, 4);
  const currentPrice = size?.price || product?.basePrice || 0;

  const getProductWhatsAppLink = () => {
    let waNum = '';
    if (product?.whatsappNumberId && waNumbers.length > 0) {
      const assigned = waNumbers.find((w) => w._id === product.whatsappNumberId);
      if (assigned) waNum = assigned.number;
    }
    if (!waNum) {
      const { whatsappNumber } = getCachedSettings();
      waNum = (whatsappNumber || '').replace(/[^0-9]/g, '');
    }
    const text = encodeURIComponent(
      `Hi! I'm interested in the ${product?.name}\n` +
        `Color: ${variant?.color?.name || 'N/A'}\n` +
        `Size: ${size?.label || 'N/A'}\n` +
        `Price: ${formatPrice(currentPrice)}\n` +
        `SKU: ${product?.sku}\n\n` +
        `Could you help me with more details?`,
    );
    return `https://wa.me/${waNum}?text=${text}`;
  };

  const handleVariantChange = (idx) => {
    setSelectedVariantIdx(idx);
    setSelectedSizeIdx(0);
  };

  const handleAddToCart = async () => {
    if (!product) return;
    const productImage = currentImages?.[0] || product?.images?.[0] || '';
    await addToCart(
      product._id,
      product.name,
      {
        color: variant?.color?.name || 'Default',
        size: size?.label || 'Standard',
        price: currentPrice,
      },
      1,
      [],
      productImage,
      product.whatsappNumberId || '',
    );
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFCFA] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="size-9 border-2 border-[#e5dfd4] border-t-[#2C1814] rounded-full animate-spin" />
          <p className="text-sm text-[#6b655c]">Loading rug details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FDFCFA] flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-serif text-2xl text-[#1c1917] mb-2">Product Not Found</h2>
          <Link to="/shop" className="text-sm text-[#2C1814] underline underline-offset-4">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const detailLines = product.details?.productDetails
    ? product.details.productDetails.split('\n').filter(Boolean)
    : [
        product.material && `Material: ${product.material}`,
        product.weaveType && `Weave: ${product.weaveType}`,
        product.origin && `Crafted in ${product.origin}`,
        'Hand-bound edges for lasting durability',
        'Slight variations in size and tone are a hallmark of handloom artistry',
      ].filter(Boolean);

  const careLines = product.details?.washingCare
    ? product.details.washingCare.split('\n').filter(Boolean)
    : [
        'Vacuum periodically using suction only (no beater bar).',
        'Blot spills immediately with a clean white cloth — do not rub.',
        'Rotate every 6 months to equalize natural wear.',
        'Periodic professional rug cleaning recommended.',
      ];

  const shippingLines = product.details?.shippingReturns
    ? product.details.shippingReturns.split('\n').filter(Boolean)
    : [
        `Free worldwide shipping on orders over ${formatPrice(200)}.`,
        `Estimated delivery: ${product.deliveryTimeline || '5-7 business days'}.`,
        '15-day returns for unused items in original packaging.',
      ];

  return (
    <div className="bg-[#FDFCFA] text-[#1c1917] min-h-screen">
      {/* Main Product Section */}
      <section className="max-w-[1540px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 sm:pb-16">
        {/* Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-[#4a453e] mb-5 sm:mb-6">
          <Link to="/" className="hover:text-[#1c1917] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#1c1917] transition-colors">
            Shop
          </Link>
          {product.category && (
            <>
              <span>/</span>
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="hover:text-[#1c1917] transition-colors"
              >
                {product.category}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#1c1917] font-semibold">{product.name}</span>
        </nav>

        {/* Two-Column Editorial Grid: Photos Left + Sticky Details Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 xl:gap-12 items-start">
          {/* Left: Horizontal swipe gallery on mobile, 2-col stacked grid on sm+ */}
          <div className="lg:col-span-7 flex overflow-x-auto snap-x snap-mandatory gap-2.5 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 sm:overflow-visible">
            {currentImages.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setLightboxImg(img)}
                className="group relative aspect-[4/5] w-[84vw] sm:w-full shrink-0 snap-center overflow-hidden bg-[#f2eee7] text-left cursor-zoom-in"
              >
                <img
                  src={img}
                  alt={`${product.name} view ${idx + 1}`}
                  className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                {idx === 0 && (product.isNewArrival || product.isBestseller) && (
                  <span className="absolute bottom-3 left-3 bg-[#FAF6EF]/95 text-[#1c1917] text-xs font-semibold tracking-wide px-3 py-1.5 rounded-sm shadow-sm">
                    {product.isNewArrival ? 'New Arrival' : 'Bestseller'}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Right: Sticky Product Purchase & Info Panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            {/* Title + Favorite Heart */}
            <div className="flex items-start justify-between gap-3">
              <h1 className="font-serif text-2xl sm:text-3xl xl:text-4xl font-medium text-[#1c1917] leading-tight">
                {product.name}
              </h1>
              {(() => {
                const wishlistEntry = cart.items?.find((item) => item.productId === product._id);
                const inWishlist = Boolean(wishlistEntry) || isFavorited;
                return (
                  <button
                    type="button"
                    onClick={() => {
                      if (wishlistEntry) {
                        removeItem(wishlistEntry._id);
                        setIsFavorited(false);
                        setAddedToCart(false);
                      } else {
                        setIsFavorited(true);
                        handleAddToCart();
                      }
                    }}
                    aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                    aria-pressed={inWishlist}
                    className="p-1.5 text-[#1c1917] hover:scale-110 transition-transform shrink-0 mt-0.5"
                  >
                    <Heart
                      className={`size-6 ${inWishlist ? 'fill-[#8B3A2B] text-[#8B3A2B]' : 'stroke-[1.75]'}`}
                    />
                  </button>
                );
              })()}
            </div>

            {/* Price + Reviews */}
            <div className="flex flex-wrap items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2 sm:gap-2.5 flex-wrap">
                  <span className="text-xl sm:text-2xl font-semibold text-[#1c1917]">
                    {formatPrice(currentPrice)}
                  </span>
                  {product.originalPrice && product.originalPrice > currentPrice && (
                    <>
                      <span className="text-base text-[#78716c] line-through">
                        {formatPrice(product.originalPrice)}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 bg-[#8B3A2B]/10 text-[#8B3A2B]">
                        {product.discountPercent > 0
                          ? product.discountPercent
                          : Math.round(((product.originalPrice - currentPrice) / product.originalPrice) * 100)}% OFF
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm font-medium text-[#8B3A2B] mt-1">
                  Handcrafted in {product.origin || 'India'} · Free Global Shipping
                </p>
              </div>

              <a
                href="#reviews"
                className="flex items-center gap-1.5 text-sm font-medium text-[#1c1917] hover:opacity-75 transition-opacity shrink-0"
              >
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`size-4 ${
                        averageRating && s <= Math.round(Number(averageRating))
                          ? 'fill-[#1c1917] text-[#1c1917]'
                          : 'text-[#d4cec4]'
                      }`}
                    />
                  ))}
                </div>
                <span className="underline underline-offset-2">
                  {reviews.length === 0
                    ? 'Write a Review'
                    : `${reviews.length} ${reviews.length === 1 ? 'Review' : 'Reviews'}`}
                </span>
              </a>
            </div>

            {/* Short Description */}
            <p className="text-base text-[#2d2926] leading-relaxed">{product.shortDescription}</p>

            {/* Color Swatches */}
            {product.variants?.length > 0 && (
              <div>
                <p className="text-sm font-medium text-[#3f3a34] mb-2.5">
                  Color: <span className="text-[#1c1917] font-semibold">{variant?.color?.name}</span>
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {product.variants.map((v, idx) => {
                    const active = idx === selectedVariantIdx;
                    return (
                      <button
                        key={v.color?.name || idx}
                        type="button"
                        onClick={() => handleVariantChange(idx)}
                        title={v.color?.name}
                        aria-label={`Select color ${v.color?.name}`}
                        className={`size-9 rounded-full transition-all ${
                          active
                            ? 'ring-2 ring-[#1c1917] ring-offset-2 ring-offset-[#FDFCFA]'
                            : 'ring-1 ring-black/20 hover:ring-black/50'
                        }`}
                        style={{ backgroundColor: v.color?.hex || '#C5A55A' }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector */}
            {variant?.sizes?.length > 0 && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm mb-2.5">
                  <span className="font-medium text-[#3f3a34]">
                    Size: <span className="text-[#1c1917] font-semibold">{size?.label}</span>
                  </span>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#4a453e] font-medium">
                    <button
                      type="button"
                      onClick={() => setShowSizeGuide((s) => !s)}
                      className="underline underline-offset-2 hover:text-[#1c1917]"
                    >
                      Rug Size Guide
                    </button>
                    <span className="opacity-40">|</span>
                    <a
                      href="#care-section"
                      className="underline underline-offset-2 hover:text-[#1c1917]"
                    >
                      Care Guide
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {variant.sizes.map((s, idx) => {
                    const active = idx === selectedSizeIdx;
                    return (
                      <button
                        key={s.label || idx}
                        type="button"
                        onClick={() => setSelectedSizeIdx(idx)}
                        className={`h-11 sm:h-12 px-2 text-xs sm:text-sm font-semibold rounded-[3px] border transition-colors ${
                          active
                            ? 'bg-[#2C1814] text-white border-[#2C1814]'
                            : 'bg-white text-[#1c1917] border-[#d6d0c7] hover:border-[#1c1917]'
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>

                {showSizeGuide && (
                  <div className="mt-3 p-4 bg-[#F7F4EF] text-sm text-[#3f3a34] space-y-1.5 rounded-sm border border-[#eae4da] leading-relaxed">
                    <p className="font-semibold text-[#1c1917]">Quick Rug Sizing Guide</p>
                    <p>4×6 ft — Entryways, reading nooks, or beside a bed.</p>
                    <p>5×8 ft — Compact living rooms &amp; coffee table zones.</p>
                    <p>8×10 ft / 9×12 ft — Full living rooms &amp; 6–8 seater dining tables.</p>
                  </div>
                )}
              </div>
            )}

            {/* Estimated Delivery Bar */}
            <div className="flex items-center gap-3 bg-[#F7F4EF] px-4 py-3.5 text-sm text-[#2d2926] rounded-sm">
              <Calendar className="size-4 text-[#2C1814] shrink-0" />
              <span>
                Estimated delivery:{' '}
                <strong className="font-semibold text-[#1c1917]">
                  {product.deliveryTimeline || '5–7 business days'}
                </strong>
                {size?.readyToShip ? ' · Ready to ship' : ' · Made to order'}
              </span>
            </div>

            {/* Primary CTA + WhatsApp */}
            <div className="space-y-3">
              {(() => {
                const inWishlist = addedToCart || cart.items?.some((item) => item.productId === product._id);
                return (
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className={`w-full h-[52px] text-white text-base font-semibold tracking-wide rounded-[3px] transition-colors flex items-center justify-center gap-2 ${
                      inWishlist
                        ? 'bg-[#0A2E18] hover:bg-[#124224]'
                        : 'bg-[#2C1814] hover:bg-[#3f231d]'
                    }`}
                  >
                    {inWishlist ? (
                      <>
                        <CheckCircle2 className="size-5" />
                        Added to Wishlist
                      </>
                    ) : (
                      `Add to Wishlist – ${formatPrice(currentPrice)}`
                    )}
                  </button>
                );
              })()}

              <a
                href={getProductWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 border border-[#c8c0b4] hover:border-[#1c1917] bg-transparent text-[#1c1917] text-sm font-semibold tracking-wide rounded-[3px] transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="size-4 text-[#25D366]" />
                Inquire or Customize on WhatsApp
              </a>
            </div>

            {/* 3 Trust Badges */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2 pb-1">
              {[
                { icon: Truck, label: 'Free\nShipping' },
                { icon: Sparkles, label: 'Hand-\nKnotted' },
                { icon: Leaf, label: 'Eco &\nFair Trade' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-1.5 sm:gap-2.5">
                  <div className="size-9 sm:size-10 rounded-full bg-[#F4F1EC] flex items-center justify-center shrink-0">
                    <Icon className="size-4 text-[#2d2926]" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] sm:text-sm font-medium leading-snug text-[#2d2926] whitespace-pre-line">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* Editorial Accordions */}
            <div className="border-t border-[#e8e3db] divide-y divide-[#e8e3db]">
              

              {/* Details (Open by Default) */}
              <details className="group py-4" open>
                <summary className="flex items-center justify-between cursor-pointer list-none text-base font-semibold text-[#1c1917] [&::-webkit-details-marker]:hidden">
                  <span>Details</span>
                  <ChevronDown className="size-4 text-[#4a453e] transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="mt-4 space-y-3.5">
                  <div className="flex flex-wrap gap-2">
                    {['Free Shipping & Easy Returns', product.weaveType || 'Hand-Knotted', 'Ethically Crafted'].map(
                      (tag) => (
                        <span
                          key={tag}
                          className="text-xs font-medium text-[#2d2926] bg-[#F4F1EC] px-3 py-1.5 rounded-sm"
                        >
                          {tag}
                        </span>
                      ),
                    )}
                  </div>
                  {product.details?.aboutDesign && (
                    <p className="text-sm sm:text-[15px] text-[#3f3a34] leading-relaxed">
                      {product.details.aboutDesign}
                    </p>
                  )}
                  <ul className="list-disc pl-5 space-y-2 text-sm sm:text-[15px] text-[#3f3a34] leading-relaxed">
                    {detailLines.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              </details>

              {/* Reviews link */}
              <a
                href="#reviews"
                className="flex items-center justify-between py-4 text-base font-semibold text-[#1c1917] hover:opacity-75 transition-opacity"
              >
                <span>Reviews ({reviews.length})</span>
                <ChevronDown className="size-4 text-[#4a453e]" />
              </a>

              {/* How to Clean & Care */}
              <details id="care-section" className="group py-4">
                <summary className="flex items-center justify-between cursor-pointer list-none text-base font-semibold text-[#1c1917] [&::-webkit-details-marker]:hidden">
                  <span>How to Clean &amp; Care</span>
                  <ChevronDown className="size-4 text-[#4a453e] transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <ul className="mt-3.5 list-disc pl-5 space-y-2 text-sm sm:text-[15px] text-[#3f3a34] leading-relaxed">
                  {careLines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </details>

              {/* Shipping & Returns */}
              <details className="group py-4">
                <summary className="flex items-center justify-between cursor-pointer list-none text-base font-semibold text-[#1c1917] [&::-webkit-details-marker]:hidden">
                  <span>Shipping &amp; Returns</span>
                  <ChevronDown className="size-4 text-[#4a453e] transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <ul className="mt-3.5 list-disc pl-5 space-y-2 text-sm sm:text-[15px] text-[#3f3a34] leading-relaxed">
                  {shippingLines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Truly Handcrafted — Infinite Marquee */}
      <section id="lifestyle-gallery" className="py-16 sm:py-24 bg-[#F7F5F2] border-t border-[#ebe6df] overflow-hidden">
        <div className="px-5 sm:px-10 lg:px-14 mb-10 sm:mb-12 text-center">
          <h2 className="text-3xl sm:text-[40px] font-normal tracking-[-0.02em] leading-[1.18] text-[#1c1917]">
            Real Rugs. Real Character.
            <br />
            Truly Handcrafted.
          </h2>
          <p className="mt-4 text-sm sm:text-[15px] text-[#4a453e] max-w-xl mx-auto leading-relaxed">
            With hundreds of 5-star reviews, our hand-knotted rugs have earned their spot in timeless homes.
          </p>
        </div>

        <InfiniteSlider gap={24} duration={38} durationOnHover={95} className="w-full">
          {FEATURE_CARDS.map((card) => (
            <div
              key={card.title}
              className="w-[270px] sm:w-[310px] lg:w-[340px] shrink-0 self-start"
            >
              <div className="aspect-[10/11] w-full overflow-hidden bg-[#eae5dd]">
                <img
                  src={card.img}
                  alt={card.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-out hover:scale-[1.03]"
                />
              </div>
              <h3 className="mt-4 text-[15px] font-medium text-[#1c1917]">{card.title}</h3>
              <p className="mt-1.5 text-[13.5px] text-[#524c44] leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </InfiniteSlider>
      </section>

      {/* Section 5: Dynamic Reviews & Feedback Form */}
      <section id="reviews" className="py-16 sm:py-24 bg-[#FAF8F5] border-t border-[#efeae2]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
          {/* Rating Summary Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-0 pb-12 border-b border-[#e5dfd4] items-center">
            <div className="flex flex-col items-center justify-center text-center md:border-r md:border-[#e5dfd4] md:pr-10">
              <div className="flex items-center gap-1 mb-2.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`size-5 ${
                      averageRating && s <= Math.round(Number(averageRating))
                        ? 'fill-[#2C1814] text-[#2C1814]'
                        : 'text-[#d4cec4]'
                    }`}
                  />
                ))}
              </div>
              <p className="font-serif text-3xl sm:text-4xl font-medium text-[#1c1917]">
                {averageRating ? `${averageRating} Rating` : 'No Ratings Yet'}
              </p>
              <p className="text-sm font-medium text-[#524c44] mt-1.5">
                {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
              </p>
            </div>

            <div className="text-center md:text-left md:pl-12">
              <h3 className="text-lg font-semibold text-[#1c1917]">Share your feedback</h3>
              <p className="mt-2 text-base text-[#2d2926] leading-relaxed">
                {reviews.length > 0
                  ? `Read what customers are saying about the ${product.name}, or share your own experience below.`
                  : `Be the first to review the ${product.name} and help other homeowners choose with confidence.`}
              </p>
              <button
                type="button"
                onClick={() => setShowReviewForm((open) => !open)}
                className="mt-5 inline-flex items-center justify-center h-11 px-6 bg-[#2C1814] hover:bg-[#3f231d] text-white text-sm font-semibold tracking-wide rounded-[3px] transition-colors"
              >
                {showReviewForm ? 'Close Form' : 'Write a Review'}
              </button>
            </div>
          </div>

          {/* Interactive Feedback Form */}
          {showReviewForm && (
            <form
              onSubmit={handleReviewSubmit}
              className="my-8 p-6 sm:p-8 bg-white border border-[#e5dfd4] rounded-sm space-y-5"
            >
              <h4 className="font-serif text-2xl font-medium text-[#1c1917]">
                Write a Review for {product.name}
              </h4>

              {/* Star Rating Picker */}
              <div>
                <span className="block text-sm font-semibold text-[#1c1917] mb-2">Your Rating</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                      aria-label={`Rate ${star} out of 5`}
                      className="p-0.5 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`size-6 ${
                          star <= reviewForm.rating
                            ? 'fill-[#2C1814] text-[#2C1814]'
                            : 'text-[#d4cec4]'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-medium text-[#524c44]">
                    {reviewForm.rating} / 5
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1c1917] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewForm.name}
                    onChange={(e) => setReviewForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full h-11 px-3.5 text-sm text-[#1c1917] bg-[#FDFCFA] border border-[#d6d0c7] rounded-[3px] focus:outline-none focus:border-[#2C1814]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#1c1917] mb-1.5">
                    Review Title
                  </label>
                  <input
                    type="text"
                    value={reviewForm.headline}
                    onChange={(e) => setReviewForm((f) => ({ ...f, headline: e.target.value }))}
                    placeholder="e.g. Gorgeous texture & finish"
                    className="w-full h-11 px-3.5 text-sm text-[#1c1917] bg-[#FDFCFA] border border-[#d6d0c7] rounded-[3px] focus:outline-none focus:border-[#2C1814]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1c1917] mb-1.5">
                  Your Feedback *
                </label>
                <textarea
                  rows={4}
                  required
                  value={reviewForm.text}
                  onChange={(e) => setReviewForm((f) => ({ ...f, text: e.target.value }))}
                  placeholder="Share your thoughts on quality, color, comfort, or delivery..."
                  className="w-full p-3.5 text-sm text-[#1c1917] bg-[#FDFCFA] border border-[#d6d0c7] rounded-[3px] focus:outline-none focus:border-[#2C1814]"
                />
              </div>

              {reviewError && <p className="text-sm font-medium text-red-700">{reviewError}</p>}

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="h-11 px-7 bg-[#2C1814] hover:bg-[#3f231d] disabled:opacity-60 text-white text-sm font-semibold tracking-wide rounded-[3px] transition-colors"
                >
                  {reviewSubmitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="h-11 px-5 border border-[#d6d0c7] hover:border-[#1c1917] text-sm font-medium text-[#1c1917] rounded-[3px] transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Dynamic Reviews List */}
          {reviews.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-xl text-[#1c1917]">No customer reviews yet</p>
              <p className="mt-2 text-sm text-[#524c44]">
                Click &ldquo;Write a Review&rdquo; above to share the first feedback for this rug.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#e8e3db]">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                >
                  <div className="md:col-span-3">
                    <p className="text-base font-semibold text-[#1c1917]">{rev.name}</p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#524c44]">
                      <CheckCircle2 className="size-4 text-[#2C1814]" />
                      Verified Customer
                    </p>
                  </div>

                  <div className="md:col-span-7">
                    <div className="flex items-center gap-0.5 mb-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`size-4 ${
                            s <= (rev.rating || 5)
                              ? 'fill-[#2C1814] text-[#2C1814]'
                              : 'text-[#d4cec4]'
                          }`}
                        />
                      ))}
                    </div>
                    <h4 className="font-serif text-xl font-medium text-[#1c1917]">{rev.headline}</h4>
                    <p className="mt-2 text-base text-[#3f3a34] leading-relaxed">{rev.text}</p>
                  </div>

                  <div className="md:col-span-2 md:text-right text-sm font-medium text-[#6b655c]">
                    {rev.date}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Simple Lightbox Preview */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            aria-label="Close preview"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 size-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="size-5" />
          </button>
          <img
            src={lightboxImg}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[90vw] object-contain"
          />
        </div>
      )}
    </div>
  );
}
