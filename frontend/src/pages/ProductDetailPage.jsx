import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  Star,
  Plus,
  Minus,
  Check,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  X,
  MessageCircle,
} from 'lucide-react';
import { api } from '../utils/api';
import { staticProducts, staticAddons } from '../data/products';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { getCachedSettings } from '../utils/contactConfig';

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

function getSwatchStyle(color) {
  const hex = (color?.hex || '').trim().toLowerCase();
  const name = (color?.name || '').toLowerCase();
  const isSuspiciousBlack = !hex || (hex === '#000000' && !name.includes('black'));
  if (!isSuspiciousBlack) return { backgroundColor: color.hex };
  if (name.includes('champagne') || (name.includes('gold') && (name.includes('grey') || name.includes('gray')))) {
    return { background: 'linear-gradient(135deg, #C8B28E 50%, #A7A7A5 50%)' };
  }
  if (name.includes('gold')) return { backgroundColor: '#C8B28E' };
  if (name.includes('grey') || name.includes('gray') || name.includes('silver')) return { backgroundColor: '#A7A7A5' };
  if (name.includes('ivory') || name.includes('cream') || name.includes('white')) return { backgroundColor: '#EDE7DC' };
  return { backgroundColor: '#A47E62' };
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length ? parts.slice(0, 2).map((p) => p[0].toUpperCase()).join('') : 'WW';
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { cart, addToCart, removeItem } = useCart();
  const { formatPrice } = useCurrency();

  const [product, setProduct] = useState(null);
  const [catalogProducts, setCatalogProducts] = useState(staticProducts);
  const [addons, setAddons] = useState(staticAddons);
  const [reviews, setReviews] = useState(() => loadLocalReviews(slug));
  const [loading, setLoading] = useState(true);
  const [waNumbers, setWaNumbers] = useState([]);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const touchStartX = useRef(null);
  const [openAccordion, setOpenAccordion] = useState(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [isReviewPaused, setIsReviewPaused] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: '', headline: '', text: '', rating: 5 });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const localRevs = loadLocalReviews(slug);
      setReviews(localRevs);

      const [prodData, addonData, reviewData, catalogData] = await Promise.all([
        api.getProductBySlug(slug),
        api.getAddons(),
        api.getReviews(),
        api.getProducts(),
      ]);

      if (cancelled) return;
      if (prodData) {
        setProduct(prodData);
      } else {
        const fallback = staticProducts.find((p) => p.slug === slug);
        setProduct(fallback || staticProducts[0]);
      }
      if (catalogData?.length) setCatalogProducts(catalogData);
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
    setActiveReviewIdx(0);
    setReviewForm({ name: '', headline: '', text: '', rating: 5 });
    setReviewSubmitting(false);
    setShowReviewForm(false);
  };

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
      : null;

  useEffect(() => {
    if (isReviewPaused || reviews.length <= 1) return;
    const id = setInterval(() => {
      setActiveReviewIdx((prev) => (prev + 1) % reviews.length);
    }, 5000);
    return () => clearInterval(id);
  }, [isReviewPaused, reviews.length, activeReviewIdx]);

  const safeReviewIdx = reviews.length > 0 ? activeReviewIdx % reviews.length : 0;
  const activeReview = reviews.length > 0 ? reviews[safeReviewIdx] : null;

  useEffect(() => {
    if (!showReviewForm) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowReviewForm(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showReviewForm]);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setSelectedSizeIdx(0);
    setActiveImageIdx(0);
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
    setActiveImageIdx(0);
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
      <div className="min-h-screen bg-[#F1EEEA] font-sans flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="size-9 border-2 border-black/[0.11] border-t-[#111318] rounded-full animate-spin" />
          <p className="text-sm text-[#5F646F]">Loading rug details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F1EEEA] font-sans flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-['Abril_Fatface',serif] font-normal text-2xl text-[#111318] mb-2">Product Not Found</h2>
          <Link to="/shop" className="text-sm text-[#111318] underline underline-offset-4">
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

  const safeImgIdx = currentImages.length > 0 ? activeImageIdx % currentImages.length : 0;
  const activeImg = currentImages[safeImgIdx] || '';
  const discountPct =
    product.originalPrice && product.originalPrice > currentPrice
      ? product.discountPercent > 0
        ? product.discountPercent
        : Math.round(((product.originalPrice - currentPrice) / product.originalPrice) * 100)
      : 0;
  const wishlistEntry = cart.items?.find((item) => item.productId === product._id);
  const inWishlist = Boolean(wishlistEntry) || isFavorited || addedToCart;

  const relatedProducts = (() => {
    const others = catalogProducts.filter((p) => p._id !== product._id && p.slug !== product.slug);
    const sameCat = others.filter((p) => p.category && p.category === product.category);
    const rest = others.filter((p) => !(p.category && p.category === product.category));
    return [...sameCat, ...rest].slice(0, 4);
  })();

  return (
    <div className="bg-[#F1EEEA] text-[#5F646F] font-sans min-h-screen">
      {/* Main Product Section */}
      <section className="w-full px-4 lg:px-6 xl:px-8 pt-24 sm:pt-28 pb-16">
        {/* Discreet Top-Left Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs lg:text-[13px] text-[#5F646F]/80 mb-6 sm:mb-8">
          <Link to="/" className="hover:text-[#111318] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#111318] transition-colors">
            Shop
          </Link>
          {product.category && (
            <>
              <span>/</span>
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="hover:text-[#111318] transition-colors"
              >
                {product.category}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#111318]">{product.name}</span>
        </nav>

        {/* Three-Zone Desktop Layout: Left Thumbnail Rail + Center Main Image + Right Sticky Info */}
        <div className="flex flex-col lg:flex-row lg:items-start gap-10 lg:gap-0">
          {/* Gallery Zones: Vertical Thumbnail Rail (left on lg, horizontal below on mobile) + Center Main Image */}
          <div
            className="flex flex-col-reverse lg:flex-row gap-3 flex-1 min-w-0 outline-none"
            tabIndex={0}
            onKeyDown={(e) => {
              if (currentImages.length <= 1) return;
              if (e.key === 'ArrowRight') {
                setActiveImageIdx((prev) => (prev + 1) % currentImages.length);
              } else if (e.key === 'ArrowLeft') {
                setActiveImageIdx((prev) => (prev - 1 + currentImages.length) % currentImages.length);
              }
            }}
          >
            {currentImages.length > 1 && (
              <div className="flex flex-row lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 lg:w-[80px] xl:w-[96px] shrink-0">
                {currentImages.map((img, idx) => {
                  const active = idx === safeImgIdx;
                  return (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`View image ${idx + 1}`}
                      aria-pressed={active}
                      className={`aspect-square w-16 sm:w-20 lg:w-full shrink-0 bg-[#ECE8E2] overflow-hidden rounded-none cursor-pointer transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62] ${
                        active
                          ? 'border border-[#111318]'
                          : 'border border-[#111318]/10 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        className="w-full h-full object-contain p-1.5 mix-blend-multiply rounded-none"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <div
              className="relative group flex-1 min-w-0 aspect-[4/5] lg:aspect-square max-h-[82vh] w-full bg-[#ECE8E2] overflow-hidden rounded-none shadow-none flex items-center justify-center"
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null || currentImages.length <= 1) return;
                const delta = e.changedTouches[0].clientX - touchStartX.current;
                touchStartX.current = null;
                if (Math.abs(delta) < 40) return;
                setActiveImageIdx((prev) =>
                  delta < 0
                    ? (prev + 1) % currentImages.length
                    : (prev - 1 + currentImages.length) % currentImages.length
                );
              }}
            >
              <button
                type="button"
                onClick={() => setLightboxImg(activeImg)}
                aria-label="Zoom image"
                className="w-full h-full flex items-center justify-center cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
              >
                <img
                  src={activeImg}
                  alt={`${product.name} view ${safeImgIdx + 1}`}
                  className="w-full h-full object-contain p-4 lg:p-8 mix-blend-multiply rounded-none"
                />
              </button>

              {currentImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIdx((prev) => (prev - 1 + currentImages.length) % currentImages.length);
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#F1EEEA]/85 hover:bg-[#111318] hover:text-[#F1EEEA] text-[#111318] border border-[#111318]/15 rounded-none shadow-none opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
                  >
                    <ChevronLeft className="size-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIdx((prev) => (prev + 1) % currentImages.length);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#F1EEEA]/85 hover:bg-[#111318] hover:text-[#F1EEEA] text-[#111318] border border-[#111318]/15 rounded-none shadow-none opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
                  >
                    <ChevronRight className="size-4" strokeWidth={1.5} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Info Column: Spacious & Sticky on Scroll */}
          <div className="w-full lg:w-[38%] xl:w-[40%] shrink-0 lg:pl-12 xl:pl-16 lg:pr-6 lg:sticky lg:top-24 self-start space-y-6">
            {/* 1. Rating Row */}
            <a
              href="#reviews"
              className="inline-flex items-center gap-2 text-xs lg:text-[13px] text-[#5F646F] hover:text-[#111318] transition-colors"
            >
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`size-3.5 ${
                      averageRating && s <= Math.round(Number(averageRating))
                        ? 'fill-[#A47E62] text-[#A47E62]'
                        : 'text-[#5F646F]/25'
                    }`}
                  />
                ))}
              </div>
              <span>
                {reviews.length === 0
                  ? 'Write a review'
                  : `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`}
              </span>
            </a>

            {/* 2. Product Title & Wishlist Icon */}
            <div className="flex items-start justify-between gap-4 -mt-3">
              <h1 className="font-['Abril_Fatface',serif] font-normal text-3xl lg:text-[40px] text-[#111318] leading-tight">
                {product.name}
              </h1>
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
                className="p-1 text-[#111318] hover:text-[#A47E62] transition-colors shrink-0 mt-1 rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
              >
                <Heart
                  className={`size-5 ${inWishlist ? 'fill-[#A47E62] text-[#A47E62]' : 'stroke-[1.5]'}`}
                />
              </button>
            </div>

            {/* 3. Compact Price & Spec Line */}
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-sm lg:text-[15px] text-[#5F646F] -mt-3">
              <span className="text-lg lg:text-xl font-semibold text-[#111318]">
                {formatPrice(currentPrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-[#5F646F]/65 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="text-[#A47E62] font-medium">{discountPct}% off</span>
                </>
              )}
              {size?.label && <span>· {size.label}</span>}
              <span>· Handcrafted in {product.origin || 'India'}</span>
            </div>

            {/* 4. Concise Description */}
            <p className="text-[15px] lg:text-base leading-relaxed text-[#4A4641] max-w-[46ch]">
              {product.shortDescription}
            </p>

            {/* 5. Compact Color & Size Selectors */}
            <div className="space-y-5 pt-1">
              {product.variants?.length > 0 && (
                <div>
                  <p className="text-[13px] lg:text-sm text-[#5F646F] mb-2">
                    Color: <span className="text-[#111318] font-medium">{variant?.color?.name}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {product.variants.map((v, idx) => {
                      const active = idx === selectedVariantIdx;
                      return (
                        <button
                          key={v.color?.name || idx}
                          type="button"
                          onClick={() => handleVariantChange(idx)}
                          title={v.color?.name}
                          aria-label={`Select color ${v.color?.name}`}
                          className={`size-8 rounded-none transition-colors ${
                            active
                              ? 'ring-2 ring-[#111318] ring-offset-2 ring-offset-[#F1EEEA]'
                              : 'ring-1 ring-black/20 hover:ring-black/50'
                          }`}
                          style={getSwatchStyle(v.color)}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {variant?.sizes?.length > 0 && (
                <div>
                  <div className="flex items-center justify-between gap-2 text-[13px] lg:text-sm mb-2">
                    <span className="text-[#5F646F]">
                      Size: <span className="text-[#111318] font-medium">{size?.label}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSizeGuide((s) => !s)}
                      className="text-[#5F646F] underline underline-offset-2 hover:text-[#111318]"
                    >
                      Rug Size Guide
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2">
                    {variant.sizes.map((s, idx) => {
                      const active = idx === selectedSizeIdx;
                      return (
                        <button
                          key={s.label || idx}
                          type="button"
                          onClick={() => setSelectedSizeIdx(idx)}
                          className={`h-11 px-2 text-[13px] lg:text-sm font-medium rounded-none shadow-none border transition-colors ${
                            active
                              ? 'bg-[#111318] text-[#F1EEEA] border-[#111318]'
                              : 'bg-transparent text-[#111318] border-[#111318]/20 hover:border-[#111318]'
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>

                  {showSizeGuide && (
                    <div className="mt-3 p-4 bg-[#E9E4DD] text-xs text-[#5F646F] space-y-1 rounded-none shadow-none border border-[#111318]/15 leading-relaxed">
                      <p className="font-medium text-[#111318]">Quick Rug Sizing Guide</p>
                      <p>4×6 ft — Entryways, reading nooks, or beside a bed.</p>
                      <p>5×8 ft — Compact living rooms &amp; coffee table zones.</p>
                      <p>8×10 ft / 9×12 ft — Full living rooms &amp; 6–8 seater dining tables.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 6. Hairline + Accordion Rows */}
            <div className="border-t border-b border-[#111318]/15 divide-y divide-[#111318]/15">
              <div>
                <button
                  type="button"
                  aria-expanded={openAccordion === 'details'}
                  onClick={() => setOpenAccordion((prev) => (prev === 'details' ? null : 'details'))}
                  className="w-full py-4 flex items-center justify-between text-left text-[15px] lg:text-base font-medium text-[#111318] hover:text-[#A47E62] transition-colors"
                >
                  <span>Details &amp; Craftsmanship</span>
                  {openAccordion === 'details' ? (
                    <Minus className="size-4 text-[#111318] shrink-0" strokeWidth={1.5} />
                  ) : (
                    <Plus className="size-4 text-[#111318] shrink-0" strokeWidth={1.5} />
                  )}
                </button>
                {openAccordion === 'details' && (
                  <div className="pb-5 space-y-3 text-sm text-[#4A4641] leading-relaxed">
                    {product.details?.aboutDesign && <p>{product.details.aboutDesign}</p>}
                    <ul className="list-disc pl-5 space-y-1.5">
                      {detailLines.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  aria-expanded={openAccordion === 'care'}
                  onClick={() => setOpenAccordion((prev) => (prev === 'care' ? null : 'care'))}
                  className="w-full py-4 flex items-center justify-between text-left text-[15px] lg:text-base font-medium text-[#111318] hover:text-[#A47E62] transition-colors"
                >
                  <span>Sizing &amp; Care Guide</span>
                  {openAccordion === 'care' ? (
                    <Minus className="size-4 text-[#111318] shrink-0" strokeWidth={1.5} />
                  ) : (
                    <Plus className="size-4 text-[#111318] shrink-0" strokeWidth={1.5} />
                  )}
                </button>
                {openAccordion === 'care' && (
                  <div id="care-section" className="pb-5 space-y-3 text-sm text-[#4A4641] leading-relaxed">
                    <ul className="list-disc pl-5 space-y-1.5">
                      {careLines.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                    <ul className="list-disc pl-5 space-y-1.5 pt-2 border-t border-[#111318]/10">
                      {shippingLines.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* 7. Stacked CTAs & Trust Lines */}
            <div className="space-y-4">
              <div>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full h-12 lg:h-[52px] bg-[#111318] hover:bg-[#111318]/90 text-[#F1EEEA] text-[13px] lg:text-sm uppercase tracking-[0.12em] font-medium rounded-none shadow-none transition-colors flex items-center justify-center gap-2"
                >
                  {inWishlist ? (
                    <>
                      <CheckCircle2 className="size-4" />
                      ADDED TO WISHLIST
                    </>
                  ) : (
                    `ADD TO WISHLIST — ${formatPrice(currentPrice)}`
                  )}
                </button>

                <a
                  href={getProductWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 w-full h-12 lg:h-[52px] inline-flex items-center justify-center gap-2 border border-[#111318] text-[#111318] bg-transparent hover:bg-[#111318] hover:text-[#F1EEEA] text-[13px] lg:text-sm uppercase tracking-[0.12em] font-medium rounded-none shadow-none transition-colors"
                >
                  <MessageCircle className="size-4" strokeWidth={1.75} />
                  Inquire or Customize on WhatsApp
                </a>
              </div>

              {/* 8. Two Checkmark Trust Lines */}
              <div className="space-y-2 text-[13px] lg:text-sm text-[#4A4641]">
                <p className="flex items-start gap-2">
                  <Check className="size-4 text-[#111318] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>
                    Estimated delivery: {product.deliveryTimeline || '5–7 business days'} ·{' '}
                    {size?.readyToShip ? 'Ready to ship' : 'Made to order'}
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <Check className="size-4 text-[#111318] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>
                    Free Global Shipping · {product.weaveType || 'Hand-knotted'} &amp; ethically crafted
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Client Voices — Editorial Quote Carousel */}
      <section
        id="reviews"
        className="bg-[#F1EEEA] border-t border-black/[0.11] py-28 md:py-36 lg:py-44"
        onMouseEnter={() => setIsReviewPaused(true)}
        onMouseLeave={() => setIsReviewPaused(false)}
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <h6 className="text-[12px] font-normal leading-[1.25] tracking-[0.2em] uppercase text-[#A47E62] mb-3">
            CLIENT VOICES
          </h6>

          {activeReview ? (
            <>
              <div className="grid">
                {reviews.map((rev, idx) => {
                  const active = idx === safeReviewIdx;
                  return (
                    <div
                      key={rev._id || idx}
                      aria-hidden={!active}
                      className={`col-start-1 row-start-1 flex flex-col items-center justify-center transition-opacity duration-300 ${
                        active ? 'opacity-100' : 'opacity-0 pointer-events-none'
                      }`}
                    >
                      <div
                        className="flex items-center justify-center gap-1 mb-7"
                        aria-label={`Rated ${rev.rating ?? 5} out of 5`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= (Number(rev.rating) || 5)
                                ? 'fill-[#A47E62] text-[#A47E62]'
                                : 'text-[#5F646F]/25'
                            }`}
                          />
                        ))}
                      </div>

                      <blockquote className="font-['Poppins',sans-serif] text-xl sm:text-2xl lg:text-[32px] leading-[1.35] font-normal tracking-[-0.02em] text-[#111318]">
                        “{rev.text ?? rev.body ?? ''}”
                      </blockquote>

                      <div className="mt-10 inline-flex items-center gap-3.5 text-left">
                        <div
                          className="w-11 h-11 rounded-full bg-[#111318] text-[#F1EEEA] flex items-center justify-center text-[13px] font-medium shrink-0"
                          aria-hidden="true"
                        >
                          {getInitials(rev.name)}
                        </div>
                        <div>
                          <p className="text-[13px] font-medium text-[#111318] leading-tight">
                            {rev.name}
                          </p>
                          <p className="text-[12px] text-[#5F646F]/75 leading-tight mt-0.5">
                            {rev.headline || 'Customer'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {reviews.length > 1 && (
                <div className="mt-16 flex items-center justify-center gap-2">
                  {reviews.map((rev, idx) => (
                    <button
                      key={rev._id || idx}
                      type="button"
                      onClick={() => setActiveReviewIdx(idx)}
                      aria-label={`Show testimonial ${idx + 1}`}
                      aria-pressed={idx === safeReviewIdx}
                      className="py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
                    >
                      <span
                        className={
                          idx === safeReviewIdx
                            ? 'block w-10 h-[5px] rounded-full bg-[#111318] transition-all duration-300'
                            : 'block w-[5px] h-[5px] rounded-full bg-[#111318]/25 hover:bg-[#111318]/50 transition-all duration-300'
                        }
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="py-6">
              <p className="font-['Poppins',sans-serif] text-2xl sm:text-3xl font-normal text-[#111318]">
                Be the first to share your thoughts
              </p>
              <p className="mt-2 text-sm text-[#5F646F]/75">
                No customer reviews yet for {product.name}.
              </p>
            </div>
          )}

          <div className="mt-8">
            <button
              type="button"
              onClick={() => setShowReviewForm(true)}
              className="text-[12px] uppercase tracking-[0.14em] text-[#5F646F]/60 hover:text-[#111318] underline underline-offset-4 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
            >
              WRITE A REVIEW
            </button>
          </div>
        </div>
      </section>

      {/* Complete Your Space — Related Rugs */}
      {relatedProducts.length > 0 && (
        <section className="w-full px-4 lg:px-6 xl:px-8 pt-12 pb-20 lg:pt-16 lg:pb-28 bg-[#F1EEEA] border-t border-black/[0.11]">
          <h2 className="font-['Abril_Fatface',serif] font-normal text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] text-[#111318] max-w-xl mb-10 lg:mb-12">
            These rugs complete
            <br />
            your space.
          </h2>

          <div className="flex overflow-x-auto gap-3 snap-x snap-mandatory pb-2 lg:pb-0 lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible">
            {relatedProducts.map((item) => {
              const img =
                item.images?.[0] || item.variants?.[0]?.color?.images?.[0] || LIFESTYLE_PHOTOS[0];
              const itemPrice = item.basePrice || item.variants?.[0]?.sizes?.[0]?.price || 0;
              const itemDiscount =
                item.originalPrice && item.originalPrice > itemPrice
                  ? item.discountPercent > 0
                    ? item.discountPercent
                    : Math.round(((item.originalPrice - itemPrice) / item.originalPrice) * 100)
                  : 0;
              const badgeLabel = item.isNewArrival
                ? 'New Arrival'
                : itemDiscount > 0
                  ? `${itemDiscount}% Off`
                  : null;

              return (
                <Link
                  key={item._id || item.slug}
                  to={`/product/${item.slug}`}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="group block w-[78vw] sm:w-[46vw] shrink-0 snap-start lg:w-auto lg:shrink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
                >
                  <div className="aspect-[4/5] w-full bg-[#F7F5F2] overflow-hidden rounded-none shadow-none relative flex items-center justify-center">
                    <img
                      src={img}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-contain p-6 lg:p-8 mix-blend-multiply rounded-none"
                    />
                    {badgeLabel && (
                      <span className="absolute top-3 left-3 bg-[#F1EEEA] text-[#111318] text-[11px] font-medium px-2.5 py-1 rounded-none shadow-none">
                        {badgeLabel}
                      </span>
                    )}
                  </div>
                  <p className="font-sans text-sm lg:text-[15px] text-[#111318] mt-3 group-hover:text-[#A47E62] transition-colors">
                    {item.name} — {formatPrice(itemPrice)}
                  </p>
                  {(item.inStock === false || item.category) && (
                    <p className="text-xs lg:text-[13px] text-[#6B6660] mt-0.5">
                      {item.inStock === false ? 'Out of stock' : item.category}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Write a Review Modal */}
      {showReviewForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-review-modal-title"
          onClick={() => setShowReviewForm(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/60 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#F1EEEA] border border-[#111318]/15 p-8 lg:p-10 rounded-none shadow-none"
          >
            <button
              type="button"
              onClick={() => setShowReviewForm(false)}
              aria-label="Close review modal"
              className="absolute top-6 right-6 p-1 text-[#111318] hover:text-[#A47E62] transition-colors rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
            >
              <X className="size-5" />
            </button>

            <form onSubmit={handleReviewSubmit} className="space-y-5">
              <h4
                id="product-review-modal-title"
                className="font-['Abril_Fatface',serif] font-normal text-2xl sm:text-[28px] leading-tight text-[#111318] pr-8"
              >
                Write a Review for {product.name}
              </h4>

              {/* Star Rating Picker */}
              <div>
                <span className="block text-xs uppercase tracking-[0.14em] font-medium text-[#5F646F] mb-2">
                  Your Rating
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                      aria-label={`Rate ${star} out of 5`}
                      className="p-0.5 rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
                    >
                      <Star
                        className={`size-6 ${
                          star <= reviewForm.rating
                            ? 'fill-[#A47E62] text-[#A47E62]'
                            : 'text-[#5F646F]/25'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-medium text-[#5F646F]">
                    {reviewForm.rating} / 5
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] font-medium text-[#5F646F] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewForm.name}
                    onChange={(e) => setReviewForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full h-11 px-3.5 text-sm text-[#111318] bg-[#FFFFFF] border border-[#111318]/20 rounded-none focus:outline-none focus:border-[#A47E62]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] font-medium text-[#5F646F] mb-1.5">
                    Review Title
                  </label>
                  <input
                    type="text"
                    value={reviewForm.headline}
                    onChange={(e) => setReviewForm((f) => ({ ...f, headline: e.target.value }))}
                    placeholder="e.g. Gorgeous texture & finish"
                    className="w-full h-11 px-3.5 text-sm text-[#111318] bg-[#FFFFFF] border border-[#111318]/20 rounded-none focus:outline-none focus:border-[#A47E62]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] font-medium text-[#5F646F] mb-1.5">
                  Your Feedback *
                </label>
                <textarea
                  rows={4}
                  required
                  value={reviewForm.text}
                  onChange={(e) => setReviewForm((f) => ({ ...f, text: e.target.value }))}
                  placeholder="Share your thoughts on quality, color, comfort, or delivery..."
                  className="w-full p-3.5 text-sm text-[#111318] bg-[#FFFFFF] border border-[#111318]/20 rounded-none focus:outline-none focus:border-[#A47E62] resize-none"
                />
              </div>

              {reviewError && <p className="text-sm font-medium text-[#8B3A2B]">{reviewError}</p>}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="h-11 px-7 bg-[#111318] hover:bg-[#111318]/90 disabled:opacity-60 text-[#F1EEEA] text-xs uppercase tracking-[0.14em] font-medium rounded-none shadow-none transition-colors"
                >
                  {reviewSubmitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="h-11 px-5 border border-[#111318] hover:bg-[#111318] hover:text-[#F1EEEA] text-xs uppercase tracking-[0.14em] font-medium text-[#111318] rounded-none shadow-none transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Simple Lightbox Preview */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-[80] bg-[#111318]/85 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            aria-label="Close preview"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 size-10 rounded-none bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="size-5" />
          </button>
          <img
            src={lightboxImg}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-none"
          />
        </div>
      )}
    </div>
  );
}
