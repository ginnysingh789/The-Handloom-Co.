import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Heart, Menu, X, ChevronDown, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext';
import SearchOverlay from '../common/SearchOverlay';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPopup,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu-1';
import { cn } from '@/lib/utils';
import { GooeyInput } from '@/components/ui/gooey-input';

const collectionItems = [
  {
    title: 'Persian & Heritage',
    to: '/?category=Persian#collections',
    description: 'Hand-knotted pure silk & wool rugs with timeless floral medallions.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955268/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_3.jpg',
  },
  {
    title: 'Modern & Abstract',
    to: '/?category=Modern#collections',
    description: 'Fluid forms and organic textures crafted for contemporary living spaces.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955276/world-weave-rugs/1771944039726-25070a19-06bc-4ecc-91ed-89efdec00c1aNEW__3.jpg',
  },
  {
    title: 'Geometric Series',
    to: '/?category=All#collections',
    description: 'Precise structural patterns creating harmony and order in every room.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955272/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_68.jpg',
  },
  {
    title: 'Flatweave & Kilim',
    to: '/?category=Natural#collections',
    description: 'Lightweight reversible handloom weaves with rich artisan character.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955271/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_44.jpg',
  },
];

const bespokeItems = [
  {
    title: 'Custom Rug Studio',
    to: '/customize',
    description: 'Design bespoke dimensions, motifs, and yarn palettes tailored to your home.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955283/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_19.jpg',
  },
  {
    title: 'B2B & Trade Program',
    to: '/b2b',
    description: 'Wholesale & hospitality partnerships for architects and interior designers.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955288/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_26.jpg',
  },
  {
    title: 'Global Logistics',
    to: '/b2b#services',
    description: 'Export-grade packing with reliable FOB, CIF, and DDP international delivery.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955281/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_18.jpg',
  },
  {
    title: 'Studio Photography',
    to: '/b2b#services',
    description: 'Catalogue-ready e-commerce stills and lifestyle imagery for trade partners.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955284/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_22.jpg',
  },
];

const craftItems = [
  {
    title: 'Hand-Knotted Rugs',
    to: '/journal#handknotted-rugs',
    description: 'Each knot individually tied by hand for heirloom durability and intricate detail.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955267/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_2.jpg',
  },
  {
    title: 'Flatweave Rugs',
    to: '/journal#flatweave-rugs',
    description: 'Lightweight, reversible weaves crafted by synchronizing warp and weft by hand.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955271/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_44.jpg',
  },
  {
    title: 'Hand-Woven Loom',
    to: '/journal#hand-woven-rugs',
    description: 'Shuttle-woven on traditional looms for organic texture and quiet warmth.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955264/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_1.jpg',
  },
  {
    title: 'Kilim Weave Rugs',
    to: '/journal#kilim-weave-rugs',
    description: 'Flat-woven tapestries featuring bold tribal motifs and vibrant geometric forms.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955274/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_73.jpg',
  },
];

const aboutItems = [
  {
    title: 'Our Heritage',
    to: '/about',
    description: 'Generations of master weavers preserving centuries-old carpet artistry.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955280/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_17.jpg',
  },
  {
    title: 'The Weaving Craft',
    to: '/journal',
    description: 'Explore hand-knotted, flatweave, hand-woven, and kilim techniques.',
    img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955267/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_2.jpg',
  },
];

const shopItems = [
  { label: 'All Rugs & Carpets', to: '/shop' },
  { label: 'Persian Silk', to: '/shop?category=Persian' },
  { label: 'Modern & Contemporary', to: '/shop?category=Modern' },
  { label: 'Bohemian Kilim', to: '/shop?category=Bohemian' },
  { label: 'Traditional & Mughal', to: '/shop?category=Traditional' },
  { label: 'Natural & Jute', to: '/shop?category=Natural' },
  { label: 'Vintage Revival', to: '/shop?category=Vintage' },
];

const designRugItems = [
  { label: 'Custom Rug Studio', to: '/customize' },
  { label: 'Patterns & Motifs', to: '/customize' },
  { label: 'Sizes & Custom Shapes', to: '/customize' },
  { label: 'Color Palettes & Yarns', to: '/customize' },
  { label: 'B2B Custom Orders', to: '/b2b' },
];

