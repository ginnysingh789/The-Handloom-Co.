import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import { getCachedSettings, cacheSettings } from '../../utils/contactConfig';

const collectionLinks = [
  { label: 'Washable Rugs', to: '/collections/washable-rugs' },
  { label: 'Large Rugs', to: '/collections/large-rugs' },
  { label: 'Area Rugs', to: '/collections/area-rugs' },
  { label: 'Wool Rugs', to: '/collections/wool-rugs' },
  { label: 'Indian Rugs', to: '/collections/indian-rugs' },
];

const serviceLinks = [
  { label: 'Customize Your Rug', to: '/customize' },
  { label: 'B2B Program', to: '/b2b' },
  { label: 'Our Story', to: '/about' },
  { label: 'Journal', to: '/journal' },
];

const headingClass =
  'text-[12px] font-medium uppercase tracking-[0.18em] text-[#A47E62] mb-5';

const linkClass =
  'text-[14px] text-[#F1EEEA]/75 hover:text-[#FFFFFF] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]';

export default function Footer() {
  const [settings, setSettings] = useState(getCachedSettings());

  useEffect(() => {
    api.getSettings().then((data) => {
      if (data && data.whatsappNumber) {
        setSettings(data);
        cacheSettings(data);
      }
    });
  }, []);

  const whatsappNumber = (settings.whatsappNumber || '').replace(/[^0-9]/g, '');
  const contactEmail = settings.contactEmail || 'worldweavecarpets@gmail.com';
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hi! I'm visiting your website and would love to know more about your handcrafted rugs and carpets. Could you help me?",
  )}`;

  return (
    <footer className="bg-[#111318] text-[#F1EEEA] font-['Poppins',sans-serif] border-t border-white/[0.12] rounded-none shadow-none">
      <div className="w-full max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-14 pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-12 lg:gap-8">
          {/* Brand */}
          <div>
            <p className="font-['Abril_Fatface',serif] font-normal text-[28px] lg:text-[32px] leading-tight text-[#F1EEEA] mb-4">
              World Weave Carpets
            </p>
            <p className="text-[14px] leading-[1.7] text-[#F1EEEA]/65 max-w-[300px] mb-5">
              Crafting the finest hand-knotted rugs for the world&apos;s most beautiful homes.
            </p>
            <p className="inline-flex items-center gap-2.5 text-[13px] text-[#F1EEEA]/60">
              <span
                className="w-2 h-2 rounded-full bg-[#A47E62] inline-block shrink-0"
                aria-hidden="true"
              />
              Worldwide shipping available
            </p>
          </div>

          {/* Collections */}
          <nav aria-label="Collections">
            <h3 className={headingClass}>COLLECTIONS</h3>
            <ul className="space-y-3">
              {collectionLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* About & Services */}
          <nav aria-label="About and Services">
            <h3 className={headingClass}>ABOUT &amp; SERVICES</h3>
            <ul className="space-y-3">
              {serviceLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Connect */}
          <nav aria-label="Connect">
            <h3 className={headingClass}>CONNECT</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/worldweavecarpets/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  Instagram
                </a>
              </li>
              <li>
                <a href={`mailto:${contactEmail}`} className={linkClass}>
                  {contactEmail}
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="border-t border-white/[0.12] mt-16 pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#F1EEEA]/50 font-sans">
          <p>© {new Date().getFullYear()} World Weave Carpets. All rights reserved.</p>
          <a
            href={`mailto:${contactEmail}`}
            className="hover:text-[#FFFFFF] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62]"
          >
            {contactEmail}
          </a>
        </div>
      </div>
    </footer>
  );
}
