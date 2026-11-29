import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Layers,
  Mail,
  MessageCircle,
  Package,
  Palette,
  Ruler,
  Sparkles,
  X,
} from 'lucide-react';
import { getWhatsAppLink, getContactEmail } from '../utils/contactConfig';
import { useCurrency } from '../context/CurrencyContext';
import {
  RugFlatlayCanvas,
  RugRoomCanvas,
  RugMacroCanvas,
  PatternThumbnailCanvas,
  YarnSwatchCanvas,
  EdgePreviewIcon,
} from '../components/studio/RugStudioPreview';

/* ── Studio Data ─────────────────────────────────────────────────────────── */

const SHAPES = [
  { id: 'rectangle', label: 'Rectangle', ratio: 0.72, desc: 'Classic proportions' },
  { id: 'square', label: 'Square', ratio: 1, desc: 'Balanced symmetry' },
  { id: 'round', label: 'Round', ratio: 1, desc: 'Soft circular focal' },
  { id: 'oval', label: 'Oval', ratio: 0.72, desc: 'Elongated elegance' },
  { id: 'runner', label: 'Runner', ratio: 0.34, desc: 'Hallways & galleries' },
  { id: 'octagon', label: 'Octagon', ratio: 1, desc: 'Architectural 8-sided' },
  { id: 'arch', label: 'Arch', ratio: 0.68, desc: 'Curved heirloom crown' },
  { id: 'organic', label: 'Organic', ratio: 0.82, desc: 'Sculptural freeform' },
];

const PATTERNS = [
  { id: 'medallion', label: 'Heritage Medallion', desc: 'Central Kashmiri floral motif' },
  { id: 'geometric', label: 'Jaipur Lattice', desc: 'Hand-knotted diamond trellis' },
  { id: 'berber', label: 'Atlas Berber', desc: 'Minimal linear tribal weave' },
  { id: 'striped', label: 'Linear Weave', desc: 'Architectural tonal bands' },
  { id: 'floral', label: 'Botanical Vine', desc: 'Delicate repeating flora' },
  { id: 'solid', label: 'Heirloom Solid', desc: 'Pure tonal texture & abrash' },
];

const SIZES = [
  { id: '4x6', label: '4×6 ft', w: 4, h: 6, room: 'Accent / Reading' },
  { id: '5x8', label: '5×8 ft', w: 5, h: 8, room: 'Living Room' },
  { id: '6x9', label: '6×9 ft', w: 6, h: 9, room: 'Bedroom / Lounge' },
  { id: '8x10', label: '8×10 ft', w: 8, h: 10, room: 'Dining / Main Living' },
  { id: '9x12', label: '9×12 ft', w: 9, h: 12, room: 'Grand Room' },
  { id: 'runner', label: '2.5×10 ft', w: 2.5, h: 10, room: 'Hallway Runner' },
  { id: 'round6', label: '6 ft Round', w: 6, h: 6, room: 'Circular Dining' },
  { id: 'custom', label: 'Custom', w: 7, h: 10, room: 'Your Dimensions' },
];

const PALETTES = [
  { id: 'ivory-gold', label: 'Ivory & Antique Gold', c1: '#EFE8DA', c2: '#B5945B' },
  { id: 'sand-espresso', label: 'Warm Sand & Espresso', c1: '#DFD3C3', c2: '#3B2620' },
  { id: 'sage-oat', label: 'Sage & Oat', c1: '#8D9B87', c2: '#EFECE6' },
  { id: 'terracotta-cream', label: 'Terracotta & Cream', c1: '#A85C42', c2: '#F2E7D8' },
  { id: 'indigo-ivory', label: 'Indigo & Ivory', c1: '#23344F', c2: '#EFECE6' },
  { id: 'oxblood-blush', label: 'Oxblood & Blush', c1: '#682B30', c2: '#EEDAD6' },
  { id: 'charcoal-stone', label: 'Charcoal & Stone', c1: '#2F3236', c2: '#C8C2B8' },
  { id: 'olive-linen', label: 'Olive & Linen', c1: '#596343', c2: '#EAE3D2' },
  { id: 'ochre-umber', label: 'Ochre & Umber', c1: '#C7964B', c2: '#4B3429' },
  { id: 'slate-mist', label: 'Slate & Mist', c1: '#4D5F6D', c2: '#E5E7E9' },
  { id: 'forest-champagne', label: 'Forest & Champagne', c1: '#234034', c2: '#E5D9C3' },
  { id: 'plum-pearl', label: 'Plum & Pearl', c1: '#53354A', c2: '#EAE2E8' },
];

