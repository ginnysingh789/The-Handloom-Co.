import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const STORAGE_KEY = 'wwc_currency';
const RATES_CACHE_KEY = 'wwc_fx_rates';
const RATES_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

// shortcut: fallback FX rates are static snapshots; live rates refresh from open.er-api.com when online
export const SUPPORTED_CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupee', locale: 'en-IN', defaultRate: 84.5 },
  { code: 'USD', symbol: '$', label: 'US Dollar', locale: 'en-US', defaultRate: 1 },
  { code: 'EUR', symbol: '€', label: 'Euro', locale: 'de-DE', defaultRate: 0.92 },
  { code: 'GBP', symbol: '£', label: 'British Pound', locale: 'en-GB', defaultRate: 0.79 },
  { code: 'AED', symbol: 'AED ', label: 'UAE Dirham', locale: 'en-AE', defaultRate: 3.67 },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar', locale: 'en-AU', defaultRate: 1.54 },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollar', locale: 'en-CA', defaultRate: 1.40 },
];

const CurrencyContext = createContext(null);

function loadSavedCurrencyCode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_CURRENCIES.some((c) => c.code === saved)) {
      return saved;
    }
  } catch { /* ignore */ }
  return 'INR';
}

function loadCachedRates() {
  try {
    const raw = localStorage.getItem(RATES_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.rates && Date.now() - parsed.timestamp < RATES_TTL_MS) {
      return parsed.rates;
    }
  } catch { /* ignore */ }
  return null;
}

export function convertAndFormatPrice(usdAmount, currencyObj) {
  const numeric = Number(usdAmount);
  if (!Number.isFinite(numeric)) return `${currencyObj.symbol}0`;
  const converted = Math.round(numeric * currencyObj.rate);
  return `${currencyObj.symbol}${converted.toLocaleString(currencyObj.locale)}`;
}

export function CurrencyProvider({ children }) {
  const [currencyCode, setCurrencyCodeState] = useState(loadSavedCurrencyCode);
  const [liveRates, setLiveRates] = useState(loadCachedRates);

  useEffect(() => {
    if (liveRates) return;
    let cancelled = false;
    fetch('https://open.er-api.com/v6/latest/USD')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.rates) return;
        setLiveRates(data.rates);
        try {
          localStorage.setItem(
            RATES_CACHE_KEY,
            JSON.stringify({ timestamp: Date.now(), rates: data.rates }),
          );
        } catch { /* ignore */ }
      })
      .catch(() => { /* keep default fallback rates */ });
    return () => {
      cancelled = true;
    };
  }, [liveRates]);

  const setCurrencyCode = useCallback((code) => {
    if (!SUPPORTED_CURRENCIES.some((c) => c.code === code)) return;
    setCurrencyCodeState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch { /* ignore */ }
  }, []);

  const currencies = useMemo(
    () =>
      SUPPORTED_CURRENCIES.map((c) => ({
        ...c,
        rate:
          c.code === 'USD'
            ? 1
            : typeof liveRates?.[c.code] === 'number' && liveRates[c.code] > 0
              ? liveRates[c.code]
              : c.defaultRate,
      })),
    [liveRates],
  );

  const currency = useMemo(
    () => currencies.find((c) => c.code === currencyCode) || currencies[0],
    [currencies, currencyCode],
  );

  const formatPrice = useCallback(
    (usdAmount) => convertAndFormatPrice(usdAmount, currency),
    [currency],
  );

  const value = useMemo(
    () => ({
      currency,
      currencies,
      setCurrencyCode,
      formatPrice,
    }),
    [currency, currencies, setCurrencyCode, formatPrice],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }
  return context;
}