const DARK_HERO_ROUTES = ['/', '/customize', '/b2b', '/about', '/journal'];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchKey, setSearchKey] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const isAnyMenuOpenRef = useRef(false);
  const [navValue, setNavValue] = useState(null);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const currencyRef = useRef(null);
  const { cartCount } = useCart();
  const { currency, currencies, setCurrencyCode } = useCurrency();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setNavValue(null);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  const handleParentNav = (to) => (e) => {
    e.currentTarget.blur();
    setNavValue(null);
    navigate(to);
  };

  useEffect(() => {
    if (!currencyOpen) return;
    const handleClickOutside = (e) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target)) {
        setCurrencyOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setCurrencyOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [currencyOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery('');
    setSearchKey((k) => k + 1);
  };

  useEffect(() => {
    const anyOpen = mobileOpen || searchOpen || Boolean(navValue) || currencyOpen;
    isAnyMenuOpenRef.current = anyOpen;
    if (anyOpen) setIsVisible(true);
  }, [mobileOpen, searchOpen, navValue, currencyOpen]);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setIsScrolled(currentY > 20);
      if (currentY <= 80 || isAnyMenuOpenRef.current) {
        setIsVisible(true);
        lastScrollY.current = currentY;
        return;
      }
      if (Math.abs(currentY - lastScrollY.current) < 10) return;
      if (currentY > lastScrollY.current && currentY > 80) {
        setIsVisible(false);
      } else if (currentY < lastScrollY.current) {
        setIsVisible(true);
      }
      lastScrollY.current = currentY;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isDarkHero = DARK_HERO_ROUTES.includes(location.pathname);
  const isOverlay = isDarkHero && !isScrolled;

  const navLinks = [
    { to: '/', label: 'Collections' },
    { to: '/shop', label: 'Shop' },
    { to: '/customize', label: 'Design Your Rug' },
    { to: '/b2b', label: 'B2B' },
    { to: '/journal', label: 'Journal' },
    { to: '/about', label: 'About' },
  ];

  const pillContainerClass = cn(
    'rounded-full border px-1.5 xl:px-2.5 py-1.5 transition-all duration-300',
    isOverlay
      ? 'bg-[#111318]/45 backdrop-blur-md border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.28)]'
      : 'bg-[#FAF6EF] border-[#e5dccb] shadow-[0_2px_12px_rgba(28,25,23,0.04)]',
  );

  const triggerClass = cn(
    'h-9 rounded-full bg-transparent px-2.5 xl:px-4 py-1.5 text-[10px] xl:text-[11px] font-medium uppercase tracking-[0.12em] xl:tracking-[0.18em] whitespace-nowrap transition-all duration-200',
    isOverlay
      ? 'text-white/95 hover:bg-white/15 hover:text-white focus:bg-white/15 focus:text-white data-[popup-open]:bg-white/20 data-[popup-open]:text-white data-[popup-open]:hover:bg-white/25 data-[popup-open]:focus:bg-white/20 data-[popup-open]:focus:text-white'
      : 'text-[#1c1917]/90 hover:bg-[#ebe4d8]/70 hover:text-[#1c1917] focus:bg-[#ebe4d8]/70 focus:text-[#1c1917] data-[popup-open]:bg-[#ebe4d8] data-[popup-open]:text-[#1c1917] data-[popup-open]:focus:bg-[#ebe4d8] data-[popup-open]:focus:text-[#1c1917]',
  );

  const glassCircleClass = cn(
    'size-9 sm:size-10 rounded-full border flex items-center justify-center transition-all duration-200 shrink-0',
    isOverlay
      ? 'border-white/15 bg-[#111318]/45 backdrop-blur-md text-white hover:bg-[#111318]/60 hover:border-white/30'
      : 'border-[#e5dccb] bg-white text-[#1c1917] hover:bg-[#f5efe4]',
  );

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 w-full font-sans transition-transform duration-300 ease-in-out',
        isVisible ? 'translate-y-0' : '-translate-y-full',
        isOverlay
          ? 'bg-transparent border-b-0'
          : isScrolled
            ? 'bg-[#F1EEEA]/95 backdrop-blur-sm border-b border-black/[0.08]'
            : 'bg-[#F1EEEA] border-b border-black/[0.08]',
      )}
    >
      <div className="relative z-[65] w-full px-3.5 sm:px-6 xl:px-8 h-20 flex items-center justify-between gap-2">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 sm:gap-3 group shrink-0">
          <div className="size-9 sm:size-11 rounded-full overflow-hidden bg-white/95 p-0.5 shadow-sm ring-1 ring-black/5 shrink-0 flex items-center justify-center">
            <img
              src="/logo.png"
              alt="World Weave Carpets"
              className="h-full w-full object-contain scale-110"
            />
          </div>
          <div className="flex flex-col">
            <span
              className={cn(
                'font-serif text-xs xs:text-sm sm:text-base xl:text-lg font-semibold tracking-[0.14em] sm:tracking-[0.2em] xl:tracking-[0.22em] uppercase leading-none transition-colors duration-300',
                isOverlay ? 'text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.65)]' : 'text-[#0d1b12]',
              )}
            >
              WORLD WEAVE
            </span>
            <span
              className={cn(
                'text-[10px] sm:text-xs tracking-[0.22em] sm:tracking-[0.28em] uppercase font-bold mt-1 transition-colors duration-300',
                isOverlay ? 'text-[#F3D98B] [text-shadow:0_1px_8px_rgba(0,0,0,0.75)]' : 'text-[#9A7B2C]',
              )}
            >
              CARPETS
            </span>
          </div>
        </Link>

        {/* Center Frosted Pill Navigation Menu */}
        <div className="hidden lg:flex items-center lg:absolute lg:left-1/2 lg:-translate-x-1/2">
          <NavigationMenu
            value={navValue}
            onValueChange={(nextValue, details) => {
              if (details?.reason === 'trigger-press') return;
              setNavValue(nextValue);
            }}
          >
            <NavigationMenuList className={cn(pillContainerClass, 'gap-1')}>
              <NavigationMenuItem>
                <NavigationMenuTrigger
                  showChevron={false}
                  onClick={handleParentNav('/')}
                  className={cn(
                    triggerClass,
                    location.pathname === '/' &&
                      (isOverlay ? 'bg-white/20 text-white' : 'bg-[#ebe4d8] text-[#1c1917]'),
                  )}
                >
                  Collections
                </NavigationMenuTrigger>
                <NavigationMenuContent className="p-5 sm:p-6">
                  <ul className="grid w-[560px] lg:w-[620px] grid-cols-2 gap-3">
                    {collectionItems.map((item) => (
                      <ThumbnailMenuItem key={item.title} item={item} onSelect={() => setNavValue(null)} />
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger
                  showChevron={false}
                  onClick={handleParentNav('/shop')}
                  className={cn(
                    triggerClass,
                    location.pathname === '/shop' &&
                      (isOverlay ? 'bg-white/20 text-white' : 'bg-[#ebe4d8] text-[#1c1917]'),
                  )}
                >
                  Shop
                </NavigationMenuTrigger>
                <NavigationMenuContent className="p-3 xs:min-w-0">
                  <ul className="flex w-[240px] flex-col gap-0.5">
                    {shopItems.map((item) => (
                      <SimpleMenuItem key={item.label} item={item} onSelect={() => setNavValue(null)} />
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger
                  showChevron={false}
                  onClick={handleParentNav('/customize')}
                  className={cn(
                    'whitespace-nowrap',
                    triggerClass,
                    location.pathname === '/customize' &&
                      (isOverlay ? 'bg-white/20 text-white' : 'bg-[#ebe4d8] text-[#1c1917]'),
                  )}
                >
                  Design Your Rug
                </NavigationMenuTrigger>
                <NavigationMenuContent className="p-3 xs:min-w-0">
                  <ul className="flex w-[240px] flex-col gap-0.5">
                    {designRugItems.map((item) => (
                      <SimpleMenuItem key={item.label} item={item} onSelect={() => setNavValue(null)} />
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger
                  showChevron={false}
                  onClick={handleParentNav('/b2b')}
                  className={cn(
                    triggerClass,
                    location.pathname === '/b2b' &&
                      (isOverlay ? 'bg-white/20 text-white' : 'bg-[#ebe4d8] text-[#1c1917]'),
                  )}
                >
                  Bespoke
                </NavigationMenuTrigger>
                <NavigationMenuContent className="p-5 sm:p-6">
                  <ul className="grid w-[560px] lg:w-[620px] grid-cols-2 gap-3">
                    {bespokeItems.map((item) => (
                      <ThumbnailMenuItem key={item.title} item={item} onSelect={() => setNavValue(null)} />
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger
                  showChevron={false}
                  onClick={handleParentNav('/journal')}
                  className={cn(
                    triggerClass,
                    location.pathname === '/journal' &&
                      (isOverlay ? 'bg-white/20 text-white' : 'bg-[#ebe4d8] text-[#1c1917]'),
                  )}
                >
                  The Craft
                </NavigationMenuTrigger>
                <NavigationMenuContent className="p-5 sm:p-6">
                  <ul className="grid w-[560px] lg:w-[620px] grid-cols-2 gap-3">
                    {craftItems.map((item) => (
                      <ThumbnailMenuItem key={item.title} item={item} onSelect={() => setNavValue(null)} />
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger
                  showChevron={false}
                  onClick={handleParentNav('/about')}
                  className={cn(
                    triggerClass,
                    location.pathname === '/about' &&
                      (isOverlay ? 'bg-white/20 text-white' : 'bg-[#ebe4d8] text-[#1c1917]'),
                  )}
                >
                  About
                </NavigationMenuTrigger>
                <NavigationMenuContent className="p-5 sm:p-6">
                  <ul className="grid w-[520px] grid-cols-2 gap-3">
                    {aboutItems.map((item) => (
                      <ThumbnailMenuItem key={item.title} item={item} onSelect={() => setNavValue(null)} />
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>

            <NavigationMenuPositioner sideOffset={14}>
              <NavigationMenuPopup className="rounded-2xl bg-[#FAF6EF] text-[#1c1917] shadow-[0_24px_64px_rgba(0,0,0,0.28)] outline outline-1 outline-[#e8dfd1]" />
            </NavigationMenuPositioner>
          </NavigationMenu>
        </div>

        {/* Right Circular Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div className="hidden xl:block">
            <GooeyInput
              key={searchKey}
              gooey={false}
              placeholder="Search"
              collapsedWidth={126}
              expandedWidth={200}
              expandedOffset={46}
              value={searchQuery}
              onValueChange={setSearchQuery}
              onOpenChange={(open) => setSearchOpen(open)}
              classNames={
                isOverlay
                  ? {
                      trigger: 'border border-white/15 bg-[#111318]/45 backdrop-blur-md text-white hover:bg-[#111318]/60 hover:border-white/30 shadow-none ring-0',
                      bubbleSurface: 'border border-white/15 bg-[#111318]/45 backdrop-blur-md text-white shadow-none ring-0',
                      input: 'text-white placeholder:text-white/75',
                    }
                  : {
                      trigger: 'border border-[#e5dccb] bg-[#FAF6EF]/80 backdrop-blur-md text-[#1c1917] hover:bg-white/90 shadow-none ring-0',
                      bubbleSurface: 'border border-[#e5dccb] bg-[#FAF6EF]/80 backdrop-blur-md text-[#1c1917] shadow-none ring-0',
                      input: 'text-[#1c1917] placeholder:text-[#6b655c]',
                    }
              }
            />
          </div>

          <button
            type="button"
            onClick={() => {
              if (searchOpen) {
                closeSearch();
              } else {
                setMobileOpen(false);
                setCurrencyOpen(false);
                setSearchOpen(true);
              }
            }}
            className={cn(
              'xl:hidden size-9 sm:size-10 rounded-full border flex items-center justify-center transition-all duration-200 shrink-0',
              isOverlay
                ? 'border-white/15 bg-[#111318]/45 backdrop-blur-md text-white hover:bg-[#111318]/60 hover:border-white/30'
                : 'border-[#e5dccb] bg-[#FAF6EF]/80 backdrop-blur-md text-[#1c1917] hover:bg-white',
            )}
            aria-label={searchOpen ? 'Close search' : 'Search carpets'}
          >
            {searchOpen ? <X className="size-4" /> : <Search className="size-4" />}
          </button>

          {/* Currency Converter */}
          <div className="relative" ref={currencyRef}>
            <button
              type="button"
              onClick={() => setCurrencyOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={currencyOpen}
              aria-label="Select currency"
              className={cn(
                'h-9 sm:h-10 rounded-full border px-2.5 sm:px-3.5 flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[11px] font-medium tracking-[0.1em] sm:tracking-[0.12em] uppercase transition-all duration-200',
                isOverlay
                  ? 'border-white/15 bg-[#111318]/45 backdrop-blur-md text-white hover:bg-[#111318]/60 hover:border-white/30'
                  : 'border-[#e5dccb] bg-white text-[#1c1917] hover:bg-[#f5efe4]',
              )}
            >
              <span>{currency.code}</span>
              <span className="text-[#C5A55A]">{currency.symbol.trim()}</span>
              <ChevronDown
                className={cn(
                  'size-3 opacity-75 transition-transform duration-200',
                  currencyOpen && 'rotate-180',
                )}
              />
            </button>

            <AnimatePresence>
              {currencyOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  role="listbox"
                  aria-label="Currencies"
                  className="absolute right-0 mt-2.5 w-48 rounded-2xl bg-[#FAF6EF] text-[#1c1917] shadow-[0_20px_50px_rgba(0,0,0,0.22)] border border-[#e8dfd1] p-1.5 z-[70]"
                >
                  {currencies.map((c) => {
                    const active = c.code === currency.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setCurrencyCode(c.code);
                          setCurrencyOpen(false);
                        }}
                        className={cn(
                          'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors',
                          active
                            ? 'bg-[#EFE7DA] text-[#0A2E18] font-medium'
                            : 'text-[#1c1917]/85 hover:bg-[#EFE7DA]/60',
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-7 text-[#C5A55A] font-medium shrink-0">
                            {c.symbol.trim()}
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span className="tracking-wider font-medium leading-tight">{c.code}</span>
                            <span className="text-[10px] text-[#6b655c] truncate">{c.label}</span>
                          </div>
                        </div>
                        {active && <Check className="size-3.5 text-[#0A2E18] shrink-0" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            className={cn(glassCircleClass, 'relative')}
            onClick={() => navigate('/wishlist')}
            aria-label="Open wishlist"
          >
            <Heart className="size-4" />
            {cartCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#8B3A2B] text-white text-[10px] font-bold flex items-center justify-center leading-none"
              >
                {cartCount}
              </motion.span>
            )}
          </button>

          <button
            className={cn('lg:hidden', glassCircleClass)}
            onClick={() => {
              if (!mobileOpen) {
                closeSearch();
                setCurrencyOpen(false);
              }
              setMobileOpen(!mobileOpen);
            }}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden overflow-hidden bg-transparent"
          >
            <nav
              className={cn(
                'mx-4 mb-4 px-6 py-4 flex flex-col gap-2 rounded-2xl backdrop-blur-md border shadow-xl',
                isDarkHero
                  ? 'bg-black/55 border-white/15'
                  : 'bg-[#FAF6EF]/95 border-[#e8dfd1]',
              )}
            >
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'text-xs font-medium tracking-[0.18em] uppercase py-2.5 transition-colors',
                    location.pathname === link.to
                      ? 'text-[#D4AF37]'
                      : isDarkHero
                        ? 'text-white/90 hover:text-white'
                        : 'text-[#0d1b12] hover:text-primary',
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay
        isOpen={searchOpen}
        isOverlay={isOverlay}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onClose={closeSearch}
      />
    </header>
  );
}

function SimpleMenuItem({ item, onSelect }) {
  return (
    <li>
      <NavigationMenuLink
        closeOnClick
        render={<Link to={item.to} onClick={onSelect} />}
        className="block rounded-xl px-4 py-2.5 text-[14px] font-normal text-[#1c1917] transition-colors hover:bg-[#EFE7DA]/80 hover:text-[#0A2E18] focus:bg-[#EFE7DA]/80"
      >
        {item.label}
      </NavigationMenuLink>
    </li>
  );
}

function ThumbnailMenuItem({ item, onSelect }) {
  return (
    <li>
      <NavigationMenuLink
        closeOnClick
        render={<Link to={item.to} onClick={onSelect} />}
        className="group flex flex-row items-center gap-3.5 rounded-xl p-2.5 transition-colors hover:bg-[#EFE7DA]/80 focus:bg-[#EFE7DA]/80"
      >
        <img
          src={item.img}
          alt={item.title}
          className="size-16 rounded-xl object-cover shrink-0 shadow-sm transition-transform duration-300 group-hover:scale-105"
        />
        <div className="flex flex-col min-w-0">
          <div className="font-sans text-[15px] font-medium leading-snug text-[#1c1917] group-hover:text-[#0A2E18]">
            {item.title}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#6b655c] line-clamp-2">
            {item.description}
          </p>
        </div>
      </NavigationMenuLink>
    </li>
  );
}
