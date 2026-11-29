import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getWhatsAppLink } from '../../utils/contactConfig';

export default function FloatingActions() {
  const { pathname } = useLocation();
  const [whatsappPulse, setWhatsappPulse] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setWhatsappPulse(false), 5000);
    return () => clearTimeout(t);
  }, []);

  if (pathname.startsWith('/admin')) return null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
      <a
        href={getWhatsAppLink("Hi! I'm interested in your luxury rugs.")}
        target="_blank"
        rel="noopener noreferrer"
        className="relative group block"
        title="Chat with us on WhatsApp"
        aria-label="Chat with us on WhatsApp"
      >
        {whatsappPulse && (
          <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-30" />
        )}
        <div className="relative w-14 h-14 rounded-full bg-[#25D366] shadow-lg shadow-[#25D366]/30 flex items-center justify-center text-white hover:scale-110 transition-transform">
          <svg
            viewBox="0 0 32 32"
            className="w-7 h-7 fill-current"
            aria-hidden="true"
          >
            <path d="M16.004 3C8.832 3 3 8.832 3 16.004c0 2.294.6 4.53 1.738 6.5L3 29l6.682-1.712A12.94 12.94 0 0 0 16.004 29C23.172 29 29 23.172 29 16.004S23.172 3 16.004 3zm0 23.62c-1.99 0-3.94-.536-5.64-1.55l-.404-.24-3.966 1.016 1.058-3.868-.264-.42A10.56 10.56 0 0 1 5.38 16.004c0-5.858 4.766-10.624 10.624-10.624 5.858 0 10.62 4.766 10.62 10.624 0 5.854-4.762 10.616-10.62 10.616zm5.826-7.95c-.32-.16-1.89-.932-2.182-1.038-.294-.106-.508-.16-.72.16-.214.32-.826 1.038-1.012 1.252-.186.214-.374.24-.694.08-.32-.16-1.35-.498-2.572-1.586-.95-.848-1.592-1.894-1.778-2.214-.186-.32-.02-.492.14-.652.144-.144.32-.374.48-.56.16-.186.214-.32.32-.534.106-.214.054-.4-.026-.56-.08-.16-.72-1.734-.986-2.374-.26-.624-.524-.54-.72-.55l-.614-.01c-.214 0-.56.08-.854.4-.294.32-1.12 1.094-1.12 2.668s1.146 3.094 1.306 3.308c.16.214 2.256 3.444 5.466 4.83.764.33 1.36.526 1.824.674.766.244 1.464.21 2.016.126.614-.092 1.89-.772 2.156-1.518.266-.746.266-1.386.186-1.518-.08-.134-.294-.214-.614-.374z" />
          </svg>
        </div>
        <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-slate-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Chat with us
        </span>
      </a>
    </div>
  );
}
