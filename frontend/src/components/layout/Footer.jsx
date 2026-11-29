import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import { getCachedSettings, cacheSettings } from '../../utils/contactConfig';
import { WordmarkFooter } from '@/components/ui/wordmark-footer';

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
  const contactEmail = settings.contactEmail || 'info@worldweavecarpets.com';
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hi! I'm visiting your website and would love to know more about your handcrafted rugs and carpets. Could you help me?",
  )}`;

  const columns = [
    {
      title: 'Collections',
      links: [
        { label: 'Washable Rugs', href: '/collections/washable-rugs' },
        { label: 'Large Rugs', href: '/collections/large-rugs' },
        { label: 'Area Rugs', href: '/collections/area-rugs' },
        { label: 'Wool Rugs', href: '/collections/wool-rugs' },
        { label: 'Indian Rugs', href: '/collections/indian-rugs' },
      ],
    },
    {
      title: 'About & Services',
      links: [
        { label: 'Customize Your Rug', href: '/customize' },
        { label: 'B2B Program', href: '/b2b' },
        { label: 'Our Story', href: '/about' },
        { label: 'Journal', href: '/journal' },
      ],
    },
    {
      title: 'Connect',
      links: [
        { label: 'WhatsApp', href: whatsappHref },
        { label: 'Instagram', href: 'https://www.instagram.com/worldweavecarpets/' },
        { label: 'Admin Panel', href: '/admin' },
      ],
    },
  ];

  return (
    <WordmarkFooter
      name="World Weave Carpets"
      legalName="World Weave Carpets. All rights reserved."
      year={new Date().getFullYear()}
      description="Crafting the finest hand-knotted rugs for the world's most beautiful homes."
      status="Worldwide shipping available"
      email={contactEmail}
      columns={columns}
      className="border-t border-white/10"
      style={{
        '--background': '26 15.6% 8.8%',
        '--foreground': '38 33% 95%',
        '--muted-foreground': '34 18% 78%',
        '--color-primary': '#D6CCC0',
      }}
    />
  );
}