const MATERIALS = [
  {
    id: 'wool',
    label: 'New Zealand Wool',
    ratePerSqFt: 18,
    pile: '12 mm cut pile',
    knots: '100 KPSI',
    leadTime: '6–8 weeks',
    desc: 'Naturally resilient, stain-resistant, and rich in dye depth.',
  },
  {
    id: 'wool-silk',
    label: 'Wool & Silk Blend',
    ratePerSqFt: 26,
    pile: '10 mm lustre pile',
    knots: '150 KPSI',
    leadTime: '8–10 weeks',
    desc: 'Matte highland wool contrasted with shimmering silk accents.',
  },
  {
    id: 'silk',
    label: 'Pure Kashmir Silk',
    ratePerSqFt: 42,
    pile: '6 mm fine pile',
    knots: '320+ KPSI',
    leadTime: '12–16 weeks',
    desc: 'Museum-grade sheen and extraordinary motif precision.',
  },
  {
    id: 'bamboo',
    label: 'Botanical Bamboo Silk',
    ratePerSqFt: 22,
    pile: '9 mm silky pile',
    knots: '120 KPSI',
    leadTime: '6–8 weeks',
    desc: 'Luminous, eco-conscious sheen with fluid drape.',
  },
  {
    id: 'cotton',
    label: 'Organic Cotton Flatweave',
    ratePerSqFt: 11,
    pile: '5 mm flatweave',
    knots: 'Hand-loomed',
    leadTime: '4–5 weeks',
    desc: 'Breathable, lightweight, and effortless for casual rooms.',
  },
  {
    id: 'jute',
    label: 'Handspun Natural Jute',
    ratePerSqFt: 10,
    pile: '8 mm braided',
    knots: 'Hand-woven',
    leadTime: '3–4 weeks',
    desc: 'Warm organic texture that grounds sunlit interiors.',
  },
];

const BORDERS = [
  { id: 'none', label: 'Clean Serged' },
  { id: 'bordered', label: 'Contrast Frame' },
  { id: 'fringed', label: 'Hand-Tied Fringe' },
];

const ARCHIVAL_PRESETS = [
  {
    id: 'kashmir',
    label: 'Kashmir Medallion',
    shape: 'rectangle',
    pattern: 'medallion',
    size: '8x10',
    color: 'ivory-gold',
    material: 'wool-silk',
    borderStyle: 'fringed',
  },
  {
    id: 'jaipur',
    label: 'Jaipur Lattice',
    shape: 'rectangle',
    pattern: 'geometric',
    size: '6x9',
    color: 'terracotta-cream',
    material: 'wool',
    borderStyle: 'bordered',
  },
  {
    id: 'atlas',
    label: 'Atlas Minimal',
    shape: 'rectangle',
    pattern: 'berber',
    size: '8x10',
    color: 'sand-espresso',
    material: 'wool',
    borderStyle: 'fringed',
  },
  {
    id: 'botanical',
    label: 'Botanical Round',
    shape: 'round',
    pattern: 'floral',
    size: 'round6',
    color: 'sage-oat',
    material: 'bamboo',
    borderStyle: 'none',
  },
  {
    id: 'gallery',
    label: 'Gallery Runner',
    shape: 'runner',
    pattern: 'striped',
    size: 'runner',
    color: 'indigo-ivory',
    material: 'wool',
    borderStyle: 'bordered',
  },
];

const CONFIG_TABS = [
  { id: 'pattern', num: '01', label: 'Pattern', Icon: Sparkles },
  { id: 'shape', num: '02', label: 'Shape & Size', Icon: Ruler },
  { id: 'color', num: '03', label: 'Yarn Colors', Icon: Palette },
  { id: 'material', num: '04', label: 'Fiber & Edge', Icon: Layers },
];

