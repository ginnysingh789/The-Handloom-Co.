import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, X } from 'lucide-react';
import { api } from '../utils/api';
import { staticProducts } from '../data/products';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';

const HERO_IMAGE =
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1797695350/world-weave-rugs/hero-main.png';
const SHOP_BACK_IMAGE =
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1797695358/world-weave-rugs/shop-lifestyle.png';
const SHOP_FRONT_IMAGE =
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1797695407/world-weave-rugs/shop-feature.jpg';
const BANNER_ONE_IMAGE =
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1797695410/world-weave-rugs/custom-weave-banner.png';
const SPOTLIGHT_LIFESTYLE_IMAGE =
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1797695415/world-weave-rugs/quality-craftsmanship.png';
const BANNER_TWO_IMAGE =
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1797695419/world-weave-rugs/discover-banner.png';
const BANNER_THREE_IMAGE =
  'https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1797695423/world-weave-rugs/b2b-partnership.png';

const FALLBACK_REVIEWS = [
  {
    _id: 'fallback-1',
    name: 'Priya Mehta',
    role: 'Interior Designer, Mumbai',
    rating: 5,
    text: 'The silk medallion rug anchored our living room instantly with unmatched sheen and finishing.',
  },
  {
    _id: 'fallback-2',
    name: 'Daniel Brooks',
    role: 'Homeowner, London',
    rating: 5,
    text: 'Our custom wool runner matched every sample exactly and feels remarkably soft underfoot.',
  },
  {
    _id: 'fallback-3',
    name: 'Ananya Kapoor',
    role: 'Architect, New Delhi',
    rating: 5,
    text: 'Working with World Weave delivered true heirloom craftsmanship in quiet, timeless palettes.',
  },
];

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length ? parts.slice(0, 2).map((p) => p[0].toUpperCase()).join('') : 'WW';
}

const btnPrimaryOutline =
  "inline-block border border-[#111318] bg-transparent text-[#111318] hover:bg-[#111318] hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62] focus-visible:ring-offset-2 px-[27px] py-[15px] rounded-none font-['Poppins',sans-serif] text-[14px] md:text-[16px] font-medium leading-none uppercase tracking-[2px] transition-colors duration-200";

const btnInverseOutline =
  "inline-block border border-[#FFFFFF] bg-transparent text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#111318] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62] focus-visible:ring-offset-2 px-[27px] py-[15px] rounded-none font-['Poppins',sans-serif] text-[14px] md:text-[16px] font-medium leading-none uppercase tracking-[2px] transition-colors duration-200";

function getProductImage(product) {
  return product?.variants?.[0]?.color?.images?.[0] || product?.images?.[0] || '';
}

function ProductCard({ product, formatPrice, onQuickAdd }) {
  const isOnSale = Boolean(product.originalPrice && product.originalPrice > product.basePrice);

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group flex flex-col rounded-none shadow-none bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62] focus-visible:ring-offset-2"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-none bg-[#FFFFFF] flex items-center justify-center pt-14 pb-10 px-10 sm:pt-16 sm:pb-12 sm:px-12 lg:pt-16 lg:pb-12 lg:px-14">
        {isOnSale && (
          <span className="absolute top-4 left-4 lg:top-5 lg:left-5 z-10 bg-[#F1EEEA] text-[#5F646F] rounded-[20px] px-3.5 py-1.5 text-[12px] lg:text-[13px] font-medium leading-[1.2] shadow-[0_4px_4px_rgba(0,0,0,0.12)]">
            Sale!
          </span>
        )}
        <button
          type="button"
          aria-label={`Add ${product.name} to cart`}
          onClick={(e) => onQuickAdd(e, product)}
          className="absolute top-4 right-4 lg:top-5 lg:right-5 z-10 w-8 h-8 rounded-full bg-[#FFFFFF] shadow-[0_4px_4px_rgba(0,0,0,0.12)] flex items-center justify-center text-[#5F646F] hover:text-[#111318] opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto focus-visible:opacity-100 focus-visible:pointer-events-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62] transition-opacity duration-200"
        >
          <ShoppingCart className="w-3.5 h-3.5" />
        </button>
        <img
          src={getProductImage(product)}
          alt={product.name}
          decoding="async"
          className="w-full h-full object-contain rounded-none"
        />
      </div>
      <div className="mt-4">
        <p className="text-[13px] lg:text-[14px] font-normal leading-[1.3] text-[#5F646F]/65 mb-1">
          {product.category || product.collection}
        </p>
        <h3 className="font-['Abril_Fatface',serif] font-normal text-[20px] lg:text-[22px] leading-[1.25] capitalize text-[#111318] mb-1.5">
          {product.name}
        </h3>
        <p className="text-[15px] lg:text-[16px] leading-[1.3] text-[#5F646F]">
          {isOnSale && (
            <del className="font-normal text-[#5F646F]/65 line-through mr-2">{formatPrice(product.originalPrice)}</del>
          )}
          <span className="font-semibold text-[#5F646F]">{formatPrice(product.basePrice)}</span>
        </p>
      </div>
    </Link>
  );
}

