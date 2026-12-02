import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Heart, X, Star, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../utils/api';
import { staticProducts, staticCollections } from '../data/products';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { InfiniteSlider } from '@/components/ui/logo-marquee';
import TestimonialMarquee from '@/components/ui/testimonial-marquee';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const heroBackgroundImages = [
  {
    src: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/e_upscale/w_2048,c_limit,q_auto:best,f_auto/v1796233255/world-weave-rugs/hero-bg-1.jpg',
    alt: 'Bright bedroom styled with an olive textured hand-knotted rug',
    position: 'object-[50%_75%]',
  },
  {
    src: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/e_upscale/w_2048,c_limit,q_auto:best,f_auto/v1796233256/world-weave-rugs/hero-bg-2.jpg',
    alt: 'Modern living room with a burgundy watercolor hand-knotted rug',
    position: 'object-[50%_65%]',
  },
  {
    src: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/e_upscale/w_2048,c_limit,q_auto:best,f_auto/v1796233257/world-weave-rugs/hero-bg-3.jpg',
    alt: 'Artisan living room featuring a deep plum silk-blend rug',
    position: 'object-[50%_70%]',
  },
];

const collectionCards = [
  { label: 'Modern series', title: 'Abstract', desc: 'Fluid forms and organic shapes for the contemporary soul', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/w_1200,c_scale,e_sharpen:60,q_auto:best,f_auto/v1796233073/world-weave-rugs/cwsdykseelawkvn1nqha.jpg' },
  { label: 'Structural balance', title: 'Geometric', desc: 'Precise patterns creating harmony and order in your living space', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/w_1200,c_scale,e_sharpen:60,q_auto:best,f_auto/v1796233073/world-weave-rugs/c3enorqepjrxmgttpb17.jpg' },
  { label: 'Timeless classics', title: 'Heritage', desc: 'Honoring centuries of craftsmanship with enduring motifs', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/w_1200,c_scale,e_sharpen:60,q_auto:best,f_auto/v1796233073/world-weave-rugs/ydkgszlfaaove78zmllo.jpg' },
];

export default function LandingPage() {
  const [searchParams] = useSearchParams();
  const [heroIndex, setHeroIndex] = useState(0);
  const [products, setProducts] = useState(staticProducts);
  const [activeFilter, setActiveFilter] = useState(() => searchParams.get('category') || 'All');

  useEffect(() => {
    const id = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroBackgroundImages.length);
    }, 6000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) setActiveFilter(cat);
  }, [searchParams]);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: '', role: '', text: '', rating: 5 });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const { cart, addToCart, removeItem } = useCart();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();

  const handleQuickAdd = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    const existing = cart.items?.find((item) => item.productId === product._id);
    if (existing) {
      removeItem(existing._id);
      return;
    }
    const variant = product.variants?.[0];
    const size = variant?.sizes?.[0];
    const productImage = variant?.color?.images?.[0] || product?.images?.[0] || '';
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
      productImage
    );
  };

  useEffect(() => {
    async function load() {
      const [prodData, reviewData] = await Promise.all([
        api.getProducts(),
        api.getReviews(),
      ]);
      if (prodData?.length) {
        const dbSlugs = new Set(prodData.map(p => p.slug));
        const uniqueStatic = staticProducts.filter(p => !dbSlugs.has(p.slug));
        setProducts([...prodData, ...uniqueStatic]);
      }
      if (reviewData?.length) setReviews(reviewData);
    }
    load();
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

  const MAX_NEW_ARRIVALS = 8;
  const flaggedNewArrivals = products.filter((p) => p.isNewArrival);
  const newArrivalPool = flaggedNewArrivals.length > 0 ? flaggedNewArrivals : products.slice(0, MAX_NEW_ARRIVALS);
  const categories = ['All', ...new Set(newArrivalPool.map((p) => p.category).filter(Boolean))];
  const filtered = (
    activeFilter === 'All'
      ? newArrivalPool
      : newArrivalPool.filter((p) => p.category === activeFilter)
  ).slice(0, MAX_NEW_ARRIVALS);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0 bg-black">
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/65 z-10"></div>
          {heroBackgroundImages.map((item, idx) => (
            <img
              key={item.src}
              src={item.src}
              alt={item.alt}
              decoding="async"
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              className={`absolute inset-0 w-full h-full object-cover ${item.position} transition-opacity duration-[2000ms] ease-in-out ${
                idx === heroIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
        </div>
        <div className="relative z-20 text-center max-w-4xl px-5 sm:px-6 pt-24 pb-12 sm:pt-20 sm:pb-8 fade-in-up">
          <span className="inline-block py-1 px-3 border border-white/30 rounded-full text-xs font-medium tracking-[0.2em] uppercase text-white mb-6 bg-white/10 backdrop-blur-sm">
            Hand-Knotted Artistry
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-light text-white mb-4 sm:mb-6 tracking-tight">
            Custom Rugs <br /> <span className="italic font-serif">&amp; Carpets</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-white/90 max-w-2xl mx-auto mb-6 sm:mb-10 font-light leading-relaxed">
            Elevate your space with handcrafted designs crafted for the discerning home. Experience the warmth of true luxury underfoot.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/customize"
              className="bg-primary hover:bg-[#0da640] text-white px-8 py-4 rounded-lg font-bold tracking-wide transition-all duration-300 shadow-[0_0_20px_rgba(15,189,73,0.3)] hover:shadow-[0_0_30px_rgba(15,189,73,0.5)] uppercase text-sm"
            >
              Start Your Journey
            </Link>
            <a
              href="#collections"
              className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white px-8 py-4 rounded-lg font-bold tracking-wide transition-all duration-300 uppercase text-sm"
            >
              View Collections
            </a>
          </div>
        </div>
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 animate-bounce text-white/50 hidden sm:block">
          <span className="material-symbols-outlined text-3xl">keyboard_arrow_down</span>
        </div>
      </section>


      {/* Eco-Friendly Commitment Banner */}
      <section className="py-10 sm:py-14 bg-[#FAF6EF] border-b border-[#E7DFD3]">
        <div className="w-full px-3 sm:px-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
          <InfiniteSlider gap={96} duration={38} durationOnHover={80}>
            {[
              { icon: 'eco', label: 'Eco-Friendly & Sustainable', sub: 'Certified responsible craftsmanship' },
              { icon: 'compost', label: 'Natural Dyes', sub: 'Plant-based colors' },
              { icon: 'water_drop', label: 'Low Water', sub: '60% less water used' },
              { icon: 'volunteer_activism', label: 'Fair Trade', sub: 'Ethically sourced' },
              { icon: 'recycling', label: 'Zero Waste', sub: 'Recycled packaging' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3.5 sm:gap-4 shrink-0 group cursor-default py-1">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                  <span className="material-symbols-outlined text-2xl sm:text-3xl text-primary">{item.icon}</span>
                </div>
                <div>
                  <p className="text-base sm:text-lg font-bold text-slate-900 whitespace-nowrap leading-snug">{item.label}</p>
                  <p className="text-xs sm:text-sm text-slate-500 whitespace-nowrap">{item.sub}</p>
                </div>
              </div>
            ))}
          </InfiniteSlider>
        </div>
      </section>

      {/* Curated Collections (Triptych) */}
      <section id="collections" className="scroll-mt-20 overflow-x-hidden py-14 sm:py-20 md:py-28 bg-[#FAF6EF] border-b border-[#E7DFD3]">
       <div className="max-w-[1600px] mx-auto px-4 sm:px-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 border-b border-[#E7DFD3] pb-8 sm:pb-10 mb-10 sm:mb-14">
            <div>
              <h2 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-light tracking-[-0.01em] text-[#1C1917] leading-none">
                Curated Collections
              </h2>
              <div className="mt-4 sm:mt-5 h-[1.5px] w-14 bg-[#6B755E]" />
            </div>
            <p className="text-[#6B655C] max-w-[400px] text-sm sm:text-[15px] leading-relaxed font-light">
              Explore our distinct aesthetic categories, each telling a unique story of texture, color, and tradition.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
            {collectionCards.map((card, i) => (
              <Link
                key={i}
                to={`/product/${products[i]?.slug || products[0]?.slug}`}
                className="group flex flex-col rounded-2xl bg-white border border-[#E7DFD3] p-3 sm:p-4 shadow-sm hover:shadow-md hover:border-[#D5C9B8] transition-[border-color,box-shadow] duration-200 ease-out cursor-pointer"
              >
                <div className="aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#F4EEE4]">
                  <img
                    src={card.img}
                    alt={card.title}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="pt-4 pb-1 px-1 flex flex-col flex-1 justify-between">
                  <div>
                    <span className="text-xs font-medium text-[#6B755E] block mb-1">
                      {card.label}
                    </span>
                    <h3 className="font-serif text-2xl sm:text-[28px] font-normal text-[#1C1917] leading-tight mb-2 group-hover:text-[#6B755E] transition-colors duration-200 ease-out">
                      {card.title}
                    </h3>
                    <p className="text-[#6B655C] text-sm leading-relaxed mb-4">
                      {card.desc}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[#1C1917] group-hover:text-[#6B755E] transition-colors duration-200 ease-out pt-3 border-t border-[#F0E9DD]">
                    Explore collection
                    <ArrowRight className="size-4 stroke-[1.5] transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="py-14 sm:py-20 lg:py-24 bg-[#FAF6EF]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-5">
          <div className="flex items-center justify-between mb-6 sm:mb-10">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-light text-slate-900">New Arrivals</h2>
            <Link to="/shop" className="group flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold uppercase tracking-widest text-primary hover:text-slate-900 transition-colors">
              View All
              <span className="material-symbols-outlined text-lg transition-transform group-hover:translate-x-1">arrow_forward</span>
            </Link>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-8 sm:mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
                  activeFilter === cat
                    ? 'bg-primary text-white shadow-md'
                    : 'bg-[#e7f3eb] text-[#0d1b12] hover:bg-primary/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-x-3 sm:gap-x-6 gap-y-7 sm:gap-y-12">
            {filtered.map((product, i) => (
              <motion.div
                key={product._id || i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { duration: 0.5, delay: i * 0.08 } } }}
              >
                <Link to={`/product/${product.slug}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-slate-100 mb-2 sm:mb-4">
                    {product.isBestseller && (
                      <span className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 bg-white/90 backdrop-blur text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-slate-900">
                        Best Seller
                      </span>
                    )}
                    {product.isNewArrival && (
                      <span className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 bg-primary text-white backdrop-blur text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
                        New
                      </span>
                    )}
                    <img
                      src={product.images?.[0]}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {(() => {
                      const isWishlisted = cart.items?.some((item) => item.productId === product._id);
                      return (
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, product)}
                          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                          aria-pressed={isWishlisted}
                          className={`absolute bottom-2.5 right-2.5 sm:bottom-3.5 sm:right-3.5 h-9 sm:h-10 flex items-center justify-center gap-1.5 rounded-full border shadow-md transition-all duration-300 z-10 ${
                            isWishlisted
                              ? 'px-3 bg-primary text-white border-primary opacity-100 translate-y-0'
                              : 'w-9 sm:w-10 bg-white/95 border-black/5 text-slate-900 opacity-100 translate-y-0 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 hover:bg-primary hover:text-white hover:border-primary'
                          }`}
                        >
                          <Heart className={`w-4 h-4 shrink-0 ${isWishlisted ? 'fill-current' : 'stroke-[1.75]'}`} />
                          {isWishlisted && (
                            <span className="text-[11px] sm:text-xs font-semibold whitespace-nowrap">
                              Added to Wishlist
                            </span>
                          )}
                        </button>
                      );
                    })()}
                    {/* Eco badge */}
                    <span className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10 bg-primary/90 backdrop-blur text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 sm:px-2 py-0.5 sm:py-1 rounded flex items-center gap-0.5 sm:gap-1">
                      <span className="material-symbols-outlined text-[11px] sm:text-xs">eco</span> Eco
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">{product.collection}</p>
                    <h3 className="text-sm sm:text-lg font-medium text-slate-900 group-hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
                    <div className="flex flex-wrap items-center gap-1 sm:gap-2 mt-1">
                      <p className="text-xs sm:text-sm font-semibold text-slate-700">From {formatPrice(product.basePrice)}</p>
                      {product.originalPrice && product.originalPrice > product.basePrice && (
                        <p className="text-xs text-slate-400 line-through">{formatPrice(product.originalPrice)}</p>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Customize Section */}
      <section className="relative py-16 sm:py-24 md:py-28 bg-[#0A2E18] text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full opacity-10 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
            <pattern id="pattern-circles" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="1.5" fill="#ffffff" />
            </pattern>
            <rect x="0" y="0" width="100%" height="100%" fill="url(#pattern-circles)" />
          </svg>
        </div>
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="w-full lg:w-1/2">
              <span className="text-primary font-bold tracking-[0.2em] uppercase text-xs sm:text-sm mb-3 sm:mb-4 block">Customization Service</span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-light mb-6 sm:mb-8 leading-tight">
                Designed by You, <br />
                <span className="italic text-white/80 font-serif">Crafted by Masters.</span>
              </h2>
              <div className="space-y-6 sm:space-y-8">
                <div className="flex gap-4 sm:gap-6">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-primary/30 flex items-center justify-center shrink-0 bg-primary/10 text-primary">
                    <span className="material-symbols-outlined">palette</span>
                  </div>
                  <div>
                    <h4 className="text-lg sm:text-xl font-medium mb-1.5 sm:mb-2">Color Match</h4>
                    <p className="text-white/60 font-light text-sm sm:text-base leading-relaxed">Choose from over 2,000 distinct wool and silk dyes to perfectly match your interior palette.</p>
                  </div>
                </div>
                <div className="flex gap-4 sm:gap-6">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-primary/30 flex items-center justify-center shrink-0 bg-primary/10 text-primary">
                    <span className="material-symbols-outlined">straighten</span>
                  </div>
                  <div>
                    <h4 className="text-lg sm:text-xl font-medium mb-1.5 sm:mb-2">Perfect Sizing</h4>
                    <p className="text-white/60 font-light text-sm sm:text-base leading-relaxed">Whether it's a grand hallway or a cozy nook, we loom specifically to your dimensions.</p>
                  </div>
                </div>
              </div>
              <div className="mt-8 sm:mt-12">
                <Link to="/customize" className="bg-white text-[#0A2E18] hover:bg-primary hover:text-white px-7 sm:px-8 py-3.5 sm:py-4 rounded-lg font-bold tracking-wide transition-colors duration-300 uppercase text-xs sm:text-sm inline-block">
                  Consult a Designer
                </Link>
              </div>
            </div>
            <div className="w-full lg:w-1/2">
              <div className="relative max-w-[600px] mx-auto lg:ml-auto">
                <div className="relative z-10 aspect-square rounded-lg overflow-hidden border border-white/10 shadow-2xl">
                  <img
                    src="https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1796237810/world-weave-rugs/customize-showcase.jpg"
                    alt="Custom emerald green hand-knotted rug in a cozy reading corner"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="absolute top-6 -right-6 w-full h-full border border-primary/30 rounded-lg -z-0 hidden lg:block"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial / Journal Teaser */}
      <section className="py-16 sm:py-24 bg-[#FAF6EF] border-b border-[#E7DFD3]">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5">
          <div className="flex items-center justify-between mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl font-light text-slate-900">From The Journal</h2>
            <Link to="/journal" className="group flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary hover:text-slate-900 transition-colors">
              View All
              <span className="material-symbols-outlined text-lg transition-transform group-hover:translate-x-1">arrow_forward</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              { cat: 'Craftsmanship', title: 'Handknotted Rugs: The Oldest Weaving Method', desc: 'Knotted-pile carpets have piles made from the cut ends of warp-weft knots. Each knot is tied individually by hand, creating pieces that last generations.', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1796237811/world-weave-rugs/journal-1.jpg', position: 'object-center' },
              { cat: 'Interior Trends', title: 'Minimalism in 2025: Texture over Color', desc: 'Discover how leading designers are using high-pile rugs to add warmth to minimalist spaces without adding visual clutter.', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1796237812/world-weave-rugs/journal-2.jpg', position: 'object-[50%_70%]' },
              { cat: 'Care Guide', title: 'Preserving the Knot: Hand-knotted Rug Care', desc: 'Essential tips for maintaining the vibrancy and structural integrity of your luxury heirloom pieces for generations.', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1796237813/world-weave-rugs/journal-3.jpg', position: 'object-[50%_35%]' },
            ].map((article, i) => (
              <Link to="/journal" key={i} className="group bg-white rounded-xl overflow-hidden border border-slate-200 shadow-md hover:shadow-xl hover:border-slate-300 transition-all">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={article.img} alt={article.title} decoding="async" className={`w-full h-full object-cover ${article.position} transition-transform duration-700 group-hover:scale-110`} />
                </div>
                <div className="p-5 sm:p-6">
                  <span className="text-primary text-xs font-bold uppercase tracking-widest mb-2 block">{article.cat}</span>
                  <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors line-clamp-2">{article.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 mb-3">{article.desc}</p>
                  <span className="text-xs font-bold text-primary group-hover:underline">Read More →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sustainability Section */}
      <section className="py-16 sm:py-24 md:py-28 bg-[#FAF6EF] border-b border-[#E7DFD3] overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            {/* Image side */}
            <div className="w-full lg:w-1/2 relative mb-2 lg:mb-0">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="https://res.cloudinary.com/dhyjy3pnz/image/upload/q_auto:best,f_auto/v1796237814/world-weave-rugs/sustainability-showcase.jpg"
                  alt="Family relaxing together on an eco-friendly hand-knotted rug"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              {/* Floating stat card */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="absolute bottom-3 right-3 sm:-bottom-5 sm:right-4 bg-white rounded-xl shadow-xl border border-gray-100 p-3.5 sm:p-5 w-44 sm:w-56"
              >
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary text-lg sm:text-2xl">forest</span>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">12,000+</p>
                    <p className="text-[11px] text-slate-500">Trees planted this year</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Content side */}
            <div className="w-full lg:w-1/2">
              <span className="text-primary font-bold tracking-[0.2em] uppercase text-sm mb-4 block flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">eco</span>
                Our Commitment
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-light text-slate-900 mb-6 leading-tight">
                Luxury That <br />
                <span className="italic font-serif">Loves the Planet</span>
              </h2>
              <p className="text-slate-600 leading-relaxed mb-8">
                Every rug we create is a promise — to the artisan who weaves it, to the home it graces, and to the earth it comes from. We use only natural, biodegradable materials and plant-based dyes.
              </p>

              <div className="space-y-5 mb-10">
                {[
                  { icon: 'spa', title: 'Organic Materials', desc: '100% natural wool, silk, jute, and cotton — no synthetics, ever.' },
                  { icon: 'water_drop', title: 'Water Conservation', desc: 'Our dyeing process uses 60% less water than industry standard.' },
                  { icon: 'groups', title: 'Fair Wages', desc: 'Every artisan earns above living wage with healthcare benefits.' },
                  { icon: 'package_2', title: 'Plastic-Free Shipping', desc: 'Recycled kraft paper and biodegradable packaging only.' },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { duration: 0.4, delay: i * 0.1 } } }}
                    className="flex gap-4 group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                      <span className="material-symbols-outlined text-lg text-primary group-hover:text-white transition-colors">{item.icon}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                      <p className="text-slate-500 text-sm">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 bg-[#e8f5e9] rounded-full px-4 py-2">
                  <span className="material-symbols-outlined text-primary text-sm">verified</span>
                  <span className="text-xs font-bold text-slate-700">Ethically Certified</span>
                </div>
                <div className="flex items-center gap-2 bg-[#e8f5e9] rounded-full px-4 py-2">
                  <span className="material-symbols-outlined text-primary text-sm">verified</span>
                  <span className="text-xs font-bold text-slate-700">Safe Materials</span>
                </div>
                <div className="flex items-center gap-2 bg-[#e8f5e9] rounded-full px-4 py-2">
                  <span className="material-symbols-outlined text-primary text-sm">verified</span>
                  <span className="text-xs font-bold text-slate-700">Carbon Neutral</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials — Dynamic from DB */}
      {reviews.length > 0 && (
        <section className="py-16 sm:py-24 bg-[#FAF6EF]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
            <div className="text-center mb-12 sm:mb-16">
              <span className="text-primary font-bold tracking-[0.2em] uppercase text-sm mb-3 block">Testimonials</span>
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-light text-slate-900 mb-4">What Our Customers Say</h2>
              <div className="h-1 w-20 bg-primary mx-auto"></div>
            </div>
            <TestimonialMarquee reviews={reviews} fadeFromClass="from-[#FAF6EF]" />
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
              <button
                onClick={() => { setShowReviewModal(true); setReviewSubmitted(false); }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-primary/90 text-white text-sm font-bold uppercase tracking-widest transition-all shadow-lg shadow-primary/20"
              >
                <span className="material-symbols-outlined text-lg">edit</span>
                Write a Review
              </button>
              <Link to="/about" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary hover:text-slate-900 transition-colors">
                Read All Reviews
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Write a Review Modal */}
      <AnimatePresence>
        {showReviewModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowReviewModal(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            >
            <div className="w-full max-w-lg bg-[#FAF6EF] rounded-2xl border border-[#E7DFD3] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="relative bg-white px-6 sm:px-8 pt-7 pb-5 border-b border-[#E7DFD3]">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  aria-label="Close review modal"
                  className="absolute top-5 right-5 size-8 rounded-full flex items-center justify-center text-[#6B655C] hover:text-[#1C1917] hover:bg-[#FAF6EF] transition-colors"
                >
                  <X className="size-4" />
                </button>
                <span className="text-[#6B755E] text-[10px] font-medium tracking-[0.22em] uppercase block mb-1.5">
                  Customer Feedback
                </span>
                <h3 className="font-serif text-2xl sm:text-[28px] font-light text-[#1C1917] tracking-wide leading-tight">
                  Write a Review
                </h3>
                <p className="text-[#6B655C] text-xs sm:text-sm font-light mt-1">
                  Share your experience with our handcrafted rugs
                </p>
              </div>
              {reviewSubmitted ? (
                <div className="px-6 sm:px-8 py-12 text-center bg-white">
                  <div className="w-14 h-14 rounded-full bg-[#6B755E]/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="size-7 text-[#6B755E]" />
                  </div>
                  <h4 className="font-serif text-2xl font-light text-[#1C1917] mb-2">Thank You</h4>
                  <p className="text-sm text-[#6B655C] font-light mb-6 max-w-xs mx-auto">
                    Your review has been submitted and will appear after approval.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="px-7 py-2.5 rounded-xl bg-[#1C1917] text-white text-xs font-medium uppercase tracking-[0.18em] hover:bg-[#6B755E] transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="px-6 sm:px-8 py-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B655C] mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        value={reviewForm.name}
                        onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                        placeholder="e.g. Priya Sharma"
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7DFD3] text-[#1C1917] placeholder:text-[#A8A095] focus:border-[#6B755E] focus:ring-2 focus:ring-[#6B755E]/15 outline-none transition-all text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B655C] mb-1.5">
                        Your Role / Title
                      </label>
                      <input
                        type="text"
                        value={reviewForm.role}
                        onChange={(e) => setReviewForm({ ...reviewForm, role: e.target.value })}
                        placeholder="e.g. Interior Designer"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7DFD3] text-[#1C1917] placeholder:text-[#A8A095] focus:border-[#6B755E] focus:ring-2 focus:ring-[#6B755E]/15 outline-none transition-all text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B655C] mb-1.5">
                      Your Review *
                    </label>
                    <textarea
                      value={reviewForm.text}
                      onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
                      placeholder="Tell us about your experience..."
                      required
                      rows={4}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E7DFD3] text-[#1C1917] placeholder:text-[#A8A095] focus:border-[#6B755E] focus:ring-2 focus:ring-[#6B755E]/15 outline-none transition-all text-sm resize-none"
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-white border border-[#E7DFD3] px-4 py-3">
                    <label className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B655C]">
                      Rating *
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                          aria-label={`Rate ${star} out of 5`}
                          className="p-0.5 transition-transform hover:scale-110"
                        >
                          <Star
                            className={`size-5 ${
                              star <= reviewForm.rating
                                ? 'fill-[#C59B43] text-[#C59B43]'
                                : 'text-[#D6CFC2]'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-xs text-[#6B655C] font-medium">
                        {reviewForm.rating}/5
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowReviewModal(false)}
                      className="flex-1 px-4 py-3 rounded-xl border border-[#E7DFD3] bg-white text-xs font-medium uppercase tracking-[0.16em] text-[#6B655C] hover:text-[#1C1917] hover:border-[#C9BFA9] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="flex-1 px-4 py-3 rounded-xl bg-[#1C1917] hover:bg-[#6B755E] text-white text-xs font-medium uppercase tracking-[0.16em] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {reviewSubmitting ? (
                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>
                      ) : (
                        <><Send className="size-3.5" /> Submit Review</>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Newsletter */}
      <section className="py-20 border-t border-[#E7DFD3] bg-[#FAF6EF]">
        <div className="max-w-2xl mx-auto px-6 text-center">
          {subscribed ? (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-8">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-3xl text-primary">check_circle</span>
              </div>
              <h3 className="text-2xl font-medium mb-2 text-slate-900">You're In!</h3>
              <p className="text-slate-500">Welcome to the inner circle. Check your inbox for a 10% welcome discount.</p>
            </motion.div>
          ) : (
            <>
              <span className="material-symbols-outlined text-4xl text-primary mb-4">mail</span>
              <h3 className="text-2xl font-medium mb-2 text-slate-900">Join the Inner Circle</h3>
              <p className="text-slate-600 mb-2">Subscribe for early access to new collections, exclusive offers, and design inspiration.</p>
              <p className="text-primary font-bold text-sm mb-8">Get 10% off your first order</p>
              <form className="flex flex-col sm:flex-row gap-3" onSubmit={(e) => { e.preventDefault(); if (email.trim()) { setSubscribed(true); setEmail(''); } }}>
                <input
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary text-slate-900"
                  placeholder="Your email address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit" className="bg-slate-900 text-white font-bold uppercase tracking-wider px-6 py-3 rounded-lg hover:bg-primary hover:text-white transition-colors">
                  Subscribe
                </button>
              </form>
              <p className="text-xs text-slate-400 mt-4">No spam, ever. Unsubscribe anytime.</p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
