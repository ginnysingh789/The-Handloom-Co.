import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Hand, Layers, Award, Users, ArrowRight, Star, X, MessageCircle } from 'lucide-react';
import { getWhatsAppLink } from '../utils/contactConfig';
import { api } from '../utils/api';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const defaultReviews = [
  { _id: 'd1', name: 'Priya Sharma', role: 'Interior Designer, Delhi', text: 'The quality of World Weave Carpets is unmatched. The craftsmanship is truly exceptional. Every piece feels like a work of art.', rating: 5 },
  { _id: 'd2', name: 'Rajesh Mehta', role: 'Homeowner, Mumbai', text: 'We ordered a custom Persian-style rug for our living room and it exceeded all expectations. The colors are vibrant and the texture is luxurious.', rating: 5 },
  { _id: 'd3', name: 'Ananya Gupta', role: 'Architect, Bangalore', text: 'Their B2B program is seamless, the pricing is competitive, and the delivery is always on time. A truly professional experience.', rating: 5 },
];

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'WC';
}

export default function AboutPage() {
  const [reviews, setReviews] = useState(defaultReviews);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [isReviewPaused, setIsReviewPaused] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', role: '', text: '', rating: 5 });
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');

  const displayedReviews = reviews.length > 0 ? reviews : defaultReviews;
  const safeReviewIdx = activeReviewIdx % displayedReviews.length;
  const currentReview = displayedReviews[safeReviewIdx];

  useEffect(() => {
    if (isReviewPaused || displayedReviews.length <= 1) return;
    const id = setInterval(() => {
      setActiveReviewIdx((prev) => (prev + 1) % displayedReviews.length);
    }, 5000);
    return () => clearInterval(id);
  }, [isReviewPaused, displayedReviews.length, activeReviewIdx]);

  useEffect(() => {
    if (!showForm) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowForm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showForm]);

  useEffect(() => {
    async function loadReviews() {
      const data = await api.getReviews();
      if (data && data.length > 0) {
        setReviews(data);
        localStorage.setItem('wwc_reviews', JSON.stringify(data));
      } else {
        const cached = localStorage.getItem('wwc_reviews');
        if (cached) {
          try { setReviews(JSON.parse(cached)); } catch {}
        }
      }
    }
    loadReviews();
  }, []);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.text.trim()) return;
    setSubmitting(true);
    setSubmitMsg('');
    const result = await api.submitReview(formData);
    if (result) {
      setSubmitMsg('Thank you! Your review has been submitted and will appear after approval.');
      setFormData({ name: '', role: '', text: '', rating: 5 });
      setTimeout(() => { setShowForm(false); setSubmitMsg(''); }, 3000);
    } else {
      // Fallback: save to localStorage
      const localReviews = JSON.parse(localStorage.getItem('wwc_pending_reviews') || '[]');
      localReviews.push({ ...formData, _id: 'local_' + Date.now(), createdAt: new Date().toISOString(), approved: true });
      localStorage.setItem('wwc_pending_reviews', JSON.stringify(localReviews));
      const allLocal = [...reviews, ...localReviews.filter(r => r.approved)];
      setReviews(allLocal);
      setSubmitMsg('Thank you! Your review has been saved.');
      setFormData({ name: '', role: '', text: '', rating: 5 });
      setTimeout(() => { setShowForm(false); setSubmitMsg(''); }, 3000);
    }
    setSubmitting(false);
  };

  return (
    <div className="bg-background-light min-h-screen">
      {/* Hero */}
      <section className="relative w-full min-h-[90vh] lg:min-h-screen flex items-center bg-[#111318] text-[#F1EEEA] overflow-hidden rounded-none">
        <img
          src="https://res.cloudinary.com/dhyjy3pnz/image/upload/f_auto,q_auto,w_1920,c_limit/v1797713700/world-weave-rugs/about-hero.png"
          alt="Master artisan weaving at a wooden handloom"
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-right lg:object-center scale-[1.06] origin-top-left"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#111318]/75 via-[#111318]/25 to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 w-full px-6 lg:px-14 xl:px-20 max-w-2xl">
          <motion.span
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#F1EEEA]/75 mb-4 block"
          >
            Our Story
          </motion.span>
          <motion.h1
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { duration: 0.6, delay: 0.1 } } }}
            className="font-['Abril_Fatface',serif] font-normal text-5xl sm:text-6xl lg:text-[72px] leading-[1.05] text-[#F1EEEA]"
          >
            About Us
          </motion.h1>
          <motion.p
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { duration: 0.6, delay: 0.2 } } }}
            className="font-sans text-sm lg:text-base text-[#F1EEEA]/80 mt-4 max-w-md leading-relaxed"
          >
            A legacy of craftsmanship, quality, and trust — built over decades.
          </motion.p>
        </div>
      </section>

      {/* Company Story */}
      <section className="bg-[#F1EEEA] border-b border-[#111318]/15">
        <div className="w-full px-6 lg:px-12 xl:px-16 pt-16 pb-20 lg:pt-20 lg:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column — Minimal Dot Eyebrow */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="lg:col-span-4 flex items-center gap-2.5 lg:pt-3"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#A47E62] shrink-0" aria-hidden="true" />
            <span className="font-sans text-sm font-medium text-[#111318] tracking-wide">
              Our journey
            </span>
          </motion.div>

          {/* Right Column — Editorial Statement & Supporting Story */}
          <div className="lg:col-span-8">
            <motion.h2
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="font-['Abril_Fatface',serif] font-normal text-4xl sm:text-5xl lg:text-[56px] xl:text-[64px] leading-[1.12] text-[#111318] max-w-4xl"
            >
              From humble beginnings to global excellence — crafting rugs made to endure
            </motion.h2>

            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true }}
              variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { duration: 0.6, delay: 0.15 } } }}
              className="font-sans mt-10 lg:mt-12 max-w-2xl space-y-5 text-[15px] lg:text-[17px] leading-relaxed text-[#4A4641]"
            >
              <p className="text-[#111318]">
                At <strong className="font-medium">World Weave Carpets</strong>, we focus on creating rugs that meet the expectations of modern international markets — where design, consistency, and reliability matter as much as aesthetics.
              </p>
              <p>
                Developed with a deep understanding of global trends and performance standards, our collections span contemporary minimalism to timeless handloom textures — built to complement residential and commercial interiors alike.
              </p>
              <p>
                Every order pairs skilled craftsmanship with structured production and rigorous quality checks. From private labels and bulk orders to bespoke commissions, we prioritize clear communication, dependable timelines, and responsible sourcing.
              </p>
              <p className="text-[#111318] font-medium border-t border-[#111318]/15 pt-6 mt-8">
                As we grow, our goal remains simple — to build long-term partnerships by delivering well-crafted rugs, dependable service, and a seamless buying experience.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-[#F1EEEA] border-t border-[#111318]/10">
        <div className="w-full px-6 lg:px-12 xl:px-16 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 xl:gap-24 items-stretch">
          {/* Left Column — Sticky Editorial Intro */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="lg:col-span-5 flex flex-col justify-between h-full"
          >
            <div className="flex-1">
              <div className="lg:sticky lg:top-28">
                <span className="font-sans text-xs tracking-[0.22em] uppercase text-[#A47E62] mb-4 block">
                  Values
                </span>
                <h2 className="font-['Abril_Fatface',serif] font-normal text-4xl sm:text-5xl lg:text-[52px] leading-[1.08] text-[#111318]">
                  What We Stand For
                </h2>
                <p className="font-sans text-[15px] lg:text-[17px] leading-relaxed text-[#4A4641] mt-6 lg:mt-8 max-w-md">
                  At World Weave Carpets, every decision is guided by craftsmanship, transparency, and a commitment to spaces built to endure.
                </p>
              </div>
            </div>

            {/* Decorative Staggered Dot-Matrix Pattern (8 cols x 6 rows) */}
            <div
              aria-hidden="true"
              className="hidden lg:grid grid-cols-8 gap-3 w-fit mt-16 lg:mt-24 shrink-0 pointer-events-none"
            >
              {[0, 1, 2, 3, 4, 5].flatMap((row) =>
                [0, 1, 2, 3, 4, 5, 6, 7].map((col) => {
                  const filled =
                    (row <= 1 && col < 4) ||
                    (row >= 2 && row <= 3) ||
                    (row >= 4 && col >= 4);
                  const accent = (row === 1 && col === 0) || (row === 3 && col === 3);
                  return (
                    <span
                      key={`${row}-${col}`}
                      className={`w-7 h-7 xl:w-9 xl:h-9 rounded-full ${
                        !filled
                          ? 'opacity-0'
                          : accent
                            ? 'bg-[#A47E62]/55'
                            : 'bg-[#A47E62]/15'
                      }`}
                    />
                  );
                })
              )}
            </div>
          </motion.div>

          {/* Right Column — Numbered Hairline Rows */}
          <div className="lg:col-span-7 font-sans">
            {[
              { num: '01', title: 'Quality Assurance', desc: 'Every rug undergoes rigorous quality checks to ensure only the finest products reach your home.' },
              { num: '02', title: 'Trust & Ethics', desc: 'We believe in transparent business practices, fair pricing, and honest customer relationships.' },
              { num: '03', title: '24/7 Support', desc: 'Our dedicated customer support team is always available to assist you with any queries.' },
              { num: '04', title: 'Global Reach', desc: 'From local roots to global presence — we deliver premium carpets worldwide.' },
            ].map((item, i) => (
              <motion.div
                key={item.num}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { duration: 0.4, delay: i * 0.08 } } }}
                className={`py-8 lg:py-10 grid grid-cols-[56px_1fr] sm:grid-cols-[80px_1fr] gap-4 lg:gap-8 items-start border-t border-[#111318]/20 ${
                  i === 3 ? 'border-b border-[#111318]/20' : ''
                }`}
              >
                <span className="text-2xl lg:text-3xl font-light tracking-tight text-[#A47E62] leading-tight">
                  {item.num}
                </span>
                <div>
                  <h3 className="text-2xl lg:text-[28px] font-semibold leading-tight text-[#111318]">
                    {item.title}
                  </h3>
                  <p className="text-[15px] lg:text-base leading-relaxed text-[#4A4641] mt-2.5 max-w-xl">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="bg-[#F1EEEA] border-y border-[#111318]/15">
        <div className="w-full px-6 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#111318]/15">
            {[
              {
                Icon: Leaf,
                title: 'Sustainable',
                caption: 'Responsibly sourced natural fibers & dyes',
              },
              {
                Icon: Hand,
                title: 'Handcrafted',
                caption: 'Woven individually by master artisans',
              },
              {
                Icon: Layers,
                title: 'Genuine Materials',
                caption: 'Pure wool, silk & authentic craftsmanship',
              },
            ].map(({ Icon, title, caption }, i) => (
              <motion.div
                key={title}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { duration: 0.4, delay: i * 0.08 } } }}
                className="py-10 lg:py-12 md:px-8 flex flex-col items-center text-center"
              >
                <Icon className="w-7 h-7 text-[#A47E62] mb-4" strokeWidth={1.35} aria-hidden="true" />
                <span className="font-sans text-sm lg:text-[15px] font-medium tracking-[0.12em] uppercase text-[#111318]">
                  {title}
                </span>
                <p className="font-sans text-[13px] lg:text-sm text-[#4A4641] mt-2 max-w-[28ch]">
                  {caption}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Artisan Story */}
      <section className="bg-[#F1EEEA]">
        <div className="w-full px-6 lg:px-12 xl:px-16 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-24 items-center">
          {/* Left Column — Editorial Story & Ethical Proof Points */}
          <div className="w-full">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <span className="font-sans text-xs tracking-[0.22em] uppercase text-[#A47E62] mb-3 block">
                Craftsmanship
              </span>
              <h2 className="font-['Abril_Fatface',serif] font-normal text-4xl sm:text-5xl lg:text-[52px] leading-[1.08] text-[#111318]">
                Crafted by Artisan Hands
              </h2>
            </motion.div>

            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true }}
              variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { duration: 0.6, delay: 0.15 } } }}
              className="font-sans space-y-5 mt-6 text-[15px] lg:text-[17px] leading-relaxed text-[#4A4641]"
            >
              <p>
                Every World Weave Carpets creation tells a story of heritage and craftsmanship that spans generations. Our rugs are meticulously handcrafted by skilled artisans in Jaipur, India, using techniques passed down through families for centuries.
              </p>
              <p>
                We work directly with artisan communities, ensuring fair wages and preserving traditional craftsmanship. Each rug takes 3–6 months to complete, with master weavers tying thousands of individual knots by hand.
              </p>
            </motion.div>

            <div className="border-t border-[#111318]/15 pt-6 mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 font-sans">
              {[
                { Icon: Award, label: 'Fair Trade Certified' },
                { Icon: Leaf, label: 'Sustainable Practices' },
                { Icon: Users, label: 'Community Support' },
              ].map(({ Icon, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-[#A47E62] shrink-0" strokeWidth={1.35} aria-hidden="true" />
                  <span className="text-[13px] lg:text-sm font-medium text-[#111318]">{label}</span>
                </div>
              ))}
            </div>

            <a
              href="#"
              className="font-sans text-[13px] lg:text-sm font-medium tracking-[0.08em] uppercase text-[#111318] hover:text-[#A47E62] border-b border-[#111318] hover:border-[#A47E62] pb-1 mt-8 inline-flex items-center gap-2 transition-colors"
            >
              Learn more about our artisans
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>

          {/* Right Column — Sharp, Flat Rug Detail Photo */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="w-full"
          >
            <div className="aspect-[5/4] w-full bg-[#ECE8E2] overflow-hidden rounded-none shadow-none">
              <img
                src="https://res.cloudinary.com/dhyjy3pnz/image/upload/f_auto,q_auto,w_1200,c_limit/v1797713706/world-weave-rugs/about-artisan-hand.png"
                alt="Artisan hands weaving a hand-knotted rug"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center scale-[1.06] origin-top-left rounded-none"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Client Voices — Editorial Quote Carousel */}
      <section
        className="bg-[#F1EEEA] border-t border-black/[0.11] py-28 md:py-36 lg:py-44"
        onMouseEnter={() => setIsReviewPaused(true)}
        onMouseLeave={() => setIsReviewPaused(false)}
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <h6 className="font-sans text-[12px] font-normal leading-[1.25] tracking-[0.2em] uppercase text-[#A47E62] mb-3">
            CLIENT VOICES
          </h6>

          <div className="grid">
            {displayedReviews.map((review, idx) => {
              const active = idx === safeReviewIdx;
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
                        className={`w-3.5 h-3.5 ${
                          star <= (Number(review.rating) || 5)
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
                      <p className="font-sans text-[13px] font-medium text-[#111318] leading-tight">
                        {review.name}
                      </p>
                      {review.role && (
                        <p className="font-sans text-[12px] text-[#5F646F]/75 leading-tight mt-0.5">
                          {review.role}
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

          <div className="mt-10">
            <button
              type="button"
              onClick={() => {
                setSubmitMsg('');
                setShowForm(true);
              }}
              className="font-sans rounded-none shadow-none border border-[#111318] px-6 py-3 text-xs tracking-[0.14em] uppercase font-medium text-[#111318] hover:bg-[#111318] hover:text-[#F1EEEA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
            >
              Write a Review
            </button>
          </div>
        </div>
      </section>

      {/* Write a Review Modal */}
      {showForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-review-modal-title"
          onClick={() => setShowForm(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/60 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#F1EEEA] border border-[#111318]/15 p-8 lg:p-10 rounded-none shadow-none font-sans"
          >
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Close review modal"
              className="absolute top-6 right-6 p-1 text-[#111318] hover:text-[#A47E62] transition-colors rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleSubmitReview} className="space-y-5">
              <h3
                id="about-review-modal-title"
                className="font-['Abril_Fatface',serif] font-normal text-2xl sm:text-[28px] leading-tight text-[#111318] pr-8"
              >
                Share Your Experience
              </h3>

              {submitMsg && (
                <div className="p-3 border border-[#A47E62]/40 bg-white text-[#111318] text-sm rounded-none">
                  {submitMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] font-medium text-[#5F646F] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Priya Sharma"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#111318]/20 focus:border-[#A47E62] outline-none text-sm text-[#111318] rounded-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] font-medium text-[#5F646F] mb-1.5">
                    Your Role / City
                  </label>
                  <input
                    type="text"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g. Homeowner, Mumbai"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#111318]/20 focus:border-[#A47E62] outline-none text-sm text-[#111318] rounded-none"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs uppercase tracking-[0.14em] font-medium text-[#5F646F] mb-2">
                  Rating *
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating: star })}
                      aria-label={`Rate ${star} out of 5`}
                      className="p-0.5 rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= formData.rating
                            ? 'fill-[#A47E62] text-[#A47E62]'
                            : 'text-[#5F646F]/25'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-medium text-[#5F646F]">
                    {formData.rating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] font-medium text-[#5F646F] mb-1.5">
                  Your Review *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.text}
                  onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                  placeholder="Tell us about your experience with World Weave Carpets..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#111318]/20 focus:border-[#A47E62] outline-none text-sm text-[#111318] rounded-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#111318] hover:bg-[#111318]/90 text-[#F1EEEA] text-xs uppercase tracking-[0.16em] font-medium rounded-none shadow-none transition-colors disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CTA */}
      <section className="w-full px-6 lg:px-12 xl:px-16 py-20 lg:py-28 bg-[#111318] text-center border-t border-[#F1EEEA]/10">
        <div className="max-w-2xl mx-auto">
          <p className="font-sans text-xs tracking-[0.22em] uppercase text-[#A47E62] mb-4">
            Visit &amp; Explore
          </p>
          <h2 className="font-['Abril_Fatface',serif] font-normal text-4xl sm:text-5xl lg:text-[52px] leading-[1.1] text-[#F1EEEA]">
            Experience the Difference
          </h2>
          <p className="font-sans text-[15px] lg:text-[17px] leading-relaxed text-[#F1EEEA]/75 mt-5 max-w-xl mx-auto">
            Visit our showroom or explore our collections online to find the perfect carpet for your space.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/"
              className="font-sans rounded-none shadow-none bg-[#A47E62] hover:bg-[#F1EEEA] text-[#F1EEEA] hover:text-[#111318] px-8 py-4 text-xs font-medium tracking-[0.16em] uppercase transition-colors"
            >
              Explore Collections
            </a>
            <a
              href={getWhatsAppLink("Hi! I'd like to know more about World Weave Carpets.")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans rounded-none shadow-none border border-[#F1EEEA]/40 hover:border-[#F1EEEA] hover:bg-[#F1EEEA] text-[#F1EEEA] hover:text-[#111318] px-8 py-4 text-xs font-medium tracking-[0.16em] uppercase inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