export default function LandingPage() {
  const [products, setProducts] = useState(staticProducts);
  const [reviews, setReviews] = useState([]);
  const [activeReview, setActiveReview] = useState(0);
  const [isReviewPaused, setIsReviewPaused] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: '', role: '', text: '', rating: 5 });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  const handleQuickAdd = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    const variant = product.variants?.[0];
    const size = variant?.sizes?.[0];
    addToCart(
      product._id,
      product.name,
      {
        color: variant?.color?.name || 'Default',
        size: size?.label || 'Standard',
        price: size?.price || product.basePrice,
      },
      1,
      [],
      getProductImage(product),
    );
  };

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [prodData, reviewData] = await Promise.all([
        api.getProducts(),
        api.getReviews(),
      ]);
      if (cancelled) return;
      if (prodData?.length) {
        const dbSlugs = new Set(prodData.map((p) => p.slug));
        const uniqueStatic = staticProducts.filter((p) => !dbSlugs.has(p.slug));
        setProducts([...prodData, ...uniqueStatic]);
      }
      const list = Array.isArray(reviewData)
        ? reviewData
        : reviewData?.reviews || reviewData?.data || [];
      if (list.length) setReviews(list);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.name || !reviewForm.text) return;
    setReviewSubmitting(true);
    const result = await api.submitReview(reviewForm);
    setReviewSubmitting(false);
    if (result && result._id) {
      setReviewSubmitted(true);
      setReviewForm({ name: '', role: '', text: '', rating: 5 });
    }
  };

  const featured = products[0];
  const orderedForCollection = [...products.slice(4), ...products.slice(0, 4)];
  const collectionCount = products.length >= 8 ? 8 : products.length >= 4 ? 4 : products.length;
  const collectionProducts = orderedForCollection.slice(0, collectionCount);
  const displayedReviews = reviews.length > 0 ? reviews.slice(0, 6) : FALLBACK_REVIEWS;
  const safeReviewIndex = activeReview % displayedReviews.length;
  const currentReview = displayedReviews[safeReviewIndex];

  useEffect(() => {
    if (isReviewPaused || displayedReviews.length <= 1) return;
    const id = setInterval(() => {
      setActiveReview((prev) => (prev + 1) % displayedReviews.length);
    }, 5000);
    return () => clearInterval(id);
  }, [isReviewPaused, displayedReviews.length, activeReview]);

  return (
    <div className="bg-[#F1EEEA] text-[#5F646F] font-['Poppins',sans-serif]">
      {/* 1. Hero */}
      <section className="relative w-full min-h-[100vh] flex items-end overflow-hidden bg-[#111318]">
        <img
          src={HERO_IMAGE}
          alt="Hand-knotted rug anchoring a warm architectural interior"
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-center rounded-none"
        />
        <div className="absolute inset-0 bg-[#111318]/20" aria-hidden="true" />
        <div className="relative z-10 w-full max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-14 pb-16 md:pb-24 pt-32">
          <div className="max-w-[620px]">
            <h6 className="text-[12px] font-normal leading-[1.25] tracking-[0.2em] uppercase text-[#F1EEEA]/85 mb-3">
              HAND-KNOTTED LUXURY
            </h6>
            <h1 className="font-['Abril_Fatface',serif] font-normal text-4xl sm:text-6xl lg:text-[72px] leading-[1.03] uppercase text-[#FFFFFF] mb-6">
              CRAFTED TO ANCHOR YOUR SPACE
            </h1>
            <Link to="/shop" className={btnInverseOutline}>
              EXPLORE COLLECTION
            </Link>
          </div>
        </div>
      </section>

      {/* 2. About / Heritage Editorial Split */}
      <section className="py-24 md:py-36 bg-[#F1EEEA]">
        <div className="max-w-[1080px] mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0 items-stretch">
          <div className="md:pr-12 lg:pr-16 md:text-right">
            <h6 className="text-[14px] md:text-[16px] font-normal leading-[1.25] tracking-[2px] uppercase text-[#A47E62] mb-3">
              ABOUT US
            </h6>
            <h2 className="font-['Abril_Fatface',serif] font-normal text-[27px] md:text-[45px] lg:text-[68px] leading-[0.85] uppercase text-[#111318]">
              TIMELESS HANDLOOM ARTISTRY
            </h2>
          </div>
          <div className="md:pl-12 lg:pl-16 md:pt-32 lg:pt-40 md:pb-8 md:border-l md:border-black/[0.11]">
            <h5 className="font-['Abril_Fatface',serif] font-normal text-[19px] md:text-[22px] lg:text-[28px] leading-[1.2] text-[#111318] mb-5">
              Woven by master artisans in Kashmir and Bhadohi for generations.
            </h5>
            <p className="text-[14px] md:text-[16px] leading-[1.65] text-[#5F646F] mb-8">
              Every World Weave carpet pairs natural wool, pure silk, and plant-based dyes with centuries-old knotting techniques, crafted to anchor modern interiors with quiet warmth.
            </p>
            <Link to="/about" className={btnPrimaryOutline}>
              READ MORE
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Shop Collection / Overlapping Photo Split */}
      <section className="relative bg-[#F1EEEA] overflow-hidden lg:min-h-[760px] xl:min-h-[840px] lg:flex lg:items-center">
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[42%] xl:w-[44%] overflow-hidden bg-[#FFFFFF] rounded-none">
          <img
            src={SHOP_BACK_IMAGE}
            alt="Hand-knotted rug styled in a warm living corner"
            decoding="async"
            className="h-full w-full object-cover object-bottom origin-top-left scale-[1.06] rounded-none"
          />
        </div>
        <div className="relative z-10 w-full px-5 sm:px-[6%] lg:px-[7%] py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          <div className="lg:col-span-5 max-w-xl">
            <h6 className="text-[14px] md:text-[16px] font-normal leading-[1.25] tracking-[2px] uppercase text-[#A47E62] mb-4">
              SHOP COLLECTION
            </h6>
            <h3 className="font-['Abril_Fatface',serif] font-normal text-[28px] md:text-[39px] lg:text-[46px] leading-[1.15] text-[#111318] mb-5">
              Anchor every room with handcrafted rugs from World Weave
            </h3>
            <p className="text-[14px] md:text-[16px] leading-[1.65] text-[#5F646F] mb-8">
              We believe the right hand-knotted rug transforms a room, setting the mood and bringing quiet warmth underfoot.
            </p>
            <Link to="/shop" className={btnPrimaryOutline}>
              SHOP NOW
            </Link>
          </div>
          <div className="lg:col-span-7 lg:flex lg:justify-start lg:pl-2 xl:pl-4 lg:pt-12">
            <div className="hidden lg:block w-full max-w-[350px] xl:max-w-[390px] aspect-[4/5] overflow-hidden bg-[#F1EEEA] border-[6px] lg:border-[8px] border-[#F1EEEA] rounded-none shadow-none">
              <img
                src={SHOP_FRONT_IMAGE}
                alt="Dark charcoal and bronze medallion hand-knotted rug"
                decoding="async"
                className="w-full h-full object-cover object-left-top origin-top-left scale-[1.08] rounded-none"
              />
            </div>
            <div className="lg:hidden grid grid-cols-2 gap-4">
              <div className="aspect-[4/5] overflow-hidden bg-[#FFFFFF] rounded-none">
                <img
                  src={SHOP_FRONT_IMAGE}
                  alt="Dark charcoal and bronze medallion hand-knotted rug"
                  decoding="async"
                  className="w-full h-full object-cover object-left-top origin-top-left scale-[1.08] rounded-none"
                />
              </div>
              <div className="aspect-[4/5] overflow-hidden bg-[#FFFFFF] rounded-none">
                <img
                  src={SHOP_BACK_IMAGE}
                  alt="Hand-knotted rug styled in a warm living corner"
                  decoding="async"
                  className="h-full w-full object-cover object-center rounded-none"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Full-Width Dark Photo Banner #1 (Bespoke Studio / Custom Weaves) */}
      <section
        className="relative w-full min-h-[680px] lg:min-h-[82vh] flex items-center py-28 lg:py-36 bg-[#111318] bg-cover bg-no-repeat bg-left-bottom bg-scroll lg:bg-fixed"
        style={{ backgroundImage: `url('${BANNER_ONE_IMAGE}')` }}
      >
        <div className="absolute inset-0 bg-[#111318]/25" aria-hidden="true" />
        <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 relative z-10">
          <div className="md:pl-[50%]">
            <h6 className="text-[14px] md:text-[16px] font-normal leading-[1.25] tracking-[2px] uppercase text-[#FFFFFF] mb-3">
              BESPOKE STUDIO
            </h6>
            <h2 className="font-['Abril_Fatface',serif] font-normal text-[27px] md:text-[45px] lg:text-[68px] leading-[0.85] uppercase text-[#FFFFFF] mb-6">
              CUSTOM WEAVES
            </h2>
            <p className="text-[14px] md:text-[16px] leading-[1.65] text-[#FFFFFF]/85 mb-8">
              Tailor dimensions, pile height, motifs, and dyed wool or silk yarns to craft a rug made for your exact space.
            </p>
            <Link to="/customize" className={btnInverseOutline}>
              EXPLORE STUDIO
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Trending Now (4-Column Product Grid) */}
      <section id="collections" className="scroll-mt-24 pt-16 md:pt-24 pb-16 md:pb-24 bg-[#F1EEEA]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center mb-10 lg:mb-12">
            <h6 className="text-[13px] md:text-[14px] font-normal leading-[1.25] tracking-[0.18em] uppercase text-[#A47E62] mb-2">
              POPULAR PRODUCTS
            </h6>
            <h2 className="font-['Abril_Fatface',serif] font-normal text-4xl sm:text-5xl lg:text-[58px] leading-[1.08] tracking-tight uppercase text-[#111318]">
              TRENDING NOW
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {products.slice(0, 4).map((product) => (
              <ProductCard
                key={product._id || product.slug}
                product={product}
                formatPrice={formatPrice}
                onQuickAdd={handleQuickAdd}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Quality Craftsmanship (Staggered 50/50 Editorial Split) */}
      <section className="bg-[#F1EEEA]">
        <div className="w-full max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-10 pt-24 md:pt-32 pb-0 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0 items-stretch">
            <div className="md:text-right md:pr-12 lg:pr-16 pb-6 md:pb-8 md:border-r md:border-black/[0.11]">
              <h6 className="text-[12px] font-normal leading-[1.25] tracking-[0.18em] uppercase text-[#A47E62] mb-2">
                QUALITY CRAFTSMANSHIP
              </h6>
              <h2 className="font-['Abril_Fatface',serif] font-normal text-4xl sm:text-5xl lg:text-[58px] leading-[1.05] uppercase text-[#111318]">
                DIVERSE RANGE OF HANDLOOM RUGS
              </h2>
            </div>
            <div className="md:pl-12 lg:pl-16 md:pt-28 lg:pt-36 pb-10 md:pb-12">
              <p className="max-w-[400px] text-[14px] lg:text-[15px] leading-[1.7] text-[#5F646F]">
                From hand-knotted Kashmir silk to New Zealand wool and flatweave kilims, our collection brings together heirloom materials, diverse weaves, and timeless proportions for every room.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Featured Piece Spotlight (50/50 Split) */}
      {featured && (
        <section className="bg-[#F1EEEA] pb-16 lg:pb-24 relative z-20">
          <div className="w-full max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-10 relative z-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 items-end">
              <div className="relative z-10 mb-0 bg-[#FFFFFF] rounded-none shadow-none overflow-hidden px-8 py-10 lg:px-10 lg:py-12 flex flex-col items-center justify-center text-center min-h-[440px] lg:min-h-[480px]">
                <Link
                  to={`/product/${featured.slug}`}
                  className="flex flex-col items-center gap-4 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62] focus-visible:ring-offset-2"
                >
                  <img
                    src={getProductImage(featured)}
                    alt={featured.name}
                    decoding="async"
                    className="w-auto max-h-[180px] lg:max-h-[200px] shrink-0 object-contain rounded-none"
                  />
                  <h3 className="font-['Abril_Fatface',serif] font-normal text-[28px] lg:text-[34px] leading-[1.15] text-[#111318]">
                    {featured.name}
                  </h3>
                  <p className="text-[14px] lg:text-[15px] leading-[1.6] text-[#5F646F] max-w-[38ch] line-clamp-3">
                    {featured.shortDescription}
                  </p>
                  <p className="text-[16px] lg:text-[17px] text-[#5F646F] font-medium">
                    {formatPrice(featured.basePrice)}
                  </p>
                </Link>
              </div>
              <div className="relative z-10 w-full overflow-hidden rounded-none shadow-none h-[380px] sm:h-[440px] lg:h-[480px] bg-[#FFFFFF]">
                <img
                  src={SPOTLIGHT_LIFESTYLE_IMAGE}
                  alt="Master artisan hand-knotting a wool rug on a traditional loom"
                  decoding="async"
                  className="w-full h-full object-cover object-[center_72%] rounded-none"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. Dark Photo Banner #2 (Discover Your Perfect Rug) */}
      <section
        className="relative z-10 w-full min-h-[680px] lg:min-h-[82vh] flex items-center justify-center py-28 lg:py-36 bg-[#111318] bg-cover bg-no-repeat bg-center bg-scroll lg:bg-fixed"
        style={{ backgroundImage: `url('${BANNER_TWO_IMAGE}')` }}
      >
        <div className="absolute inset-0 bg-[#111318]/35" aria-hidden="true" />
        <div className="max-w-[1060px] mx-auto px-5 sm:px-8 text-center relative z-10">
          <h6 className="text-[13px] font-normal leading-[1.25] tracking-[0.18em] uppercase text-[#FFFFFF]/90 mb-3">
            DISCOVER YOUR PERFECT RUG
          </h6>
          <h2 className="font-['Abril_Fatface',serif] font-normal text-3xl sm:text-5xl lg:text-[64px] xl:text-[68px] leading-[0.92] uppercase text-[#FFFFFF] mb-8">
            DISCOVER A WORLD OF POSSIBILITIES AND DESIGNS THAT MATCH YOUR STYLE
          </h2>
          <Link to="/shop" className={btnInverseOutline}>
            SHOP NOW
          </Link>
        </div>
      </section>

      {/* 9. The Collection (8-Product Grid) */}
      <section className="py-16 md:py-24 bg-[#F1EEEA]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center mb-10 lg:mb-12">
            <h6 className="text-[13px] md:text-[14px] font-normal leading-[1.25] tracking-[0.18em] uppercase text-[#A47E62] mb-2">
              ALL WEAVES
            </h6>
            <h2 className="font-['Abril_Fatface',serif] font-normal text-4xl sm:text-5xl lg:text-[58px] leading-[1.08] tracking-tight uppercase text-[#111318]">
              THE COLLECTION
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {collectionProducts.map((product) => (
              <ProductCard
                key={product._id || product.slug}
                product={product}
                formatPrice={formatPrice}
                onQuickAdd={handleQuickAdd}
              />
            ))}
          </div>
          <div className="mt-12 lg:mt-16 text-center">
            <Link to="/shop" className={btnPrimaryOutline}>
              VIEW ALL
            </Link>
          </div>
        </div>
      </section>

      {/* 10. Trade & B2B Dark Banner */}
      <section
        className="relative rounded-none shadow-none bg-[#111318] bg-cover bg-no-repeat bg-center bg-scroll lg:bg-fixed min-h-[560px] lg:min-h-[640px] flex items-center py-24 md:py-32"
        style={{ backgroundImage: `url('${BANNER_THREE_IMAGE}')` }}
      >
        <div className="absolute inset-0 bg-[#111318]/35" aria-hidden="true" />
        <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 relative z-10">
          <div className="md:pr-[50%]">
            <h6 className="text-[13px] font-normal leading-[1.25] tracking-[0.18em] uppercase text-[#FFFFFF]/85 mb-3">
              TRADE &amp; HOSPITALITY
            </h6>
            <h2 className="font-['Abril_Fatface',serif] font-normal text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] uppercase text-[#FFFFFF] mb-5">
              EXPLORE WORLD WEAVE
            </h2>
            <p className="text-[15px] leading-[1.7] text-[#FFFFFF]/90 max-w-[460px] mb-8">
              Partner with our weaving house for bespoke rugs crafted for interior designers, architects, and hospitality projects worldwide.
            </p>
            <Link to="/b2b" className={btnInverseOutline}>
              EXPLORE B2B
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials (Minimal Poppins Editorial Slider) */}
      <section
        className="bg-[#F1EEEA] border-t border-black/[0.11] py-28 md:py-36 lg:py-44"
        onMouseEnter={() => setIsReviewPaused(true)}
        onMouseLeave={() => setIsReviewPaused(false)}
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <h6 className="text-[12px] font-normal leading-[1.25] tracking-[0.2em] uppercase text-[#A47E62] mb-3">
            CLIENT VOICES
          </h6>

          <div className="grid">
            {displayedReviews.map((review, idx) => {
              const active = idx === safeReviewIndex;
              return (
                <div
                  key={review._id || idx}
                  aria-hidden={!active}
                  className={`col-start-1 row-start-1 flex flex-col items-center justify-center transition-opacity duration-300 ${
                    active ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <div
                    className="flex items-center justify-center gap-1 mb-7"
                    aria-label={`Rated ${review.rating ?? 5} out of 5`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${star <= (review.rating ?? 5)
                          ? 'fill-[#A47E62] text-[#A47E62]'
                          : 'text-[#5F646F]/25'
                          }`}
                      />
                    ))}
                  </div>

                  <blockquote className="font-['Poppins',sans-serif] text-xl sm:text-2xl lg:text-[32px] leading-[1.35] font-normal tracking-[-0.02em] text-[#111318]">
                    “{review.text ?? review.body ?? ''}”
                  </blockquote>

                  <div className="mt-10 inline-flex items-center gap-3.5 text-left">
                    <div
                      className="w-11 h-11 rounded-full bg-[#111318] text-[#F1EEEA] flex items-center justify-center text-[13px] font-medium shrink-0"
                      aria-hidden="true"
                    >
                      {getInitials(review.name)}
                    </div>
                    <div>
                      <p className="text-[13px] font-medium text-[#111318] leading-tight">
                        {review.name}
                      </p>
                      {(review.role || review.city || review.product) && (
                        <p className="text-[12px] text-[#5F646F]/75 leading-tight mt-0.5">
                          {review.role || review.city || review.product}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {displayedReviews.length > 1 && (
            <div className="mt-16 flex items-center justify-center gap-2">
              {displayedReviews.map((review, idx) => (
                <button
                  key={review._id || idx}
                  type="button"
                  onClick={() => setActiveReview(idx)}
                  aria-label={`Show testimonial ${idx + 1}`}
                  aria-pressed={idx === safeReviewIndex}
                  className="py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
                >
                  <span
                    className={
                      idx === safeReviewIndex
                        ? 'block w-10 h-[5px] rounded-full bg-[#111318] transition-all duration-300'
                        : 'block w-[5px] h-[5px] rounded-full bg-[#111318]/25 hover:bg-[#111318]/50 transition-all duration-300'
                    }
                  />
                </button>
              ))}
            </div>
          )}

          <div className="mt-8">
            <button
              type="button"
              onClick={() => {
                setShowReviewModal(true);
                setReviewSubmitted(false);
              }}
              className="text-[12px] uppercase tracking-[0.14em] text-[#5F646F]/60 hover:text-[#111318] underline underline-offset-4 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
            >
              WRITE A REVIEW
            </button>
          </div>
        </div>
      </section>

      {/* 12. Newsletter (Join the Inner Circle) */}
      <section className="bg-[#F1EEEA] border-t border-black/[0.11] py-24 md:py-32">
        <div className="max-w-[750px] mx-auto px-5 sm:px-8 text-center">
          <h6 className="text-[12px] font-normal leading-[1.25] tracking-[0.2em] uppercase text-[#A47E62] mb-3">
            THE INNER CIRCLE
          </h6>
          <h2 className="font-['Abril_Fatface',serif] font-normal text-4xl sm:text-5xl lg:text-[52px] leading-[1.1] text-[#111318] mb-4">
            Join the Inner Circle
          </h2>
          <p className="text-[15px] leading-[1.7] text-[#5F646F] max-w-[520px] mx-auto mb-10">
            Early access to new handloom weaves, studio notes, and private previews — plus 10% off your first order.
          </p>

          {subscribed ? (
            <div className="py-4">
              <p className="text-[12px] font-normal tracking-[0.18em] uppercase text-[#A47E62] mb-2">
                THANK YOU FOR SUBSCRIBING
              </p>
              <p className="text-[14px] text-[#111318]">
                Welcome to the inner circle. Check your inbox for your 10% welcome discount.
              </p>
            </div>
          ) : (
            <>
              <form
                className="flex flex-col sm:flex-row items-stretch justify-center gap-3 max-w-[540px] mx-auto"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (email.trim()) {
                    setSubscribed(true);
                    setEmail('');
                  }
                }}
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Your email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className="flex-1 bg-[#F9FAFB] rounded-[2px] border border-black/[0.11] px-4 py-3.5 text-[14px] text-[#111318] placeholder:text-[#5F646F]/60 focus:outline-none focus:border-[#A47E62]"
                />
                <button type="submit" className={`${btnPrimaryOutline} whitespace-nowrap`}>
                  SUBSCRIBE
                </button>
              </form>
              <p className="text-[12px] text-[#5F646F]/60 mt-4">
                No spam, ever. Unsubscribe anytime.
              </p>
            </>
          )}
        </div>
      </section>

      {showReviewModal && (
        <div
          className="fixed inset-0 z-50 bg-[#111318]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          onClick={() => setShowReviewModal(false)}
        >
          <div
            className="bg-[#FFFFFF] rounded-none shadow-none border border-black/[0.11] w-full max-w-[540px] p-8 sm:p-11 relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowReviewModal(false)}
              aria-label="Close review modal"
              className="absolute top-6 right-6 p-1 text-[#5F646F] hover:text-[#111318] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3
              id="review-modal-title"
              className="font-['Abril_Fatface',serif] font-normal text-[28px] sm:text-[32px] leading-[1.15] text-[#111318] mb-2"
            >
              Write a Review
            </h3>
            <p className="text-[14px] text-[#5F646F] mb-6">
              Share your experience with our handcrafted rugs.
            </p>

            {reviewSubmitted ? (
              <div className="py-6 text-center">
                <p className="text-[15px] leading-[1.7] text-[#5F646F] mb-8">
                  Thank you — your review has been submitted and will appear after approval.
                </p>
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className={btnPrimaryOutline}
                >
                  CLOSE
                </button>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="review-name"
                    className="block uppercase text-[12px] tracking-[0.14em] text-[#5F646F] mb-1.5"
                  >
                    Your Name *
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    value={reviewForm.name}
                    onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                    placeholder="e.g. Priya Sharma"
                    required
                    className="w-full bg-[#F9FAFB] rounded-[2px] border border-black/[0.11] px-4 py-3 text-[14px] text-[#111318] focus:outline-none focus:border-[#A47E62]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-role"
                    className="block uppercase text-[12px] tracking-[0.14em] text-[#5F646F] mb-1.5"
                  >
                    Your Role / Title
                  </label>
                  <input
                    id="review-role"
                    type="text"
                    value={reviewForm.role}
                    onChange={(e) => setReviewForm({ ...reviewForm, role: e.target.value })}
                    placeholder="e.g. Interior Designer"
                    className="w-full bg-[#F9FAFB] rounded-[2px] border border-black/[0.11] px-4 py-3 text-[14px] text-[#111318] focus:outline-none focus:border-[#A47E62]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-text"
                    className="block uppercase text-[12px] tracking-[0.14em] text-[#5F646F] mb-1.5"
                  >
                    Your Review *
                  </label>
                  <textarea
                    id="review-text"
                    value={reviewForm.text}
                    onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
                    placeholder="Tell us about your experience..."
                    required
                    rows={4}
                    className="w-full bg-[#F9FAFB] rounded-[2px] border border-black/[0.11] px-4 py-3 text-[14px] text-[#111318] focus:outline-none focus:border-[#A47E62] resize-none"
                  />
                </div>

                <div>
                  <span className="block uppercase text-[12px] tracking-[0.14em] text-[#5F646F] mb-2">
                    Rating *
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                        aria-label={`Rate ${star} out of 5`}
                        className="p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
                      >
                        <Star
                          className={`w-5 h-5 ${star <= reviewForm.rating
                            ? 'fill-[#A47E62] text-[#A47E62]'
                            : 'text-[#5F646F]/30'
                            }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-[13px] text-[#5F646F]">{reviewForm.rating}/5</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className={`${btnPrimaryOutline} w-full text-center disabled:opacity-50`}
                >
                  {reviewSubmitting ? 'SUBMITTING...' : 'SUBMIT REVIEW'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