const steps = [
  { num: '01', icon: 'brush', title: 'Choose Design', desc: 'Begin with inspiration. Select from our curated archival patterns or collaborate with our artists to create a completely unique motif that speaks to your space.', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955268/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_3.jpg', imgAlt: 'Artist sketching rug designs' },
  { num: '02', icon: 'square_foot', title: 'Define Dimensions', desc: 'Precision is paramount. Whether it\'s a grand hall runner or an intimate bedside accent, we tailor the dimensions to fit your floor plan perfectly.', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955276/world-weave-rugs/1771944039726-25070a19-06bc-4ecc-91ed-89efdec00c1aNEW__3.jpg', imgAlt: 'Measuring tape on floor plan' },
  { num: '03', icon: 'palette', title: 'Colors & Materials', desc: 'Hand-pick from our library of 1,200+ wool and silk dyes. Feel the difference between highland wool and botanical silk through our sample box.', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955271/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_44.jpg', imgAlt: 'Colorful yarn spools' },
  { num: '04', icon: '3d_rotation', title: 'Design Preview', desc: 'Visualize the final piece in your room before weaving begins. We provide high-fidelity 3D renderings to ensure every nuance meets your expectations.', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955284/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_22.jpg', imgAlt: 'Digital tablet showing rug render' },
  { num: '05', icon: 'gesture', title: 'Artisan Crafting', desc: 'Once approved, your design travels to our looms. Master artisans hand-knot every inch, a process that takes 12-16 weeks of dedicated craftsmanship.', img: 'https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955267/world-weave-rugs/1771942957062-53dbacff-5eb4-4d4c-a081-0bb0c5a3a3e4_2.jpg', imgAlt: 'Hands weaving a rug on a loom' },
];

/* ── SVG Helpers for Tactile Rug Rendering ───────────────────────────────── */

function ShapeOutlineIcon({ shapeId, active }) {
  const stroke = active ? '#2C1814' : '#78716C';
  const fill = active ? 'rgba(44, 24, 20, 0.08)' : 'none';
  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9" fill={fill} stroke={stroke} strokeWidth="1.75">
      {shapeId === 'rectangle' && <rect x="10" y="6" width="28" height="36" rx="1.5" />}
      {shapeId === 'square' && <rect x="8" y="8" width="32" height="32" rx="1.5" />}
      {shapeId === 'round' && <circle cx="24" cy="24" r="17" />}
      {shapeId === 'oval' && <ellipse cx="24" cy="24" rx="13" ry="18" />}
      {shapeId === 'runner' && <rect x="17" y="4" width="14" height="40" rx="1.5" />}
      {shapeId === 'octagon' && <polygon points="16,6 32,6 42,16 42,32 32,42 16,42 6,32 6,16" />}
      {shapeId === 'arch' && <path d="M11 42 V20 A13 13 0 0 1 37 20 V42 Z" />}
      {shapeId === 'organic' && (
        <path d="M14 10 C22 5, 36 8, 39 18 C42 29, 34 41, 22 41 C11 41, 7 31, 9 20 C10 15, 11 12, 14 10 Z" />
      )}
    </svg>
  );
}

/* ── Main Page Component ─────────────────────────────────────────────────── */

export default function CustomizationPage() {
  const { formatPrice } = useCurrency();

  const [activeTab, setActiveTab] = useState('pattern');
  const [viewMode, setViewMode] = useState('studio'); // 'studio' | 'room' | 'macro'
  const [unit, setUnit] = useState('ft'); // 'ft' | 'cm'
  const [showSummary, setShowSummary] = useState(false);
  const [copied, setCopied] = useState(false);

  const [selections, setSelections] = useState({
    shape: 'rectangle',
    pattern: 'medallion',
    size: '8x10',
    color: 'indigo-ivory',
    material: 'wool-silk',
    customW: '7',
    customH: '10',
    borderStyle: 'fringed',
  });
  const [customC1, setCustomC1] = useState('#23344F');
  const [customC2, setCustomC2] = useState('#EFECE6');

  const selectedShape = SHAPES.find((s) => s.id === selections.shape) || SHAPES[0];
  const selectedPattern = PATTERNS.find((p) => p.id === selections.pattern) || PATTERNS[0];
  const selectedSize = SIZES.find((s) => s.id === selections.size) || SIZES[3];
  const selectedMaterial = MATERIALS.find((m) => m.id === selections.material) || MATERIALS[0];
  const selectedColor =
    selections.color === 'custom'
      ? { id: 'custom', label: `Custom (${customC1} / ${customC2})`, c1: customC1, c2: customC2 }
      : PALETTES.find((c) => c.id === selections.color) || PALETTES[0];

  const dimsFt = useMemo(() => {
    if (selectedSize.id === 'custom') {
      const w = Math.max(2, Math.min(30, Number(selections.customW) || 7));
      const h = Math.max(2, Math.min(40, Number(selections.customH) || 10));
      return { w, h };
    }
    return { w: selectedSize.w, h: selectedSize.h };
  }, [selectedSize, selections.customW, selections.customH]);

  const areaSqFt = dimsFt.w * dimsFt.h;
  const estimatedUsd = Math.round(areaSqFt * selectedMaterial.ratePerSqFt);

  const formatDim = (ft) => (unit === 'ft' ? `${ft} ft` : `${Math.round(ft * 30.48)} cm`);
  const sizeSummaryText =
    selectedSize.id === 'custom'
      ? `${formatDim(dimsFt.w)} × ${formatDim(dimsFt.h)} (Custom)`
      : `${formatDim(dimsFt.w)} × ${formatDim(dimsFt.h)}`;

  const previewSvgDims = useMemo(() => {
    const ratio =
      selectedShape.id === 'square' || selectedShape.id === 'round' || selectedShape.id === 'octagon'
        ? 1
        : selectedShape.id === 'runner'
        ? 0.34
        : Math.max(0.35, Math.min(1.2, dimsFt.w / dimsFt.h));
    const maxH = 300;
    const h = maxH;
    const w = Math.min(300, Math.round(h * ratio));
    return { width: w, height: Math.round(w / ratio) > maxH ? maxH : Math.round(w / ratio) };
  }, [selectedShape.id, dimsFt]);

  const applyPreset = (preset) => {
    setSelections((prev) => ({
      ...prev,
      shape: preset.shape,
      pattern: preset.pattern,
      size: preset.size,
      color: preset.color,
      material: preset.material,
      borderStyle: preset.borderStyle,
    }));
  };

  const swapCustomColors = () => {
    if (selections.color === 'custom') {
      setCustomC1(customC2);
      setCustomC2(customC1);
    } else {
      setCustomC1(selectedColor.c2);
      setCustomC2(selectedColor.c1);
      setSelections((prev) => ({ ...prev, color: 'custom' }));
    }
  };

  const generateSummary = () =>
    [
      'Bespoke Rug Commission — World Weave Carpets',
      `• Pattern: ${selectedPattern.label}`,
      `• Shape: ${selectedShape.label}`,
      `• Dimensions: ${sizeSummaryText} (${areaSqFt.toFixed(0)} sq ft)`,
      `• Yarn Colors: ${selectedColor.label}`,
      `• Fiber: ${selectedMaterial.label} (${selectedMaterial.knots})`,
      `• Edge Finish: ${BORDERS.find((b) => b.id === selections.borderStyle)?.label}`,
      `• Estimated Price: ${formatPrice(estimatedUsd)}`,
      '',
      'I would like to discuss this bespoke rug commission and request a CAD render.',
    ].join('\n');

  const swatchBoxMessage = `Hi World Weave Atelier, I would like to order a physical yarn swatch box for my custom design (${selectedMaterial.label}, ${selectedColor.label}).`;

  const handleCopySpec = () => {
    navigator.clipboard?.writeText(generateSummary());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-background-light text-slate-900 font-display antialiased">
      {/* Hero Section */}
      <div className="relative w-full min-h-[100dvh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-black/60 z-10"></div>
          <div
            className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: "url('https://res.cloudinary.com/dhyjy3pnz/image/upload/v1771955283/world-weave-rugs/1771953807107-79263569-01fd-43fe-b5a2-e99904b82046_19.jpg')" }}
          />
        </div>
        <div className="relative z-20 text-center px-6 max-w-4xl mx-auto flex flex-col items-center gap-6">
          <span className="text-primary font-medium tracking-widest uppercase text-sm bg-white/10 backdrop-blur-sm px-4 py-1 rounded-full border border-white/20">
            The Atelier Process
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold text-white leading-tight tracking-tight">
            Create Your <br /> Custom Rug
          </h1>
          <p className="text-base sm:text-xl text-gray-200 max-w-2xl font-light leading-relaxed">
            A Journey Designed Around You. From imagination to the loom, witness the art of custom craftsmanship woven into every fiber.
          </p>
          <div className="mt-8">
            <a href="#builder" className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-lg font-bold transition-all transform hover:scale-105 flex items-center gap-2">
              Design Your Rug
              <span className="material-symbols-outlined text-sm">arrow_downward</span>
            </a>
          </div>
        </div>
      </div>

      {/* ── Bespoke Rug Studio ────────────────────────────────────────────── */}
      <section id="builder" className="py-14 sm:py-20 bg-[#FAF9F7] text-[#2C1814] border-b border-[#E8E2D9]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          {/* Studio Header + Curated Archival Presets */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 pb-8 border-b border-[#E8E2D9]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7B2C] mb-2">
                Interactive Atelier
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#2C1814] font-normal">
                Custom Rug Studio
              </h2>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-[0.16em] text-[#6E6259] font-medium">
                Start from an archival design
              </span>
              <div className="flex flex-wrap gap-2">
                {ARCHIVAL_PRESETS.map((preset) => {
                  const isMatch =
                    selections.pattern === preset.pattern &&
                    selections.color === preset.color &&
                    selections.shape === preset.shape;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => applyPreset(preset)}
                      className={`px-3.5 py-2 text-xs font-medium border transition-colors ${
                        isMatch
                          ? 'bg-[#2C1814] text-white border-[#2C1814]'
                          : 'bg-white text-[#4A3F38] border-[#DFD7CC] hover:border-[#2C1814]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Split Studio Grid: 7-col Live Canvas (Left) | 5-col Controls (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* LEFT: Sticky Studio Canvas */}
            <div className="lg:col-span-7 lg:sticky lg:top-24">
              <div className="bg-[#F3EFE9] border border-[#E5DDD2] overflow-hidden">
                {/* Canvas Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-5 py-3 sm:py-3.5 bg-white/80 border-b border-[#E5DDD2]">
                  <div className="flex items-center gap-1 bg-[#F3EFE9] p-1 w-full sm:w-auto">
                    {[
                      { id: 'studio', label: 'Studio Flatlay' },
                      { id: 'room', label: 'In Room' },
                      { id: 'macro', label: 'Weave Detail' },
                    ].map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setViewMode(v.id)}
                        className={`flex-1 sm:flex-none px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold tracking-wide transition-colors whitespace-nowrap ${
                          viewMode === v.id
                            ? 'bg-[#2C1814] text-white'
                            : 'text-[#6E6259] hover:text-[#2C1814]'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#6E6259]">
                    <span className="font-medium text-[#2C1814]">{selectedPattern.label}</span>
                    <span>·</span>
                    <span>{sizeSummaryText}</span>
                  </div>
                </div>

                {/* Canvas Stage */}
                <div
                  className={`relative flex items-center justify-center overflow-hidden ${
                    viewMode === 'room' ? 'p-0' : 'min-h-[340px] sm:min-h-[500px] p-5 sm:p-10'
                  }`}
                >
                  {viewMode === 'studio' && (
                    <RugFlatlayCanvas
                      shapeId={selectedShape.id}
                      patternId={selectedPattern.id}
                      c1={selectedColor.c1}
                      c2={selectedColor.c2}
                      materialId={selectedMaterial.id}
                      borderStyle={selections.borderStyle}
                      rugWidth={previewSvgDims.width}
                      rugHeight={previewSvgDims.height}
                      widthLabel={formatDim(dimsFt.w)}
                      lengthLabel={formatDim(dimsFt.h)}
                    />
                  )}

                  {viewMode === 'room' && (
                    <RugRoomCanvas
                      shapeId={selectedShape.id}
                      patternId={selectedPattern.id}
                      c1={selectedColor.c1}
                      c2={selectedColor.c2}
                      materialId={selectedMaterial.id}
                      borderStyle={selections.borderStyle}
                      dimsFt={dimsFt}
                      sizeSummaryText={sizeSummaryText}
                      materialLabel={selectedMaterial.label}
                    />
                  )}

                  {viewMode === 'macro' && (
                    <RugMacroCanvas
                      material={selectedMaterial}
                      c1={selectedColor.c1}
                      c2={selectedColor.c2}
                      colorLabel={selectedColor.label}
                    />
                  )}

                  {/* Subtle yarn swatch badge bottom-right (Studio Flatlay only) */}
                  {viewMode === 'studio' && (
                    <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm border border-[#E5DDD2] px-3 py-2 flex items-center gap-2.5">
                      <div className="flex -space-x-1.5">
                        <span
                          className="w-5 h-5 rounded-full border border-black/15"
                          style={{ backgroundColor: selectedColor.c1 }}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-black/15"
                          style={{ backgroundColor: selectedColor.c2 }}
                        />
                      </div>
                      <span className="text-xs font-medium text-[#2C1814]">{selectedMaterial.label}</span>
                    </div>
                  )}
                </div>

                {/* Live Spec Footer Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5DDD2] bg-white border-t border-[#E5DDD2] text-xs">
                  <div className="px-4 py-3">
                    <span className="text-[#78716C] block uppercase tracking-wider text-[10px]">Shape</span>
                    <span className="font-semibold text-[#2C1814]">{selectedShape.label}</span>
                  </div>
                  <div className="px-4 py-3">
                    <span className="text-[#78716C] block uppercase tracking-wider text-[10px]">Dimensions</span>
                    <span className="font-semibold text-[#2C1814]">{sizeSummaryText}</span>
                  </div>
                  <div className="px-4 py-3">
                    <span className="text-[#78716C] block uppercase tracking-wider text-[10px]">Lead Time</span>
                    <span className="font-semibold text-[#2C1814]">{selectedMaterial.leadTime}</span>
                  </div>
                  <div className="px-4 py-3">
                    <span className="text-[#78716C] block uppercase tracking-wider text-[10px]">Est. Total</span>
                    <span className="font-semibold text-[#2C1814]">{formatPrice(estimatedUsd)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Configuration Atelier Panel */}
            <div className="lg:col-span-5 bg-white border border-[#E5DDD2] p-6 sm:p-8">
              {/* Step Tabs — all freely clickable */}
              <div className="grid grid-cols-4 border-b border-[#E5DDD2] mb-7 -mx-2">
                {CONFIG_TABS.map(({ id, num, label }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setActiveTab(id)}
                      className={`pb-3.5 px-2 text-center border-b-2 transition-colors ${
                        active
                          ? 'border-[#2C1814] text-[#2C1814]'
                          : 'border-transparent text-[#8A7F76] hover:text-[#2C1814]'
                      }`}
                    >
                      <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#9A7B2C]">
                        {num}
                      </span>
                      <span className="block text-xs sm:text-[13px] font-semibold mt-0.5">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Step Panel */}
              <div className="min-h-[360px]">
                <AnimatePresence mode="wait">
                  {/* 01 PATTERN */}
                  {activeTab === 'pattern' && (
                    <motion.div
                      key="pattern"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <h3 className="font-serif text-xl text-[#2C1814] mb-1">Choose a Motif</h3>
                      <p className="text-sm text-[#6E6259] mb-5">
                        Each pattern updates live in your chosen yarn colors and dimensions.
                      </p>
                      <div className="grid grid-cols-2 gap-3.5">
                        {PATTERNS.map((p) => {
                          const active = selections.pattern === p.id;
                          return (
                            <button
                              key={p.id}
                              onClick={() => setSelections({ ...selections, pattern: p.id })}
                              className={`group text-left border p-3 transition-all ${
                                active
                                  ? 'border-[#2C1814] bg-[#FAF9F7] ring-1 ring-[#2C1814]'
                                  : 'border-[#E5DDD2] hover:border-[#9A7B2C]'
                              }`}
                            >
                              <div className="h-24 w-full overflow-hidden mb-2.5 bg-[#F3EFE9] flex items-center justify-center">
                                <PatternThumbnailCanvas
                                  patternId={p.id}
                                  c1={selectedColor.c1}
                                  c2={selectedColor.c2}
                                  materialId={selectedMaterial.id}
                                />
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-[#2C1814]">{p.label}</span>
                                {active && <Check className="w-4 h-4 text-[#2C1814] shrink-0" />}
                              </div>
                              <span className="text-xs text-[#6E6259] block mt-0.5">{p.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {/* 02 SHAPE & SIZE */}
                  {activeTab === 'shape' && (
                    <motion.div
                      key="shape"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="font-serif text-xl text-[#2C1814] mb-1">Silhouette</h3>
                        <p className="text-sm text-[#6E6259] mb-4">
                          Select a classic or architectural shape.
                        </p>
                        <div className="grid grid-cols-4 gap-2.5">
                          {SHAPES.map((s) => {
                            const active = selections.shape === s.id;
                            return (
                              <button
                                key={s.id}
                                onClick={() => setSelections({ ...selections, shape: s.id })}
                                className={`flex flex-col items-center gap-1.5 py-3 px-2 border transition-all ${
                                  active
                                    ? 'border-[#2C1814] bg-[#FAF9F7] ring-1 ring-[#2C1814]'
                                    : 'border-[#E5DDD2] hover:border-[#9A7B2C]'
                                }`}
                              >
                                <ShapeOutlineIcon shapeId={s.id} active={active} />
                                <span className="text-xs font-semibold text-[#2C1814]">
                                  {s.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-5 border-t border-[#E5DDD2]">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-serif text-lg text-[#2C1814]">Dimensions</h4>
                          <div className="inline-flex border border-[#DFD7CC] text-xs font-semibold">
                            {['ft', 'cm'].map((u) => (
                              <button
                                key={u}
                                onClick={() => setUnit(u)}
                                className={`px-2.5 py-1 uppercase transition-colors ${
                                  unit === u
                                    ? 'bg-[#2C1814] text-white'
                                    : 'bg-white text-[#6E6259] hover:text-[#2C1814]'
                                }`}
                              >
                                {u}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {SIZES.map((s) => {
                            const active = selections.size === s.id;
                            return (
                              <button
                                key={s.id}
                                onClick={() => setSelections({ ...selections, size: s.id })}
                                className={`py-2.5 px-2 border text-center transition-colors ${
                                  active
                                    ? 'bg-[#2C1814] text-white border-[#2C1814]'
                                    : 'bg-white text-[#2C1814] border-[#E5DDD2] hover:border-[#2C1814]'
                                }`}
                              >
                                <span className="text-xs font-semibold block">
                                  {s.id === 'custom'
                                    ? 'Custom'
                                    : unit === 'ft'
                                    ? s.label
                                    : `${Math.round(s.w * 30.48)}×${Math.round(s.h * 30.48)}`}
                                </span>
                                <span
                                  className={`text-[10px] block mt-0.5 ${
                                    active ? 'text-white/75' : 'text-[#78716C]'
                                  }`}
                                >
                                  {s.room}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {selections.size === 'custom' && (
                          <div className="grid grid-cols-2 gap-3 mt-4 p-4 bg-[#FAF9F7] border border-[#E5DDD2]">
                            <div>
                              <label className="text-xs font-semibold text-[#4A3F38] mb-1 block">
                                Width (ft)
                              </label>
                              <input
                                type="number"
                                min="2"
                                max="30"
                                step="0.5"
                                value={selections.customW}
                                onChange={(e) =>
                                  setSelections({ ...selections, customW: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-white border border-[#D8CFC3] text-sm focus:border-[#2C1814] outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-xs font-semibold text-[#4A3F38] mb-1 block">
                                Length (ft)
                              </label>
                              <input
                                type="number"
                                min="2"
                                max="40"
                                step="0.5"
                                value={selections.customH}
                                onChange={(e) =>
                                  setSelections({ ...selections, customH: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-white border border-[#D8CFC3] text-sm focus:border-[#2C1814] outline-none"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* 03 YARN COLORS */}
                  {activeTab === 'color' && (
                    <motion.div
                      key="color"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-xl text-[#2C1814] mb-1">Yarn Dye Palette</h3>
                          <p className="text-sm text-[#6E6259]">
                            Choose a curated pairing or dial in custom hex shades.
                          </p>
                        </div>
                        <button
                          onClick={swapCustomColors}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#DFD7CC] text-xs font-semibold text-[#2C1814] hover:border-[#2C1814] shrink-0"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                          Swap
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5">
                        {PALETTES.map((c) => {
                          const active = selections.color === c.id;
                          return (
                            <button
                              key={c.id}
                              onClick={() => setSelections({ ...selections, color: c.id })}
                              className={`p-2.5 border text-left transition-all ${
                                active
                                  ? 'border-[#2C1814] bg-[#FAF9F7] ring-1 ring-[#2C1814]'
                                  : 'border-[#E5DDD2] hover:border-[#9A7B2C]'
                              }`}
                            >
                              <div className="mb-2">
                                <YarnSwatchCanvas
                                  c1={c.c1}
                                  c2={c.c2}
                                  materialId={selectedMaterial.id}
                                />
                              </div>
                              <span className="text-[11px] font-semibold text-[#2C1814] block leading-snug">
                                {c.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom Dye Picker */}
                      <div className="p-4 bg-[#FAF9F7] border border-[#E5DDD2]">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#4A3F38]">
                            Custom Yarn Match
                          </span>
                          <button
                            onClick={() => setSelections({ ...selections, color: 'custom' })}
                            className={`text-xs font-semibold underline underline-offset-4 ${
                              selections.color === 'custom' ? 'text-[#2C1814]' : 'text-[#78716C]'
                            }`}
                          >
                            {selections.color === 'custom' ? 'Active' : 'Use Custom'}
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <label className="flex items-center gap-2.5 bg-white border border-[#DFD7CC] px-2.5 py-2 cursor-pointer">
                            <input
                              type="color"
                              value={customC1}
                              onChange={(e) => {
                                setCustomC1(e.target.value);
                                setSelections((prev) => ({ ...prev, color: 'custom' }));
                              }}
                              className="w-7 h-7 border-0 bg-transparent cursor-pointer"
                            />
                            <div className="min-w-0">
                              <span className="text-[10px] uppercase tracking-wider text-[#78716C] block">
                                Field
                              </span>
                              <span className="text-xs font-mono text-[#2C1814]">{customC1}</span>
                            </div>
                          </label>
                          <label className="flex items-center gap-2.5 bg-white border border-[#DFD7CC] px-2.5 py-2 cursor-pointer">
                            <input
                              type="color"
                              value={customC2}
                              onChange={(e) => {
                                setCustomC2(e.target.value);
                                setSelections((prev) => ({ ...prev, color: 'custom' }));
                              }}
                              className="w-7 h-7 border-0 bg-transparent cursor-pointer"
                            />
                            <div className="min-w-0">
                              <span className="text-[10px] uppercase tracking-wider text-[#78716C] block">
                                Motif
                              </span>
                              <span className="text-xs font-mono text-[#2C1814]">{customC2}</span>
                            </div>
                          </label>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* 04 FIBER & EDGE */}
                  {activeTab === 'material' && (
                    <motion.div
                      key="material"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="font-serif text-xl text-[#2C1814] mb-1">Fiber &amp; Weave</h3>
                        <p className="text-sm text-[#6E6259] mb-4">
                          Every fiber is sustainably sourced and hand-finished by our artisans.
                        </p>
                        <div className="space-y-2.5">
                          {MATERIALS.map((m) => {
                            const active = selections.material === m.id;
                            return (
                              <button
                                key={m.id}
                                onClick={() => setSelections({ ...selections, material: m.id })}
                                className={`w-full text-left p-3.5 border transition-all flex items-start justify-between gap-3 ${
                                  active
                                    ? 'border-[#2C1814] bg-[#FAF9F7] ring-1 ring-[#2C1814]'
                                    : 'border-[#E5DDD2] hover:border-[#9A7B2C]'
                                }`}
                              >
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-[#2C1814]">
                                      {m.label}
                                    </span>
                                    <span className="text-[11px] text-[#9A7B2C] font-medium">
                                      {m.knots}
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#6E6259] mt-0.5">{m.desc}</p>
                                </div>
                                <div className="text-right shrink-0">
                                  <span className="text-xs font-semibold text-[#2C1814] block">
                                    {formatPrice(m.ratePerSqFt)}/sq ft
                                  </span>
                                  <span className="text-[10px] text-[#78716C]">{m.leadTime}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-5 border-t border-[#E5DDD2]">
                        <h4 className="font-serif text-lg text-[#2C1814] mb-3">Edge Finishing</h4>
                        <div className="grid grid-cols-3 gap-2.5">
                          {BORDERS.map((b) => {
                            const active = selections.borderStyle === b.id;
                            return (
                              <button
                                key={b.id}
                                onClick={() => setSelections({ ...selections, borderStyle: b.id })}
                                className={`p-2 text-xs font-semibold border transition-all text-center ${
                                  active
                                    ? 'border-[#2C1814] bg-[#FAF9F7] text-[#2C1814] ring-1 ring-[#2C1814]'
                                    : 'bg-white text-[#4A3F38] border-[#E5DDD2] hover:border-[#9A7B2C]'
                                }`}
                              >
                                <EdgePreviewIcon
                                  borderId={b.id}
                                  c1={selectedColor.c1}
                                  c2={selectedColor.c2}
                                />
                                <span>{b.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Price Estimate & Actions */}
              <div className="mt-8 pt-6 border-t border-[#E5DDD2] space-y-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-[0.16em] text-[#78716C] block">
                      Estimated Commission
                    </span>
                    <span className="text-xs text-[#6E6259]">
                      Includes complimentary CAD render &amp; delivery
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-serif text-2xl sm:text-3xl text-[#2C1814]">
                      {formatPrice(estimatedUsd)}
                    </span>
                    <span className="block text-[11px] text-[#78716C]">
                      Est. {selectedMaterial.leadTime}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setShowSummary(true)}
                  className="w-full py-4 bg-[#2C1814] hover:bg-[#3E241E] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
                >
                  Request Bespoke Quote &amp; CAD Render
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={getWhatsAppLink(swatchBoxMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-3 border border-[#2C1814] text-[#2C1814] hover:bg-[#FAF9F7] text-xs font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors"
                  >
                    <Package className="w-4 h-4" />
                    Order Swatch Box
                  </a>
                  <a
                    href={getWhatsAppLink(generateSummary())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-3 border border-[#D8CFC3] text-[#2C1814] hover:border-[#2C1814] text-xs font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Atelier
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Commission Summary Modal ──────────────────────────────────────── */}
      <AnimatePresence>
        {showSummary && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-50"
              onClick={() => setShowSummary(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[94vw] max-w-lg bg-[#FAF9F7] border border-[#DFD7CC] shadow-2xl overflow-hidden"
            >
              <div className="bg-[#2C1814] px-6 py-5 flex items-center justify-between text-white">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#F3D98B]">
                    Atelier Specification Sheet
                  </p>
                  <h3 className="font-serif text-xl mt-0.5">Your Bespoke Rug</h3>
                </div>
                <button
                  onClick={() => setShowSummary(false)}
                  className="p-1.5 text-white/70 hover:text-white"
                  aria-label="Close specification sheet"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-2.5 text-sm">
                {[
                  { label: 'Motif', value: selectedPattern.label },
                  { label: 'Silhouette', value: selectedShape.label },
                  { label: 'Dimensions', value: `${sizeSummaryText} (${areaSqFt.toFixed(0)} sq ft)` },
                  { label: 'Yarn Colors', value: selectedColor.label },
                  { label: 'Fiber & Weave', value: `${selectedMaterial.label} · ${selectedMaterial.knots}` },
                  { label: 'Edge Finish', value: BORDERS.find((b) => b.id === selections.borderStyle)?.label },
                  { label: 'Estimated Total', value: `${formatPrice(estimatedUsd)} (${selectedMaterial.leadTime})` },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex justify-between gap-4 py-2 border-b border-[#E8E2D9] last:border-0"
                  >
                    <span className="text-[#6E6259]">{row.label}</span>
                    <span className="font-semibold text-[#2C1814] text-right">{row.value}</span>
                  </div>
                ))}
              </div>

              <div className="px-6 pb-6 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={getWhatsAppLink(generateSummary())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-4 bg-[#2C1814] hover:bg-[#3E241E] text-white text-xs font-semibold uppercase tracking-[0.15em] flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send on WhatsApp
                  </a>
                  <a
                    href={`mailto:${getContactEmail()}?subject=Bespoke Rug Commission&body=${encodeURIComponent(generateSummary())}`}
                    className="py-3.5 px-4 border border-[#2C1814] text-[#2C1814] hover:bg-white text-xs font-semibold uppercase tracking-[0.15em] flex items-center justify-center gap-2 transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    Email Atelier
                  </a>
                </div>
                <button
                  onClick={handleCopySpec}
                  className="w-full py-2.5 text-xs font-medium text-[#6E6259] hover:text-[#2C1814] flex items-center justify-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Specification copied to clipboard' : 'Copy specification sheet'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Timeline Steps */}
      <div id="steps" className="relative max-w-[1280px] mx-auto px-6 py-24 overflow-hidden">
        {/* Central Timeline Line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-[#c5b358]/30 to-transparent hidden md:block -translate-x-1/2"></div>

        {steps.map((step, i) => {
          const isEven = i % 2 === 0;
          return (
            <div key={step.num} className="relative flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-12 mb-16 sm:mb-32 group">
              {/* Content */}
              <div className={`w-full md:w-5/12 text-center ${isEven ? 'md:text-right md:order-1' : 'md:text-left md:order-2'}`}>
                <div className="inline-block mb-4 p-3 bg-primary/10 rounded-full text-primary">
                  <span className="material-symbols-outlined text-3xl">{step.icon}</span>
                </div>
                <h3 className="text-primary font-bold text-lg mb-2">Step {step.num}</h3>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">{step.title}</h2>
                <p className="text-slate-600 leading-relaxed">{step.desc}</p>
                {step.num === '04' && (
                  <div className="mt-6 p-4 bg-white rounded-lg border-l-4 border-primary shadow-sm">
                    <p className="italic text-sm text-slate-500">"The 3D render was spot on. I knew exactly what I was getting." — Sarah J.</p>
                  </div>
                )}
              </div>

              {/* Timeline Node */}
              <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center justify-center w-12 h-12 rounded-full bg-background-light border-2 border-primary z-10 shadow-[0_0_15px_rgba(15,189,73,0.3)]">
                <span className="text-primary font-bold text-sm">{step.num}</span>
              </div>

              {/* Visual */}
              <div className={`w-full md:w-5/12 ${isEven ? 'md:order-3' : ''}`}>
                <div className="aspect-[4/3] rounded-xl overflow-hidden shadow-2xl relative group-hover:shadow-primary/20 transition-all duration-500">
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors z-10"></div>
                  <img src={step.img} alt={step.imgAlt} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Premium Materials Section */}
      <div className="bg-luxury-green text-white py-24 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
          <span className="material-symbols-outlined" style={{ fontSize: '400px' }}>filter_vintage</span>
        </div>
        <div className="max-w-[1280px] mx-auto relative z-10">
          <div className="mb-16 text-center">
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-6 tracking-tight">The Foundation of Luxury</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto font-light">
              We source only the finest fibers from around the world to ensure your piece stands the test of time and trend.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: 'diamond', title: 'New Zealand Wool', desc: 'Celebrated for its purity and whiteness, allowing for the most vibrant dye absorption. Durable, resilient, and naturally stain-resistant.' },
              { icon: 'spa', title: 'Bamboo Silk', desc: 'A sustainable luxury with a soft, lustrous sheen similar to traditional silk but with a modern eco-conscious footprint.' },
              { icon: 'water_drop', title: 'Pure Chinese Silk', desc: 'The ultimate in opulence. Its triangular prism-like fiber structure refracts light, giving the rug a shimmering, dynamic appearance.' },
            ].map((mat, i) => (
              <div key={i} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:bg-white/10 transition-all duration-300 group">
                <div className="mb-6 text-[#c5b358]">
                  <span className="material-symbols-outlined text-4xl group-hover:scale-110 transition-transform">{mat.icon}</span>
                </div>
                <h3 className="text-2xl font-bold mb-3 text-white">{mat.title}</h3>
                <p className="text-gray-400 leading-relaxed">{mat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 px-6 bg-background-light">
        <div className="max-w-4xl mx-auto text-center bg-white rounded-2xl shadow-xl p-10 md:p-16 border border-gray-100">
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-6">Ready to Weave Your Story?</h2>
          <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto">
            Our design consultants are ready to guide you through every knot and hue. Start your custom rug journey today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
            <a
              href={getWhatsAppLink("Hi! I'm interested in a custom rug.")}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto btn-whatsapp flex items-center justify-center gap-3 text-lg"
            >
              <span className="material-symbols-outlined">chat</span>
              WhatsApp Us
            </a>
            <a
              href={`mailto:${getContactEmail()}?subject=Custom Rug Inquiry`}
              className="w-full sm:w-auto btn-dark flex items-center justify-center gap-3 text-lg"
            >
              <span className="material-symbols-outlined">mail</span>
              Email Design Team
            </a>
          </div>
          <p className="mt-8 text-sm text-slate-400">
            Typical response time: Under 2 hours during business hours.
          </p>
        </div>
      </div>
    </div>
  );
}
