import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { staticProducts } from '../data/products';
import { useCurrency } from '../context/CurrencyContext';
import { getCachedSettings, cacheSettings } from '../utils/contactConfig';
import TrafficChart from '../components/admin/TrafficChart';

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}


const FIELD_SUGGESTIONS = {
  collections: ['Persian Heritage', 'Modern Minimal', 'Bohemian Nomad', 'Royal Mughal', 'Natural Weaves', 'Vintage Revival'],
  tags: ['hand-knotted', 'luxury', 'wool', 'silk', 'bestseller', 'living-room', 'heirloom', 'eco-friendly'],
  materials: ['100% Pure Silk', 'New Zealand Wool', 'Silk & Wool Blend', 'Bamboo Silk', 'Wool & Cotton Blend', '100% Natural Jute', 'Organic Cotton'],
  weaveTypes: ['Hand-Knotted', 'Hand-Tufted', 'Hand-Loomed', 'Flatweave / Kilim', 'Hand-Braided'],
  origins: ['Kashmir, India', 'Bhadohi, India', 'Jaipur, India', 'Mirzapur, India', 'Agra, India', 'Anatolia, Turkey'],
  deliveryTimelines: ['3-5 business days', '5-7 business days', '7-10 business days', '2-3 weeks (Made to Order)', '6-8 weeks (Bespoke)'],
  colorNames: ['Royal Ivory', 'Warm Sand', 'Deep Burgundy', 'Midnight Blue', 'Sage Mist', 'Terracotta Rust', 'Charcoal Slate', 'Antique Gold'],
  sizeLabels: ['3×5 ft', '4×6 ft', '5×8 ft', '6×9 ft', '8×10 ft', '9×12 ft', '10×14 ft', '2.5×10 ft Runner', '6 ft Round'],
  careTemplate: 'Vacuum regularly without a beater bar. Blot spills immediately with a clean white cloth. Professional rug cleaning recommended every 12–18 months.',
  shippingTemplate: 'Complimentary insured doorstep delivery. Easy 14-day returns in original packaging.',
};

export default function AdminPage() {
  const { formatPrice } = useCurrency();
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!sessionStorage.getItem('admin_token'));
  const [authChecking, setAuthChecking] = useState(true);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState('dashboard'); // 'dashboard' | 'list' | 'add' | 'settings' | 'reviews'
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [productCategory, setProductCategory] = useState('All');
  const [productView, setProductView] = useState('grid'); // 'grid' | 'table'
  const [allReviews, setAllReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: '', role: '', text: '', rating: 5 });
  const [reviewSaving, setReviewSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null or product object
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editSection, setEditSection] = useState('basic'); // 'basic' | 'material' | 'media' | 'sizes'
  const [editSizes, setEditSizes] = useState([{ label: '', price: '', stock: '' }]);
  const [modalSuccess, setModalSuccess] = useState('');

  // Contact settings state
  const [contactSettings, setContactSettings] = useState(getCachedSettings());
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // WhatsApp numbers state
  const [waNumbers, setWaNumbers] = useState([]);
  const [waForm, setWaForm] = useState({ label: '', country: '', number: '', isDefault: false });
  const [waSaving, setWaSaving] = useState(false);

  // Discount manager state
  const [bulkDiscount, setBulkDiscount] = useState('15');
  const [bulkCategory, setBulkCategory] = useState('All');
  const [discountSaving, setDiscountSaving] = useState(false);
  const [discountSearch, setDiscountSearch] = useState('');
  const [itemDiscounts, setItemDiscounts] = useState({});

  // Coupons state
  const [coupons, setCoupons] = useState([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [couponSaving, setCouponSaving] = useState(false);
  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percent',
    value: '10',
    minOrder: '0',
    maxDiscount: '',
    maxUses: '',
    expiresAt: '',
    note: '',
  });

  // Form state
  const [form, setForm] = useState({
    name: '',
    sku: '',
    shortDescription: '',
    longDescription: '',
    basePrice: '',
    originalPrice: '',
    discountPercent: '',
    category: '',
    collection: '',
    tags: '',
    material: '',
    weaveType: '',
    origin: '',
    deliveryTimeline: '5-7 business days',
    isFeatured: false,
    isNewArrival: false,
    isBestseller: false,
    imageUrl1: '',
    imageUrl2: '',
    imageUrl3: '',
    imageUrl4: '',
    colorName: '',
    colorHex: '#000000',
    size1Label: '',
    size1Price: '',
    size1Stock: '',
    size2Label: '',
    size2Price: '',
    size2Stock: '',
    size3Label: '',
    size3Price: '',
    size3Stock: '',
    detailsProduct: '',
    detailsCare: '',
    detailsShipping: '',
    detailsDesign: '',
    whatsappNumberId: '',
  });

  // Verify existing token on mount
  useEffect(() => {
    const token = sessionStorage.getItem('admin_token');
    if (!token) { setAuthChecking(false); return; }
    fetch('/api/admin/verify', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(() => { setIsAuthenticated(true); setAuthChecking(false); })
      .catch(() => { sessionStorage.removeItem('admin_token'); setIsAuthenticated(false); setAuthChecking(false); });
  }, []);

  // Helper to get auth headers
  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${sessionStorage.getItem('admin_token')}`,
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        sessionStorage.setItem('admin_token', data.token);
        setIsAuthenticated(true);
      } else {
        setLoginError(data.error || 'Invalid username or password.');
      }
    } catch {
      setLoginError('Server unavailable. Please try again.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('admin_token');
  };

  const loadProducts = async () => {
    setLoading(true);
    const data = await api.getProducts();
    if (data && data.length > 0) {
      const dbSlugs = new Set(data.map(p => p.slug));
      const uniqueStatic = staticProducts.filter(p => !dbSlugs.has(p.slug));
      setProducts([...data, ...uniqueStatic]);
    } else {
      setProducts(staticProducts);
    }
    setLoading(false);
  };

  const loadReviews = async () => {
    setReviewsLoading(true);
    const data = await api.getAllReviews();
    if (data) setAllReviews(data);
    setReviewsLoading(false);
  };

  const handleApproveReview = async (id) => {
    await api.approveReview(id);
    loadReviews();
  };

  const handleRejectReview = async (id) => {
    await api.rejectReview(id);
    loadReviews();
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Delete this review permanently?')) return;
    await api.deleteReview(id);
    loadReviews();
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.name || !reviewForm.text || !reviewForm.rating) {
      setError('Name, review text, and rating are required.');
      return;
    }
    setReviewSaving(true);
    const result = await api.adminCreateReview(reviewForm);
    setReviewSaving(false);
    if (result && result._id) {
      setSuccess(`Review by "${result.name}" added and approved!`);
      setReviewForm({ name: '', role: '', text: '', rating: 5 });
      loadReviews();
      setTimeout(() => setSuccess(''), 4000);
    } else {
      setError('Failed to add review.');
    }
  };

  const loadWaNumbers = async () => {
    const data = await api.getWhatsAppNumbers();
    if (data) setWaNumbers(data);
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadProducts();
      loadWaNumbers();
      // Load settings from DB
      api.getSettings().then((data) => {
        if (data && data.whatsappNumber) {
          setContactSettings(data);
          cacheSettings(data);
        }
      });
    }
  }, [isAuthenticated]);

  const resetForm = () => {
    setForm({
      name: '', sku: '', shortDescription: '', longDescription: '',
      basePrice: '', originalPrice: '', discountPercent: '', category: '', collection: '',
      tags: '', material: '', weaveType: '', origin: '',
      deliveryTimeline: '5-7 business days',
      isFeatured: false, isNewArrival: false, isBestseller: false,
      imageUrl1: '', imageUrl2: '', imageUrl3: '', imageUrl4: '',
      colorName: '', colorHex: '#000000',
      size1Label: '', size1Price: '', size1Stock: '',
      size2Label: '', size2Price: '', size2Stock: '',
      size3Label: '', size3Price: '', size3Stock: '',
      detailsProduct: '', detailsCare: '', detailsShipping: '', detailsDesign: '',
      whatsappNumberId: '',
    });
    setEditingProduct(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const results = await api.uploadImages(files);
      if (results && results.length > 0) {
        const urls = results.map(r => r.url);
        setForm(prev => {
          const updated = { ...prev };
          let slot = 1;
          while (slot <= 4 && updated[`imageUrl${slot}`]) slot++;
          urls.forEach(url => {
            if (slot <= 4) {
              updated[`imageUrl${slot}`] = url;
              slot++;
            }
          });
          return updated;
        });
        setSuccess(`${urls.length} image(s) uploaded to Cloudinary!`);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Upload failed. Check Cloudinary credentials in backend .env');
      }
    } catch (err) {
      setError('Image upload failed: ' + err.message);
    }
    setUploading(false);
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const missing = [
      !form.name && 'Product Name',
      !form.sku && 'SKU',
      !form.basePrice && 'Base Price',
      !form.category && 'Category',
    ].filter(Boolean);
    if (missing.length > 0) {
      setError(`Missing required field${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}.`);
      return;
    }

    setSaving(true);

    const images = [form.imageUrl1, form.imageUrl2, form.imageUrl3, form.imageUrl4].filter(Boolean);

    const sizes = editModalOpen
      ? editSizes
          .filter((s) => s.label?.trim() && s.price !== '' && s.price !== null)
          .map((s) => ({
            label: s.label.trim(),
            price: Number(s.price),
            stock: Number(s.stock) || 0,
            readyToShip: true,
          }))
      : [
          form.size1Label && form.size1Price && { label: form.size1Label, price: Number(form.size1Price), stock: Number(form.size1Stock) || 0, readyToShip: true },
          form.size2Label && form.size2Price && { label: form.size2Label, price: Number(form.size2Price), stock: Number(form.size2Stock) || 0, readyToShip: true },
          form.size3Label && form.size3Price && { label: form.size3Label, price: Number(form.size3Price), stock: Number(form.size3Stock) || 0, readyToShip: true },
        ].filter(Boolean);

    const productData = {
      name: form.name,
      slug: slugify(form.name),
      sku: form.sku,
      shortDescription: form.shortDescription,
      longDescription: form.longDescription,
      basePrice: Number(form.basePrice),
      originalPrice: Number(form.originalPrice) || Number(form.basePrice),
      discountPercent: Math.max(0, Math.min(90, Number(form.discountPercent) || 0)),
      category: form.category,
      collection: form.collection || form.category,
      tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      material: form.material,
      weaveType: form.weaveType,
      origin: form.origin,
      deliveryTimeline: form.deliveryTimeline,
      isFeatured: form.isFeatured,
      isNewArrival: form.isNewArrival,
      isBestseller: form.isBestseller,
      images,
      variants: [{
        color: {
          name: form.colorName || 'Default',
          hex: form.colorHex || '#000000',
          images,
        },
        sizes: sizes.length > 0 ? sizes : [{ label: 'Standard', price: Number(form.basePrice), stock: 10, readyToShip: true }],
      }],
      details: {
        productDetails: form.detailsProduct,
        washingCare: form.detailsCare,
        shippingReturns: form.detailsShipping,
        aboutDesign: form.detailsDesign,
      },
      whatsappNumberId: form.whatsappNumberId || null,
    };

    let result;
    if (editingProduct && isDbProduct(editingProduct)) {
      result = await api.updateProduct(editingProduct._id, productData);
    } else {
      result = await api.createProduct(productData);
    }

    if (result?.ok && result.data?._id) {
      const savedName = result.data.name;
      loadProducts();
      if (editModalOpen) {
        setModalSuccess(
          editingProduct
            ? `"${savedName}" updated successfully! Closing in 2s...`
            : `"${savedName}" added successfully! Closing in 2s...`
        );
        setTimeout(() => {
          setEditModalOpen(false);
          setModalSuccess('');
          resetForm();
        }, 2000);
      } else {
        setSuccess(`"${savedName}" has been added successfully! It will now appear on the homepage.`);
        resetForm();
        setTab('list');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => setSuccess(''), 6000);
      }
    } else {
      const rootCause = result?.error || 'Unexpected error while saving product.';
      setError(rootCause);
    }

    setSaving(false);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    const result = await api.deleteProduct(id);
    if (result) {
      setSuccess(`"${name}" deleted.`);
      loadProducts();
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError('Failed to delete. Make sure the backend is running.');
    }
  };

  const isDbProduct = (p) => p._id && /^[a-f0-9]{24}$/i.test(p._id);

  const handleEdit = (product) => {
    const v = product.variants?.[0];
    const sizes = v?.sizes || [];
    setForm({
      name: product.name || '',
      sku: product.sku || '',
      shortDescription: product.shortDescription || '',
      longDescription: product.longDescription || '',
      basePrice: product.basePrice || '',
      originalPrice: product.originalPrice || '',
      discountPercent: product.discountPercent ?? (
        product.originalPrice && product.originalPrice > product.basePrice
          ? Math.round(((product.originalPrice - product.basePrice) / product.originalPrice) * 100)
          : 0
      ),
      category: product.category || '',
      collection: product.collection || '',
      tags: (product.tags || []).join(', '),
      material: product.material || '',
      weaveType: product.weaveType || '',
      origin: product.origin || '',
      deliveryTimeline: product.deliveryTimeline || '5-7 business days',
      isFeatured: product.isFeatured || false,
      isNewArrival: product.isNewArrival || false,
      isBestseller: product.isBestseller || false,
      imageUrl1: product.images?.[0] || '',
      imageUrl2: product.images?.[1] || '',
      imageUrl3: product.images?.[2] || '',
      imageUrl4: product.images?.[3] || '',
      colorName: v?.color?.name || '',
      colorHex: v?.color?.hex || '#000000',
      size1Label: sizes[0]?.label || '', size1Price: sizes[0]?.price || '', size1Stock: sizes[0]?.stock || '',
      size2Label: sizes[1]?.label || '', size2Price: sizes[1]?.price || '', size2Stock: sizes[1]?.stock || '',
      size3Label: sizes[2]?.label || '', size3Price: sizes[2]?.price || '', size3Stock: sizes[2]?.stock || '',
      detailsProduct: product.details?.productDetails || '',
      detailsCare: product.details?.washingCare || '',
      detailsShipping: product.details?.shippingReturns || '',
      detailsDesign: product.details?.aboutDesign || '',
      whatsappNumberId: product.whatsappNumberId || '',
    });
    setEditSizes(
      sizes.length > 0
        ? sizes.map((s) => ({ label: s.label || '', price: s.price ?? '', stock: s.stock ?? '' }))
        : [{ label: '', price: '', stock: '' }]
    );
    setEditingProduct(product);
    setEditSection('basic');
    setEditModalOpen(true);
    setError('');
    setSuccess('');
    setModalSuccess('');
  };

  const handleOpenAdd = () => {
    resetForm();
    setEditSizes([{ label: '', price: '', stock: '' }]);
    setEditSection('basic');
    setEditModalOpen(true);
    setError('');
    setSuccess('');
    setModalSuccess('');
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setModalSuccess('');
    resetForm();
    setError('');
  };

  useEffect(() => {
    if (!editModalOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeEditModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [editModalOpen]);

  // ===== LOGIN GATE =====
  if (!isAuthenticated) {
    return (
      <div className="bg-background-light min-h-screen flex items-center justify-center px-4 pt-24 pb-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-[#0A2E18] px-8 py-8 text-center">
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-3xl text-primary">lock</span>
              </div>
              <h1 className="text-2xl font-bold text-white">Admin Login</h1>
              <p className="text-gray-400 text-sm mt-1">Enter your credentials to continue</p>
            </div>
            <form onSubmit={handleLogin} className="px-8 py-8 space-y-5">
              {loginError && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                  <span className="material-symbols-outlined text-lg">error</span>
                  {loginError}
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Username</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">person</span>
                  <input
                    type="text"
                    value={loginForm.username}
                    onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                    placeholder="Enter username"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">key</span>
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="Enter password"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">login</span>
                Sign In
              </button>
            </form>
            <div className="px-8 pb-6 text-center">
              <Link to="/" className="text-sm text-gray-400 hover:text-primary transition-colors">
                &larr; Back to Store
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getProductDiscount = (p) => {
    if (typeof p.discountPercent === 'number' && p.discountPercent > 0) return p.discountPercent;
    if (p.originalPrice && p.originalPrice > p.basePrice) {
      return Math.round(((p.originalPrice - p.basePrice) / p.originalPrice) * 100);
    }
    return 0;
  };

  const handleApplyBulkDiscount = async (pctInput, category = bulkCategory) => {
    const pct = Number(pctInput);
    if (!Number.isFinite(pct) || pct < 0 || pct > 90) {
      setError('Discount percentage must be between 0% and 90%.');
      return;
    }
    setError('');
    setSuccess('');
    setDiscountSaving(true);
    const res = await api.applyBulkDiscount({ discountPercent: pct, category });
    setDiscountSaving(false);

    // Update UI immediately (and refresh from DB if backend succeeded)
    if (res && res.success) {
      await loadProducts();
      setSuccess(
        pct > 0
          ? `Applied ${pct}% discount to ${res.modifiedCount} product(s)${category !== 'All' ? ` in ${category}` : ''}.`
          : `Removed discounts from ${res.modifiedCount} product(s)${category !== 'All' ? ` in ${category}` : ''}.`
      );
      setTimeout(() => setSuccess(''), 4000);
    } else {
      setError('Failed to apply storewide discount. Make sure the backend is running and you are logged in.');
    }
  };

  const handleApplyItemDiscount = async (product, pctInput) => {
    const pct = Number(pctInput);
    if (!Number.isFinite(pct) || pct < 0 || pct > 90) {
      setError('Discount percentage must be between 0% and 90%.');
      return;
    }
    setError('');
    setSuccess('');
    setDiscountSaving(true);
    const msrp = product.originalPrice && product.originalPrice > product.basePrice ? product.originalPrice : product.basePrice;
    const newBase = pct > 0 ? Math.max(1, Math.round(msrp * (1 - pct / 100))) : msrp;

    let ok = false;
    if (isDbProduct(product)) {
      const res = await api.applyBulkDiscount({ discountPercent: pct, productIds: [product._id] });
      ok = Boolean(res && res.success);
    }
    setDiscountSaving(false);

    if (ok) {
      await loadProducts();
      setSuccess(pct > 0 ? `Applied ${pct}% off to "${product.name}".` : `Removed discount from "${product.name}".`);
      setTimeout(() => setSuccess(''), 4000);
    } else if (!isDbProduct(product)) {
      // Static fallback product not yet in DB
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? { ...p, originalPrice: msrp, basePrice: newBase, discountPercent: pct } : p))
      );
      setSuccess(pct > 0 ? `Previewed ${pct}% off on "${product.name}" (save product to DB to persist).` : `Cleared preview discount on "${product.name}".`);
      setTimeout(() => setSuccess(''), 4000);
    } else {
      setError(`Failed to update discount for "${product.name}". Check your login session or backend.`);
    }
  };

  const loadCoupons = async () => {
    setCouponsLoading(true);
    const data = await api.getCoupons();
    if (Array.isArray(data)) setCoupons(data);
    setCouponsLoading(false);
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    const code = couponForm.code.trim().toUpperCase();
    const value = Number(couponForm.value);
    if (!code) { setError('Coupon code is required.'); return; }
    if (!Number.isFinite(value) || value <= 0 || (couponForm.type === 'percent' && value > 90)) {
      setError(couponForm.type === 'percent' ? 'Percent must be between 1 and 90.' : 'Discount amount must be greater than 0.');
      return;
    }
    setError('');
    setSuccess('');
    setCouponSaving(true);
    const created = await api.createCoupon({
      ...couponForm,
      code,
      value,
      minOrder: Number(couponForm.minOrder) || 0,
      maxDiscount: couponForm.maxDiscount ? Number(couponForm.maxDiscount) : null,
      maxUses: couponForm.maxUses ? Number(couponForm.maxUses) : null,
      expiresAt: couponForm.expiresAt || null,
    });
    setCouponSaving(false);
    if (created && created._id) {
      setCoupons((prev) => [created, ...prev]);
      setCouponForm({ code: '', type: 'percent', value: '10', minOrder: '0', maxDiscount: '', maxUses: '', expiresAt: '', note: '' });
      setSuccess(`Coupon "${created.code}" created!`);
      setTimeout(() => setSuccess(''), 4000);
    } else {
      setError('Failed to create coupon. Make sure the code is unique and you are logged in.');
    }
  };

  const handleToggleCoupon = async (coupon) => {
    const updated = await api.toggleCoupon(coupon._id);
    if (updated && updated._id) {
      setCoupons((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
    } else {
      setError('Failed to update coupon status.');
    }
  };

  const handleDeleteCoupon = async (coupon) => {
    if (!window.confirm(`Delete coupon "${coupon.code}"?`)) return;
    const res = await api.deleteCoupon(coupon._id);
    if (res) {
      setCoupons((prev) => prev.filter((c) => c._id !== coupon._id));
      setSuccess(`Coupon "${coupon.code}" deleted.`);
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError('Failed to delete coupon.');
    }
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      onClick: () => { setTab('dashboard'); setError(''); setSuccess(''); setSidebarOpen(false); },
    },
    {
      id: 'list',
      label: 'All Products',
      badge: products.length,
      icon: 'inventory_2',
      onClick: () => { setTab('list'); setSidebarOpen(false); },
    },
    {
      id: 'add',
      label: 'Add New Rug',
      icon: 'add_circle',
      onClick: () => { handleOpenAdd(); setSidebarOpen(false); },
    },
    {
      id: 'discounts',
      label: 'Discounts',
      badge: products.filter((p) => getProductDiscount(p) > 0).length || undefined,
      icon: 'sell',
      onClick: () => { setTab('discounts'); setError(''); setSuccess(''); setSidebarOpen(false); },
    },
    {
      id: 'coupons',
      label: 'Coupons',
      badge: coupons.filter((c) => c.active).length || undefined,
      icon: 'confirmation_number',
      onClick: () => { setTab('coupons'); setError(''); setSuccess(''); loadCoupons(); setSidebarOpen(false); },
    },
    {
      id: 'reviews',
      label: 'Reviews',
      icon: 'reviews',
      onClick: () => { setTab('reviews'); setError(''); setSuccess(''); loadReviews(); setSidebarOpen(false); },
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: 'settings',
      onClick: () => { setTab('settings'); setError(''); setSuccess(''); setSettingsSaved(false); setSidebarOpen(false); },
    },
  ];

  const activeTitle = navItems.find((item) => item.id === tab)?.label || 'Admin Panel';

  // ===== ADMIN PANEL (authenticated) =====
  return (
    <div className="bg-background-light min-h-screen pt-20 sm:pt-[84px] flex">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-20 sm:top-[84px] left-0 z-50 lg:z-10 h-[calc(100vh-5rem)] sm:h-[calc(100vh-84px)] w-64 shrink-0 bg-[#0A2E18] text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="px-5 py-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-primary">admin_panel_settings</span>
              <span className="text-xs font-bold uppercase tracking-widest text-white/90">Admin Panel</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white/70 hover:text-white"
              aria-label="Close sidebar"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={item.onClick}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-white text-[#0A2E18] font-bold shadow-sm'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-lg">{item.icon}</span>
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${active ? 'bg-[#0A2E18]/10 text-[#0A2E18]' : 'bg-white/10 text-white/80'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            to="/"
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            Back to Store
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-white/75 hover:bg-red-500/20 hover:text-red-300 transition-colors"
          >
            <span className="material-symbols-outlined text-lg">logout</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Top bar */}
        <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3.5 sm:py-4 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-1.5 rounded-lg text-slate-700 hover:bg-gray-100"
            aria-label="Open sidebar"
          >
            <span className="material-symbols-outlined text-2xl">menu</span>
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">{activeTitle}</h1>
        </div>

        {/* Alerts — sticky at top (hidden while modal is open so alerts don't duplicate) */}
        {!editModalOpen && (success || error) && (
          <div className="sticky top-0 z-30 max-w-[1280px] mx-auto px-3.5 sm:px-6 pt-4">
            {success && (
              <div className="flex items-center gap-3 bg-green-50 border border-green-300 text-green-800 rounded-xl px-4 sm:px-5 py-3.5 sm:py-4 text-sm font-bold shadow-lg animate-pulse">
                <span className="material-symbols-outlined text-2xl shrink-0">check_circle</span>
                <div>
                  <p>{success}</p>
                  <p className="text-xs font-normal text-green-600 mt-0.5">You can view it in the product list or on the homepage.</p>
                </div>
              </div>
            )}
            {error && (
              <div className="flex items-center gap-3 bg-red-50 border border-red-300 text-red-700 rounded-xl px-4 sm:px-5 py-3.5 sm:py-4 text-sm font-bold shadow-lg">
                <span className="material-symbols-outlined text-2xl shrink-0">error</span>
                <span className="break-words">{error}</span>
              </div>
            )}
          </div>
        )}

        <div className={tab === 'dashboard' ? 'w-full px-3.5 sm:px-6 xl:w-[92%] xl:px-0 mx-auto py-5 sm:py-6' : 'max-w-[1280px] mx-auto px-3.5 sm:px-6 py-5 sm:py-6'}>
          {/* ===== DASHBOARD TAB ===== */}
          {tab === 'dashboard' && <TrafficChart />}

          {/* ===== PRODUCT LIST TAB ===== */}
        {tab === 'list' && (() => {
          const categories = ['All', ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];
          const q = productSearch.trim().toLowerCase();
          const filteredProducts = products.filter((p) => {
            const matchesCat = productCategory === 'All' || p.category === productCategory;
            const matchesQ =
              !q ||
              p.name?.toLowerCase().includes(q) ||
              p.sku?.toLowerCase().includes(q) ||
              p.material?.toLowerCase().includes(q);
            return matchesCat && matchesQ;
          });

          return (
            <div className="space-y-5">
              {/* Toolbar: Search, Category Filter, View Toggle, Add */}
              <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="flex flex-1 flex-col sm:flex-row gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">search</span>
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search by name, SKU, material..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-sm"
                    />
                  </div>
                  <select
                    value={productCategory}
                    onChange={(e) => setProductCategory(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-slate-700 focus:border-primary outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-2">
                  <div className="inline-flex bg-gray-100 rounded-lg p-1">
                    <button
                      onClick={() => setProductView('grid')}
                      className={`p-1.5 rounded-md transition-colors ${productView === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-gray-500 hover:text-slate-800'}`}
                      title="Card Grid View"
                    >
                      <span className="material-symbols-outlined text-lg block">grid_view</span>
                    </button>
                    <button
                      onClick={() => setProductView('table')}
                      className={`p-1.5 rounded-md transition-colors ${productView === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-gray-500 hover:text-slate-800'}`}
                      title="Table View"
                    >
                      <span className="material-symbols-outlined text-lg block">view_list</span>
                    </button>
                  </div>

                  <button
                    onClick={handleOpenAdd}
                    className="px-4 py-2 rounded-lg bg-[#0A2E18] hover:bg-[#124224] text-white text-sm font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg">add</span>
                    Add Rug
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center py-20">
                  <div className="w-10 h-10 border-3 border-gray-200 border-t-primary rounded-full animate-spin" />
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 text-center py-16 px-4">
                  <span className="material-symbols-outlined text-5xl text-gray-300 mb-3 block">inventory_2</span>
                  <p className="text-gray-600 font-medium">
                    {products.length === 0 ? 'No products yet.' : 'No rugs match your search.'}
                  </p>
                  {products.length === 0 && (
                    <button onClick={handleOpenAdd} className="mt-3 text-primary font-bold hover:underline text-sm">
                      Add your first rug
                    </button>
                  )}
                </div>
              ) : productView === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredProducts.map((p) => {
                    const imgSrc = p.images?.[0] || p.variants?.[0]?.color?.images?.[0];
                    const sizeCount = p.variants?.[0]?.sizes?.length || 0;
                    const colorCount = p.variants?.length || 0;
                    return (
                      <div
                        key={p._id}
                        className="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md hover:border-gray-300 transition-all flex flex-col"
                      >
                        {/* Image Header */}
                        <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                          <img
                            src={imgSrc}
                            alt={p.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                            {p.category && (
                              <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[11px] font-bold text-slate-800 shadow-sm">
                                {p.category}
                              </span>
                            )}
                            {p.isBestseller && (
                              <span className="px-2.5 py-1 rounded-full bg-[#0A2E18] text-[11px] font-bold text-white shadow-sm">
                                Bestseller
                              </span>
                            )}
                            {p.isNewArrival && (
                              <span className="px-2.5 py-1 rounded-full bg-primary text-[11px] font-bold text-white shadow-sm">
                                New
                              </span>
                            )}
                            {getProductDiscount(p) > 0 && (
                              <span className="px-2.5 py-1 rounded-full bg-red-600 text-[11px] font-bold text-white shadow-sm">
                                {getProductDiscount(p)}% OFF
                              </span>
                            )}
                          </div>
                          <span className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-slate-900/85 backdrop-blur-sm text-white text-sm font-bold">
                            {formatPrice(p.basePrice)}
                          </span>
                        </div>

                        {/* Body */}
                        <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${p.slug}`}
                                className="font-bold text-slate-900 hover:text-primary transition-colors text-base leading-snug line-clamp-1"
                              >
                                {p.name}
                              </Link>
                            </div>
                            <p className="text-xs text-gray-500 mt-1 font-mono">SKU: {p.sku || '—'}</p>

                            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
                              {p.material && (
                                <span className="inline-flex items-center gap-1">
                                  <span className="material-symbols-outlined text-sm text-gray-400">texture</span>
                                  {p.material}
                                </span>
                              )}
                              {sizeCount > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <span className="material-symbols-outlined text-sm text-gray-400">straighten</span>
                                  {sizeCount} {sizeCount === 1 ? 'size' : 'sizes'}
                                </span>
                              )}
                              {colorCount > 1 && (
                                <span className="inline-flex items-center gap-1">
                                  <span className="material-symbols-outlined text-sm text-gray-400">palette</span>
                                  {colorCount} colors
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Card Action Bar */}
                          <div className="pt-3 border-t border-gray-100 flex items-center gap-2">
                            <Link
                              to={`/product/${p.slug}`}
                              className="flex-1 py-2 px-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <span className="material-symbols-outlined text-base">visibility</span>
                              View
                            </Link>
                            <button
                              onClick={() => handleEdit(p)}
                              className="flex-1 py-2 px-3 rounded-lg bg-[#0A2E18]/5 hover:bg-[#0A2E18] text-[#0A2E18] hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <span className="material-symbols-outlined text-base">edit</span>
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(p._id, p.name)}
                              className="p-2 rounded-lg border border-gray-200 hover:border-red-200 hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"
                              title="Delete"
                            >
                              <span className="material-symbols-outlined text-base block">delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
                  <table className="w-full text-left min-w-[540px]">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-gray-500">Product</th>
                        <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 hidden md:table-cell">Category</th>
                        <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 hidden lg:table-cell">Material</th>
                        <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-gray-500">Price</th>
                        <th className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredProducts.map((p) => (
                        <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap items-center gap-4">
                              <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                                <img
                                  src={p.images?.[0] || p.variants?.[0]?.color?.images?.[0]}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <Link to={`/product/${p.slug}`} className="font-bold text-slate-900 hover:text-primary transition-colors text-sm">
                                  {p.name}
                                </Link>
                                <p className="text-xs text-gray-500 mt-0.5">SKU: {p.sku}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-sm text-gray-600 hidden md:table-cell">{p.category}</td>
                          <td className="px-5 py-4 text-sm text-gray-600 hidden lg:table-cell">{p.material}</td>
                          <td className="px-5 py-4 text-sm font-semibold text-primary">{formatPrice(p.basePrice)}</td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Link to={`/product/${p.slug}`} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-primary transition-colors" title="View">
                                <span className="material-symbols-outlined text-lg">visibility</span>
                              </Link>
                              <button
                                onClick={() => handleEdit(p)}
                                className="p-2 rounded-lg hover:bg-blue-50 text-gray-500 hover:text-blue-600 transition-colors"
                                title="Edit"
                              >
                                <span className="material-symbols-outlined text-lg">edit</span>
                              </button>
                              <button
                                onClick={() => handleDelete(p._id, p.name)}
                                className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"
                                title="Delete"
                              >
                                <span className="material-symbols-outlined text-lg">delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })()}

        {/* ===== ADD PRODUCT TAB ===== */}
        {tab === 'add' && (
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Info */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
              <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">info</span>
                Basic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Product Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Royal Persian Silk Rug"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">SKU *</label>
                  <input name="sku" value={form.sku} onChange={handleChange} required placeholder="e.g. RUG-PER-007"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm bg-white">
                    <option value="">Select category</option>
                    <option value="Persian">Persian</option>
                    <option value="Modern">Modern</option>
                    <option value="Bohemian">Bohemian</option>
                    <option value="Traditional">Traditional</option>
                    <option value="Natural">Natural</option>
                    <option value="Vintage">Vintage</option>
                    <option value="Contemporary">Contemporary</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Collection</label>
                  <input name="collection" value={form.collection} onChange={handleChange} placeholder="e.g. Persian Heritage"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Tags (comma-separated)</label>
                  <input name="tags" value={form.tags} onChange={handleChange} placeholder="silk, hand-knotted, luxury"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Short Description</label>
                  <textarea name="shortDescription" value={form.shortDescription} onChange={handleChange} rows={2} placeholder="Brief product description..."
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm resize-none" />
                </div>
              </div>
            </div>

            {/* Material & Origin */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
              <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">texture</span>
                Material & Origin
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Material</label>
                  <input name="material" value={form.material} onChange={handleChange} placeholder="e.g. 100% Pure Silk"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Weave Type</label>
                  <input name="weaveType" value={form.weaveType} onChange={handleChange} placeholder="e.g. Hand-Knotted"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Origin</label>
                  <input name="origin" value={form.origin} onChange={handleChange} placeholder="e.g. Kashmir, India"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
              <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">payments</span>
                Pricing
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Base Price ($) *</label>
                  <input name="basePrice" type="number" value={form.basePrice} onChange={handleChange} required placeholder="45999"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Original Price ($)</label>
                  <input name="originalPrice" type="number" value={form.originalPrice} onChange={handleChange} placeholder="59999"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Delivery Timeline</label>
                  <input name="deliveryTimeline" value={form.deliveryTimeline} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
              </div>
              <div className="flex flex-wrap gap-6 mt-5">
                {[
                  { name: 'isFeatured', label: 'Featured' },
                  { name: 'isNewArrival', label: 'New Arrival' },
                  { name: 'isBestseller', label: 'Bestseller' },
                ].map((cb) => (
                  <label key={cb.name} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name={cb.name} checked={form[cb.name]} onChange={handleChange}
                      className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary" />
                    <span className="text-sm font-medium text-slate-700">{cb.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Images & Color */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
              <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">image</span>
                Images & Color
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Color Name</label>
                  <input name="colorName" value={form.colorName} onChange={handleChange} placeholder="e.g. Royal Ivory"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Color Hex</label>
                  <div className="flex gap-3 items-center">
                    <input name="colorHex" type="color" value={form.colorHex} onChange={handleChange}
                      className="w-12 h-12 rounded-lg border border-gray-300 cursor-pointer" />
                    <input name="colorHex" value={form.colorHex} onChange={handleChange}
                      className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n}>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">Image URL {n}</label>
                    <input name={`imageUrl${n}`} value={form[`imageUrl${n}`]} onChange={handleChange} placeholder="Image URL (or upload below)"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                  </div>
                ))}
              </div>

              {/* Image Upload via Cloudinary */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-base">cloud_upload</span>
                  Upload Images to Cloudinary
                </h3>
                <p className="text-xs text-gray-400 mb-3">Select up to 4 images. They will be uploaded to Cloudinary and URLs will auto-fill above.</p>
                <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-all ${uploading ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-primary hover:bg-primary/5'}`}>
                  <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={uploading} />
                  {uploading ? (
                    <>
                      <span className="material-symbols-outlined text-3xl text-primary animate-spin mb-1">progress_activity</span>
                      <span className="text-sm font-bold text-primary">Uploading...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-3xl text-gray-400 mb-1">add_photo_alternate</span>
                      <span className="text-sm font-bold text-gray-500">Click to select images</span>
                      <span className="text-xs text-gray-400 mt-0.5">JPG, PNG, WEBP (max 4 images)</span>
                    </>
                  )}
                </label>
                {/* Preview uploaded images */}
                {[form.imageUrl1, form.imageUrl2, form.imageUrl3, form.imageUrl4].some(Boolean) && (
                  <div className="flex gap-3 mt-4 flex-wrap">
                    {[form.imageUrl1, form.imageUrl2, form.imageUrl3, form.imageUrl4].map((url, i) =>
                      url ? (
                        <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                          <img src={url} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setForm(prev => ({ ...prev, [`imageUrl${i + 1}`]: '' }))}
                            className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
                          >×</button>
                        </div>
                      ) : null
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Sizes */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
              <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">straighten</span>
                Sizes (up to 3)
              </h2>
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Size {n} Label</label>
                      <input name={`size${n}Label`} value={form[`size${n}Label`]} onChange={handleChange} placeholder="e.g. 5×8 ft"
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Price ($)</label>
                      <input name={`size${n}Price`} type="number" value={form[`size${n}Price`]} onChange={handleChange} placeholder="45999"
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Stock</label>
                      <input name={`size${n}Stock`} type="number" value={form[`size${n}Stock`]} onChange={handleChange} placeholder="10"
                        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Details */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
              <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">description</span>
                Product Details (for accordions)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Product Details</label>
                  <textarea name="detailsProduct" value={form.detailsProduct} onChange={handleChange} rows={3} placeholder="Material: ...\nWeave: ..."
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Care Instructions</label>
                  <textarea name="detailsCare" value={form.detailsCare} onChange={handleChange} rows={3} placeholder="Professional dry cleaning..."
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Shipping & Returns</label>
                  <textarea name="detailsShipping" value={form.detailsShipping} onChange={handleChange} rows={3} placeholder="Free shipping on..."
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">About This Design</label>
                  <textarea name="detailsDesign" value={form.detailsDesign} onChange={handleChange} rows={3} placeholder="This rug draws inspiration..."
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm resize-none" />
                </div>
              </div>
            </div>

            {/* WhatsApp Inquiry Routing */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#25D366] text-lg">chat</span>
                WhatsApp Inquiry Routing
              </h3>
              <p className="text-xs text-gray-500 mb-3">Select which WhatsApp number receives inquiries for this rug.</p>
              <select
                name="whatsappNumberId"
                value={form.whatsappNumberId}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
              >
                <option value="">Default (global setting)</option>
                {waNumbers.map((wa) => (
                  <option key={wa._id} value={wa._id}>
                    {wa.label} — {wa.country} ({wa.number})
                  </option>
                ))}
              </select>
              {waNumbers.length === 0 && (
                <p className="text-xs text-amber-600 mt-2">No WhatsApp numbers added yet. Go to Settings → WhatsApp Numbers to add them.</p>
              )}
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end gap-4 pb-8">
              {editingProduct && (
                <button type="button" onClick={() => { resetForm(); }} className="px-6 py-3 rounded-lg border border-gray-300 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors">
                  Cancel Edit
                </button>
              )}
              <button type="button" onClick={resetForm} className="px-6 py-3 rounded-lg border border-gray-300 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors">
                Reset Form
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3 rounded-lg bg-primary hover:bg-primary/90 text-white text-sm font-bold transition-all shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </>
                ) : editingProduct ? (
                  <>
                    <span className="material-symbols-outlined text-lg">save</span>
                    Update Product
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-lg">add_circle</span>
                    Add Product
                  </>
                )}
              </button>
            </div>
          </form>
        )}
        {/* ===== REVIEWS TAB ===== */}
        {tab === 'reviews' && (
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">reviews</span>
              Manage Customer Reviews
            </h2>

            {/* Add Review Form */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
              <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">add_circle</span>
                Add New Testimonial
              </h3>
              <form onSubmit={handleAddReview} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Name *</label>
                    <input
                      type="text"
                      value={reviewForm.name}
                      onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                      placeholder="e.g. Priya Sharma"
                      required
                      className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Role / Title</label>
                    <input
                      type="text"
                      value={reviewForm.role}
                      onChange={(e) => setReviewForm({ ...reviewForm, role: e.target.value })}
                      placeholder="e.g. Interior Designer"
                      className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Review Text *</label>
                  <textarea
                    value={reviewForm.text}
                    onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
                    placeholder="Write the testimonial text..."
                    required
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm resize-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Rating *</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                          className="p-0.5"
                        >
                          <span
                            className="material-symbols-outlined text-2xl text-accent-gold cursor-pointer"
                            style={{ fontVariationSettings: star <= reviewForm.rating ? "'FILL' 1" : "'FILL' 0" }}
                          >star</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="ml-auto">
                    <button
                      type="submit"
                      disabled={reviewSaving}
                      className="px-6 py-2.5 rounded-lg bg-primary hover:bg-primary/90 text-white text-sm font-bold transition-all shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50"
                    >
                      {reviewSaving ? (
                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Adding...</>
                      ) : (
                        <><span className="material-symbols-outlined text-lg">add</span> Add Review</>
                      )}
                    </button>
                  </div>
                </div>
              </form>
              <p className="text-xs text-gray-400 mt-3">Reviews added here are automatically approved and will appear on the homepage testimonials section.</p>
            </div>

            {reviewsLoading ? (
              <div className="text-center py-12">
                <span className="material-symbols-outlined text-4xl text-gray-300 animate-spin block mb-2">progress_activity</span>
                <p className="text-gray-500">Loading reviews...</p>
              </div>
            ) : allReviews.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                <span className="material-symbols-outlined text-5xl text-gray-300 mb-4 block">rate_review</span>
                <p className="text-gray-500 text-lg">No reviews yet.</p>
                <p className="text-gray-400 text-sm mt-1">Reviews submitted by users will appear here for approval.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-6">
                  <div className="bg-white rounded-lg border border-gray-200 px-3 py-2.5 sm:px-4 sm:py-3 flex items-center gap-2 sm:gap-3">
                    <span className="material-symbols-outlined text-primary text-xl sm:text-2xl shrink-0">check_circle</span>
                    <div className="min-w-0">
                      <p className="text-base sm:text-lg font-bold text-slate-900">{allReviews.filter(r => r.approved).length}</p>
                      <p className="text-[11px] sm:text-xs text-gray-500 truncate">Approved</p>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg border border-gray-200 px-3 py-2.5 sm:px-4 sm:py-3 flex items-center gap-2 sm:gap-3">
                    <span className="material-symbols-outlined text-amber-500 text-xl sm:text-2xl shrink-0">pending</span>
                    <div className="min-w-0">
                      <p className="text-base sm:text-lg font-bold text-slate-900">{allReviews.filter(r => !r.approved).length}</p>
                      <p className="text-[11px] sm:text-xs text-gray-500 truncate">Pending</p>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg border border-gray-200 px-3 py-2.5 sm:px-4 sm:py-3 flex items-center gap-2 sm:gap-3">
                    <span className="material-symbols-outlined text-gray-400 text-xl sm:text-2xl shrink-0">format_list_numbered</span>
                    <div className="min-w-0">
                      <p className="text-base sm:text-lg font-bold text-slate-900">{allReviews.length}</p>
                      <p className="text-[11px] sm:text-xs text-gray-500 truncate">Total</p>
                    </div>
                  </div>
                </div>

                {/* Review cards */}
                {allReviews.map((review) => (
                  <div key={review._id} className={`bg-white rounded-xl border p-5 flex flex-col sm:flex-row gap-4 ${review.approved ? 'border-green-200' : 'border-amber-200'}`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${review.approved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {review.approved ? 'Approved' : 'Pending'}
                        </span>
                        <div className="flex text-accent-gold">
                          {[1,2,3,4,5].map(s => (
                            <span key={s} className="material-symbols-outlined text-xs" style={{ fontVariationSettings: s <= review.rating ? "'FILL' 1" : "'FILL' 0" }}>star</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-800">{review.name} {review.role && <span className="font-normal text-gray-400">— {review.role}</span>}</p>
                      <p className="text-sm text-gray-600 mt-1 leading-relaxed">"{review.text}"</p>
                      {review.createdAt && <p className="text-[10px] text-gray-400 mt-2">{new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>}
                    </div>
                    <div className="flex sm:flex-col gap-2 shrink-0">
                      {!review.approved ? (
                        <button onClick={() => handleApproveReview(review._id)} className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-bold hover:bg-green-700 transition-colors flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">check</span> Approve
                        </button>
                      ) : (
                        <button onClick={() => handleRejectReview(review._id)} className="px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 transition-colors flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">visibility_off</span> Hide
                        </button>
                      )}
                      <button onClick={() => handleDeleteReview(review._id)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 transition-colors flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">delete</span> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* ===== DISCOUNTS TAB ===== */}
        {tab === 'discounts' && (() => {
          const categories = ['All', ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];
          const dq = discountSearch.trim().toLowerCase();
          const filtered = products.filter(
            (p) => !dq || p.name?.toLowerCase().includes(dq) || p.sku?.toLowerCase().includes(dq) || p.category?.toLowerCase().includes(dq)
          );
          const discountedItems = products.filter((p) => getProductDiscount(p) > 0);
          const discountedCount = discountedItems.length;

          return (
            <div className="space-y-6">
              {/* Active Discounted Items Card */}
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-red-600 text-xl">local_offer</span>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Active Discounted Items</h2>
                      <p className="text-xs text-gray-500">All rugs currently on sale across your store.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold">
                      {discountedCount} {discountedCount === 1 ? 'item' : 'items'} on sale
                    </span>
                    {discountedCount > 0 && (
                      <button
                        type="button"
                        disabled={discountSaving}
                        onClick={() => handleApplyBulkDiscount(0, 'All')}
                        className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                </div>

                {discountedItems.length === 0 ? (
                  <div className="px-6 py-10 text-center text-gray-400">
                    <span className="material-symbols-outlined text-4xl block mb-1.5">sell</span>
                    <p className="text-sm font-medium text-gray-500">No discounts applied yet</p>
                    <p className="text-xs text-gray-400 mt-0.5">Use the Storewide or Per-Item controls below to put rugs on sale.</p>
                  </div>
                ) : (
                  <div className="p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {discountedItems.map((p) => {
                      const pct = getProductDiscount(p);
                      const imgSrc = p.images?.[0] || p.variants?.[0]?.color?.images?.[0];
                      const savings = p.originalPrice && p.originalPrice > p.basePrice ? p.originalPrice - p.basePrice : 0;
                      return (
                        <div key={p._id} className="flex items-center gap-3.5 p-3.5 rounded-xl border border-gray-200 bg-gray-50/60 hover:bg-white hover:shadow-sm transition-all">
                          <img src={imgSrc} alt={p.name} className="w-14 h-14 rounded-lg object-cover bg-gray-100 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-600 text-white">{pct}% OFF</span>
                              <span className="text-sm font-bold text-[#0A2E18]">{formatPrice(p.basePrice)}</span>
                              {p.originalPrice > p.basePrice && (
                                <span className="text-xs text-gray-400 line-through">{formatPrice(p.originalPrice)}</span>
                              )}
                            </div>
                            {savings > 0 && (
                              <p className="text-[11px] text-gray-500 mt-0.5">Saves {formatPrice(savings)} · {p.category}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={discountSaving}
                            onClick={() => handleApplyItemDiscount(p, 0)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                            title="Remove discount"
                          >
                            <span className="material-symbols-outlined text-lg block">close</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Storewide / All Items Discount */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100">
                  <h2 className="text-base font-bold text-slate-900">Storewide / Bulk Discount</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Apply or clear a percentage discount across all rugs or a single category at once.
                  </p>
                </div>

                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Apply To</label>
                    <select
                      value={bulkCategory}
                      onChange={(e) => setBulkCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white focus:border-primary outline-none text-sm"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat === 'All' ? `All Products (${products.length})` : `${cat} Category`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Discount Percentage (%)</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="90"
                        value={bulkDiscount}
                        onChange={(e) => setBulkDiscount(e.target.value)}
                        placeholder="e.g. 20"
                        className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm font-semibold"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">%</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {[5, 10, 15, 20, 25, 30].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setBulkDiscount(String(pct))}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                            Number(bulkDiscount) === pct
                              ? 'bg-[#0A2E18] text-white border-[#0A2E18]'
                              : 'bg-gray-50 text-slate-700 border-gray-200 hover:border-[#0A2E18]'
                          }`}
                        >
                          {pct}% OFF
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    disabled={discountSaving}
                    onClick={() => handleApplyBulkDiscount(0, bulkCategory)}
                    className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-red-600 hover:bg-red-50 hover:border-red-200 disabled:opacity-50 transition-colors"
                  >
                    Remove Discounts
                  </button>
                  <button
                    type="button"
                    disabled={discountSaving}
                    onClick={() => handleApplyBulkDiscount(bulkDiscount, bulkCategory)}
                    className="px-5 py-2 rounded-lg bg-[#0A2E18] hover:bg-[#124224] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">sell</span>
                    {discountSaving ? 'Applying...' : `Apply ${bulkDiscount || 0}% to ${bulkCategory === 'All' ? 'All' : bulkCategory}`}
                  </button>
                </div>
              </div>

              {/* Right: Per-Item Discounts */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Per-Item Discounts</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Set or clear a custom discount for any individual rug.</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold">
                    {discountedCount} discounted
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">search</span>
                    <input
                      type="text"
                      value={discountSearch}
                      onChange={(e) => setDiscountSearch(e.target.value)}
                      placeholder="Filter rugs by name, SKU, or category..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 focus:border-primary outline-none text-sm"
                    />
                  </div>

                  <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                    {filtered.map((p) => {
                      const activePct = getProductDiscount(p);
                      const draftPct = itemDiscounts[p._id] !== undefined ? itemDiscounts[p._id] : String(activePct);
                      const imgSrc = p.images?.[0] || p.variants?.[0]?.color?.images?.[0];
                      return (
                        <div key={p._id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3.5 bg-white hover:bg-gray-50/70 transition-colors">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <img src={imgSrc} alt={p.name} className="w-12 h-12 rounded-lg object-cover bg-gray-100 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                                {activePct > 0 && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-600 shrink-0">
                                    {activePct}% OFF
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-0.5">
                                <span className="font-semibold text-[#0A2E18]">{formatPrice(p.basePrice)}</span>
                                {p.originalPrice && p.originalPrice > p.basePrice && (
                                  <span className="text-gray-400 line-through">{formatPrice(p.originalPrice)}</span>
                                )}
                                <span className="text-gray-400">· {p.category}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 shrink-0 sm:ml-auto">
                            <div className="relative w-20">
                              <input
                                type="number"
                                min="0"
                                max="90"
                                value={draftPct}
                                onChange={(e) => setItemDiscounts((prev) => ({ ...prev, [p._id]: e.target.value }))}
                                className="w-full pl-2.5 pr-6 py-1.5 rounded-lg border border-gray-300 focus:border-primary outline-none text-xs font-semibold"
                              />
                              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-gray-400">%</span>
                            </div>
                            <button
                              type="button"
                              disabled={discountSaving}
                              onClick={() => handleApplyItemDiscount(p, draftPct)}
                              className="px-3 py-1.5 rounded-lg bg-[#0A2E18] hover:bg-[#124224] disabled:opacity-50 text-white text-xs font-bold transition-colors"
                            >
                              Apply
                            </button>
                            {activePct > 0 && (
                              <button
                                type="button"
                                disabled={discountSaving}
                                onClick={() => {
                                  setItemDiscounts((prev) => ({ ...prev, [p._id]: '0' }));
                                  handleApplyItemDiscount(p, 0);
                                }}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                title="Clear discount"
                              >
                                <span className="material-symbols-outlined text-base block">close</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              </div>
            </div>
          );
        })()}

        {/* ===== COUPONS TAB ===== */}
        {tab === 'coupons' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl text-slate-900">Promo &amp; Discount Codes</h2>
              <p className="text-xs text-gray-500 mt-1">Create percentage or fixed-amount coupon codes with usage limits and expiry dates.</p>
            </div>

            {/* Create Coupon Card (matches reference layout) */}
            <form
              onSubmit={handleCreateCoupon}
              className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3.5 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Code</label>
                  <input
                    type="text"
                    value={couponForm.code}
                    onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                    placeholder="WELCOME10"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-sm font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Type</label>
                  <select
                    value={couponForm.type}
                    onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 bg-white focus:border-primary outline-none text-sm"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    {couponForm.type === 'percent' ? 'Percent (1–90)' : 'Amount ($)'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={couponForm.type === 'percent' ? '90' : undefined}
                    value={couponForm.value}
                    onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                    placeholder="10"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Min Order ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={couponForm.minOrder}
                    onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Max Discount ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={couponForm.maxDiscount}
                    onChange={(e) => setCouponForm({ ...couponForm, maxDiscount: e.target.value })}
                    placeholder="No cap"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Max Uses</label>
                  <input
                    type="number"
                    min="1"
                    value={couponForm.maxUses}
                    onChange={(e) => setCouponForm({ ...couponForm, maxUses: e.target.value })}
                    placeholder="Unlimited"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Expires On</label>
                  <input
                    type="date"
                    value={couponForm.expiresAt}
                    onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-3.5 pt-1">
                <div className="w-full sm:w-60">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Note (optional)</label>
                  <input
                    type="text"
                    value={couponForm.note}
                    onChange={(e) => setCouponForm({ ...couponForm, note: e.target.value })}
                    placeholder="Festive offer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={couponSaving}
                  className="px-6 py-2.5 rounded-xl bg-[#0A2E18] hover:bg-[#124224] disabled:opacity-50 text-white text-sm font-bold transition-colors"
                >
                  {couponSaving ? 'Creating...' : 'Create Code'}
                </button>
              </div>
            </form>

            {/* Coupons List Table */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-x-auto">
              {couponsLoading ? (
                <div className="flex justify-center py-12">
                  <div className="w-8 h-8 border-3 border-gray-200 border-t-primary rounded-full animate-spin" />
                </div>
              ) : coupons.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <span className="material-symbols-outlined text-4xl block mb-1.5">confirmation_number</span>
                  <p className="text-sm font-medium text-gray-500">No promo codes created yet</p>
                  <p className="text-xs text-gray-400 mt-0.5">Create your first coupon code above.</p>
                </div>
              ) : (
                <table className="w-full text-left min-w-[680px]">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-200 text-xs font-semibold text-gray-500">
                      <th className="px-5 py-3.5">Code</th>
                      <th className="px-5 py-3.5">Discount</th>
                      <th className="px-5 py-3.5">Min Order</th>
                      <th className="px-5 py-3.5">Uses</th>
                      <th className="px-5 py-3.5">Expires</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {coupons.map((c) => {
                      const isExpired = c.expiresAt && new Date(c.expiresAt) < new Date();
                      const statusLabel = isExpired ? 'Expired' : c.active ? 'Active' : 'Paused';
                      const statusClass = isExpired
                        ? 'text-red-600'
                        : c.active
                        ? 'text-emerald-700 font-semibold'
                        : 'text-amber-600 font-semibold';
                      const formattedExpiry = c.expiresAt
                        ? new Date(c.expiresAt).toLocaleDateString('en-GB')
                        : '—';

                      return (
                        <tr key={c._id} className="hover:bg-gray-50/60 transition-colors">
                          <td className="px-5 py-4">
                            <span className="font-bold tracking-wide text-slate-900 block">{c.code}</span>
                            {c.note && <span className="text-xs text-gray-400">{c.note}</span>}
                          </td>
                          <td className="px-5 py-4 font-medium text-slate-800">
                            {c.type === 'percent' ? `${c.value}%` : formatPrice(c.value)}
                            {c.type === 'percent' && c.maxDiscount ? (
                              <span className="text-xs text-gray-400 block">cap {formatPrice(c.maxDiscount)}</span>
                            ) : null}
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {c.minOrder > 0 ? formatPrice(c.minOrder) : '—'}
                          </td>
                          <td className="px-5 py-4 text-slate-600 font-mono text-xs">
                            {c.usedCount || 0} / {c.maxUses ?? '∞'}
                          </td>
                          <td className="px-5 py-4 text-slate-600 text-xs font-mono">{formattedExpiry}</td>
                          <td className={`px-5 py-4 text-xs ${statusClass}`}>{statusLabel}</td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleCoupon(c)}
                                className="px-3.5 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-slate-700 transition-colors"
                              >
                                {c.active ? 'Pause' : 'Resume'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCoupon(c)}
                                className="px-3.5 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-xs font-semibold text-slate-700 transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ===== SETTINGS TAB ===== */}
        {tab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Primary Store Contact */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Store Contact</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Default WhatsApp &amp; email used across the storefront.</p>
                </div>
                {settingsSaved && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-50 text-green-700 text-xs font-semibold shrink-0">
                    <span className="material-symbols-outlined text-sm">check_circle</span>
                    Saved
                  </span>
                )}
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">Default WhatsApp Number</label>
                    {contactSettings.whatsappNumber && (
                      <a
                        href={`https://wa.me/${contactSettings.whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#0A2E18] hover:underline inline-flex items-center gap-0.5"
                      >
                        Test link
                        <span className="material-symbols-outlined text-xs">open_in_new</span>
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">chat</span>
                    <input
                      type="text"
                      value={contactSettings.whatsappNumber}
                      onChange={(e) => setContactSettings({ ...contactSettings, whatsappNumber: e.target.value })}
                      placeholder="919876543210"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm font-mono"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1.5">Country code + number, no + or spaces (e.g. 919876543210).</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">Contact Email</label>
                    {contactSettings.contactEmail && (
                      <a
                        href={`mailto:${contactSettings.contactEmail}`}
                        className="text-xs font-semibold text-[#0A2E18] hover:underline inline-flex items-center gap-0.5"
                      >
                        Test email
                        <span className="material-symbols-outlined text-xs">open_in_new</span>
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">mail</span>
                    <input
                      type="email"
                      value={contactSettings.contactEmail}
                      onChange={(e) => setContactSettings({ ...contactSettings, contactEmail: e.target.value })}
                      placeholder="info@worldweavecarpets.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    const data = await api.getSettings();
                    if (data) { setContactSettings(data); cacheSettings(data); }
                    setSettingsSaved(false);
                  }}
                  className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-slate-700 hover:bg-gray-50 transition-colors"
                >
                  Reset
                </button>
                <button
                  type="button"
                  disabled={settingsLoading}
                  onClick={async () => {
                    setSettingsLoading(true);
                    setError('');
                    const result = await api.updateSettings(contactSettings);
                    setSettingsLoading(false);
                    if (result && result.success) {
                      cacheSettings({ whatsappNumber: result.whatsappNumber, contactEmail: result.contactEmail });
                      setSettingsSaved(true);
                      setTimeout(() => setSettingsSaved(false), 4000);
                    } else {
                      setError('Failed to save contact settings. Check your login session or backend.');
                    }
                  }}
                  className="px-5 py-2 rounded-lg bg-[#0A2E18] hover:bg-[#124224] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <span className="material-symbols-outlined text-base">{settingsLoading ? 'progress_activity' : 'save'}</span>
                  {settingsLoading ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            </div>

            {/* Right: WhatsApp Routing Numbers */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">WhatsApp Routing Numbers</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Assign regional sales numbers to individual rugs in the product editor.</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-gray-100 text-slate-700 text-xs font-bold shrink-0">
                  {waNumbers.length} {waNumbers.length === 1 ? 'number' : 'numbers'}
                </span>
              </div>

              <div className="p-6 space-y-6">
                {/* Add New Number Form */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!waForm.label.trim() || !waForm.country.trim() || !waForm.number.trim()) {
                      setError('Label, country, and phone number are required.');
                      return;
                    }
                    setError('');
                    setWaSaving(true);
                    const result = await api.createWhatsAppNumber(waForm);
                    setWaSaving(false);
                    if (result && result._id) {
                      setWaForm({ label: '', country: '', number: '', isDefault: false });
                      loadWaNumbers();
                      setSuccess('WhatsApp number added!');
                      setTimeout(() => setSuccess(''), 3000);
                    } else {
                      setError('Failed to add WhatsApp number.');
                    }
                  }}
                  className="bg-gray-50 rounded-xl border border-gray-200/80 p-4 space-y-3.5"
                >
                  <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">Add Routing Number</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-500 mb-1">Label</label>
                      <input
                        type="text"
                        placeholder="e.g. Sales India"
                        value={waForm.label}
                        onChange={(e) => setWaForm({ ...waForm, label: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white focus:border-primary outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-500 mb-1">Country</label>
                      <input
                        type="text"
                        placeholder="e.g. India"
                        value={waForm.country}
                        onChange={(e) => setWaForm({ ...waForm, country: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white focus:border-primary outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-500 mb-1">WhatsApp Number</label>
                      <input
                        type="text"
                        placeholder="919876543210"
                        value={waForm.number}
                        onChange={(e) => setWaForm({ ...waForm, number: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white focus:border-primary outline-none text-sm font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={waForm.isDefault}
                        onChange={(e) => setWaForm({ ...waForm, isDefault: e.target.checked })}
                        className="rounded border-gray-300 accent-[#0A2E18]"
                      />
                      Set as default routing number
                    </label>
                    <button
                      type="submit"
                      disabled={waSaving}
                      className="px-4 py-2 rounded-lg bg-[#0A2E18] hover:bg-[#124224] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <span className="material-symbols-outlined text-base">add</span>
                      {waSaving ? 'Adding...' : 'Add Number'}
                    </button>
                  </div>
                </form>

                {/* Existing Numbers List */}
                {waNumbers.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl text-gray-400">
                    <span className="material-symbols-outlined text-4xl block mb-2">phone_disabled</span>
                    <p className="text-sm font-medium text-gray-500">No routing numbers yet</p>
                    <p className="text-xs text-gray-400 mt-0.5">Add a number above to route specific rugs to regional contacts.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                    {waNumbers.map((wa) => (
                      <div key={wa._id} className="flex flex-wrap sm:flex-nowrap items-center gap-3 px-4 py-3.5 bg-white hover:bg-gray-50/70 transition-colors">
                        <div className="w-9 h-9 rounded-lg bg-[#25D366]/10 text-[#25D366] flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-lg">chat</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-slate-900 truncate">{wa.label}</p>
                            {wa.isDefault && (
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0A2E18]/10 text-[#0A2E18] shrink-0">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5 font-mono truncate">
                            {wa.country} · {wa.number}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 ml-auto shrink-0">
                          <a
                            href={`https://wa.me/${wa.number}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg border border-gray-200 hover:border-gray-300 bg-white text-slate-700 text-xs font-semibold transition-colors inline-flex items-center gap-1"
                          >
                            Test
                            <span className="material-symbols-outlined text-xs">open_in_new</span>
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Delete "${wa.label}"?`)) return;
                              await api.deleteWhatsAppNumber(wa._id);
                              loadWaNumbers();
                              setSuccess('Number deleted.');
                              setTimeout(() => setSuccess(''), 3000);
                            }}
                            className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete number"
                          >
                            <span className="material-symbols-outlined text-lg block">delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* ===== ADD / EDIT PRODUCT MODAL ===== */}
      {editModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 overscroll-contain"
          onClick={closeEditModal}
        >
          {/* Native datalist suggestions for fast entry */}
          <datalist id="sug-collections">{FIELD_SUGGESTIONS.collections.map((v) => <option key={v} value={v} />)}</datalist>
          <datalist id="sug-materials">{FIELD_SUGGESTIONS.materials.map((v) => <option key={v} value={v} />)}</datalist>
          <datalist id="sug-weaves">{FIELD_SUGGESTIONS.weaveTypes.map((v) => <option key={v} value={v} />)}</datalist>
          <datalist id="sug-origins">{FIELD_SUGGESTIONS.origins.map((v) => <option key={v} value={v} />)}</datalist>
          <datalist id="sug-delivery">{FIELD_SUGGESTIONS.deliveryTimelines.map((v) => <option key={v} value={v} />)}</datalist>
          <datalist id="sug-colors">{FIELD_SUGGESTIONS.colorNames.map((v) => <option key={v} value={v} />)}</datalist>
          <datalist id="sug-sizes">{FIELD_SUGGESTIONS.sizeLabels.map((v) => <option key={v} value={v} />)}</datalist>

          <div
            className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#0A2E18] text-white flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3.5 min-w-0">
                {(form.imageUrl1 || editingProduct?.images?.[0]) && (
                  <img
                    src={form.imageUrl1 || editingProduct?.images?.[0]}
                    alt={form.name || 'New Rug'}
                    className="w-11 h-11 rounded-lg object-cover border border-white/20 shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-primary block">
                    {editingProduct ? 'Edit Product' : 'Add New Rug'}
                  </span>
                  <h2 className="text-lg font-bold truncate">
                    {form.name || editingProduct?.name || 'New Rug'}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                aria-label="Close modal"
              >
                <span className="material-symbols-outlined text-xl block">close</span>
              </button>
            </div>

            {/* Modal Top Alert Banner */}
            {(error || modalSuccess) && (
              <div className="px-6 py-3.5 border-b shrink-0 bg-white">
                {error && (
                  <div className="flex items-start justify-between gap-3 bg-red-50 border border-red-300 text-red-900 rounded-lg px-4 py-3 text-sm font-semibold">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-xl text-red-600 shrink-0">error</span>
                      <span className="break-words leading-snug">{error}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setError('')}
                      className="text-red-500 hover:text-red-800 shrink-0"
                      aria-label="Dismiss error"
                    >
                      <span className="material-symbols-outlined text-lg block">close</span>
                    </button>
                  </div>
                )}
                {modalSuccess && (
                  <div className="flex items-center gap-2.5 bg-green-50 border border-green-300 text-green-900 rounded-lg px-4 py-3 text-sm font-semibold">
                    <span className="material-symbols-outlined text-xl text-green-600 shrink-0">check_circle</span>
                    <span>{modalSuccess}</span>
                  </div>
                )}
              </div>
            )}

            {/* Modal Body: Section Nav + Scrollable Fields */}
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
                {/* Section Navigation */}
                <aside className="md:w-56 shrink-0 bg-gray-50 border-b md:border-b-0 md:border-r border-gray-200 p-2.5 md:p-4 flex md:flex-col gap-1 overflow-x-auto">
                  {[
                    { id: 'basic', label: 'Basics & Pricing', icon: 'info' },
                    { id: 'material', label: 'Material & Routing', icon: 'texture' },
                    { id: 'media', label: 'Images & Color', icon: 'image' },
                    { id: 'sizes', label: 'Sizes & Details', icon: 'straighten' },
                  ].map((sec) => {
                    const active = editSection === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => setEditSection(sec.id)}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors text-left ${
                          active
                            ? 'bg-[#0A2E18] text-white shadow-sm'
                            : 'text-slate-600 hover:bg-gray-200/70 hover:text-slate-900'
                        }`}
                      >
                        <span className="material-symbols-outlined text-lg">{sec.icon}</span>
                        {sec.label}
                      </button>
                    );
                  })}
                </aside>

                {/* Active Section Content */}
                <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5">
                  {editSection === 'basic' && (
                    <>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">Basic Information</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Title, SKU, category, pricing, and store badges.</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-700 mb-1">Product Name *</label>
                          <input name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Maharaja Persian Silk Rug"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">SKU *</label>
                          <input name="sku" value={form.sku} onChange={handleChange} required placeholder="e.g. RUG-PER-001"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                          <select name="category" value={form.category} onChange={handleChange} required
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm bg-white">
                            <option value="">Select category</option>
                            <option value="Persian">Persian</option>
                            <option value="Modern">Modern</option>
                            <option value="Bohemian">Bohemian</option>
                            <option value="Traditional">Traditional</option>
                            <option value="Natural">Natural</option>
                            <option value="Vintage">Vintage</option>
                            <option value="Contemporary">Contemporary</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Collection</label>
                          <input name="collection" list="sug-collections" value={form.collection} onChange={handleChange} placeholder="Type or pick a collection"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Tags (comma-separated)</label>
                          <input name="tags" value={form.tags} onChange={handleChange} placeholder="silk, hand-knotted, luxury"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {FIELD_SUGGESTIONS.tags.map((tag) => {
                              const current = form.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
                              const active = current.includes(tag);
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => {
                                    const list = form.tags.split(',').map((t) => t.trim()).filter(Boolean);
                                    const next = active ? list.filter((t) => t.toLowerCase() !== tag) : [...list, tag];
                                    setForm((prev) => ({ ...prev, tags: next.join(', ') }));
                                  }}
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors ${
                                    active
                                      ? 'bg-[#0A2E18] text-white border-[#0A2E18]'
                                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-400'
                                  }`}
                                >
                                  {active ? '✓ ' : '+ '}{tag}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-700 mb-1">Short Description</label>
                          <textarea name="shortDescription" value={form.shortDescription} onChange={handleChange} rows={3} placeholder="Brief 1–2 sentence summary shown on product page"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm leading-relaxed resize-y" />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-100">
                        <h4 className="text-sm font-bold text-slate-800 mb-3">Pricing & Badges</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Base Price ($) *</label>
                            <input name="basePrice" type="number" value={form.basePrice} onChange={handleChange} required placeholder="550"
                              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Original Price ($)</label>
                            <input name="originalPrice" type="number" value={form.originalPrice} onChange={handleChange} placeholder="720"
                              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Discount (%)</label>
                            <input
                              name="discountPercent"
                              type="number"
                              min="0"
                              max="90"
                              value={form.discountPercent}
                              onChange={(e) => {
                                const pct = Math.max(0, Math.min(90, Number(e.target.value) || 0));
                                setForm((prev) => {
                                  const msrp = Number(prev.originalPrice) || Number(prev.basePrice) || 0;
                                  if (!msrp) return { ...prev, discountPercent: e.target.value };
                                  const discounted = pct > 0 ? Math.max(1, Math.round(msrp * (1 - pct / 100))) : msrp;
                                  return {
                                    ...prev,
                                    discountPercent: e.target.value,
                                    originalPrice: String(msrp),
                                    basePrice: String(discounted),
                                  };
                                });
                              }}
                              placeholder="0"
                              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Timeline</label>
                            <input name="deliveryTimeline" list="sug-delivery" value={form.deliveryTimeline} onChange={handleChange} placeholder="5-7 business days"
                              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-5 mt-4">
                          {[
                            { name: 'isFeatured', label: 'Featured' },
                            { name: 'isNewArrival', label: 'New Arrival' },
                            { name: 'isBestseller', label: 'Bestseller' },
                          ].map((cb) => (
                            <label key={cb.name} className="flex items-center gap-2 cursor-pointer">
                              <input type="checkbox" name={cb.name} checked={form[cb.name]} onChange={handleChange}
                                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary" />
                              <span className="text-sm font-medium text-slate-700">{cb.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {editSection === 'material' && (
                    <>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">Material, Origin & Routing</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Craft specifications and WhatsApp inquiry assignment. Click any field for suggestions.</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Material</label>
                          <input name="material" list="sug-materials" value={form.material} onChange={handleChange} placeholder="e.g. 100% Pure Silk"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Weave Type</label>
                          <input name="weaveType" list="sug-weaves" value={form.weaveType} onChange={handleChange} placeholder="e.g. Hand-Knotted"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Origin</label>
                          <input name="origin" list="sug-origins" value={form.origin} onChange={handleChange} placeholder="e.g. Kashmir, India"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-100">
                        <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Inquiry Number</label>
                        <p className="text-xs text-gray-500 mb-2">Choose which WhatsApp number receives inquiries for this rug.</p>
                        <select
                          name="whatsappNumberId"
                          value={form.whatsappNumberId}
                          onChange={handleChange}
                          className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm bg-white"
                        >
                          <option value="">Default (global setting)</option>
                          {waNumbers.map((wa) => (
                            <option key={wa._id} value={wa._id}>
                              {wa.label} — {wa.country} ({wa.number})
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {editSection === 'media' && (
                    <>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">Images & Colorway</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Manage product gallery URLs, upload to Cloudinary, and set swatch color.</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Color Name</label>
                          <input name="colorName" list="sug-colors" value={form.colorName} onChange={handleChange} placeholder="e.g. Royal Ivory"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Color Hex</label>
                          <div className="flex gap-2.5 items-center">
                            <input name="colorHex" type="color" value={form.colorHex} onChange={handleChange}
                              className="w-11 h-10 rounded-lg border border-gray-300 cursor-pointer shrink-0" />
                            <input name="colorHex" value={form.colorHex} onChange={handleChange}
                              className="flex-1 px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm font-mono" />
                          </div>
                        </div>
                      </div>

                      {/* Image previews */}
                      {[form.imageUrl1, form.imageUrl2, form.imageUrl3, form.imageUrl4].some(Boolean) && (
                        <div className="flex gap-3 flex-wrap pt-1">
                          {[form.imageUrl1, form.imageUrl2, form.imageUrl3, form.imageUrl4].map((url, i) =>
                            url ? (
                              <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                                <img src={url} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => setForm((prev) => ({ ...prev, [`imageUrl${i + 1}`]: '' }))}
                                  className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
                                >
                                  ×
                                </button>
                              </div>
                            ) : null
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {[1, 2, 3, 4].map((n) => (
                          <div key={n}>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Image URL {n}</label>
                            <input name={`imageUrl${n}`} value={form[`imageUrl${n}`]} onChange={handleChange} placeholder="https://..."
                              className="w-full px-3.5 py-2 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-xs" />
                          </div>
                        ))}
                      </div>

                      <label className={`flex items-center justify-center gap-2.5 w-full py-4 border-2 border-dashed rounded-xl cursor-pointer transition-all ${uploading ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-primary hover:bg-primary/5'}`}>
                        <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={uploading} />
                        <span className={`material-symbols-outlined text-xl ${uploading ? 'text-primary animate-spin' : 'text-gray-400'}`}>
                          {uploading ? 'progress_activity' : 'cloud_upload'}
                        </span>
                        <span className="text-xs font-bold text-slate-600">
                          {uploading ? 'Uploading to Cloudinary...' : 'Upload new images to Cloudinary (max 4)'}
                        </span>
                      </label>
                    </>
                  )}

                  {editSection === 'sizes' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">Sizes & Product Accordions</h3>
                          <p className="text-xs text-gray-500 mt-0.5">Add as many size variants as needed and edit detail tab copy.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditSizes((prev) => [...prev, { label: '', price: form.basePrice || '', stock: '5' }])}
                          className="px-3 py-1.5 rounded-lg bg-[#0A2E18] hover:bg-[#124224] text-white text-xs font-bold flex items-center gap-1 transition-colors"
                        >
                          <span className="material-symbols-outlined text-base">add</span>
                          Add Size
                        </button>
                      </div>

                      {/* Quick size preset chips */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-gray-400 mr-1">Quick add:</span>
                        {['4×6 ft', '5×8 ft', '6×9 ft', '8×10 ft', '9×12 ft', '2.5×10 ft Runner'].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              if (editSizes.some((s) => s.label === preset)) return;
                              setEditSizes((prev) => {
                                const emptyIdx = prev.findIndex((s) => !s.label.trim());
                                if (emptyIdx !== -1) {
                                  return prev.map((s, idx) => idx === emptyIdx ? { ...s, label: preset, price: s.price || form.basePrice || '', stock: s.stock || '5' } : s);
                                }
                                return [...prev, { label: preset, price: form.basePrice || '', stock: '5' }];
                              });
                            }}
                            className="px-2.5 py-1 rounded-full border border-gray-200 bg-gray-50 hover:border-[#0A2E18] hover:text-[#0A2E18] text-[11px] font-semibold text-gray-600 transition-colors"
                          >
                            + {preset}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2.5">
                        {editSizes.map((sz, idx) => (
                          <div key={idx} className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-end p-3 bg-gray-50 rounded-lg border border-gray-100">
                            <div className="col-span-2 sm:col-span-5">
                              <label className="block text-[11px] font-bold text-slate-500 mb-1">Size {idx + 1} Label</label>
                              <input
                                list="sug-sizes"
                                value={sz.label}
                                onChange={(e) => setEditSizes((prev) => prev.map((row, i) => i === idx ? { ...row, label: e.target.value } : row))}
                                placeholder="e.g. 5×8 ft"
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white focus:border-primary outline-none text-sm"
                              />
                            </div>
                            <div className="col-span-1 sm:col-span-3">
                              <label className="block text-[11px] font-bold text-slate-500 mb-1">Price ($)</label>
                              <input
                                type="number"
                                value={sz.price}
                                onChange={(e) => setEditSizes((prev) => prev.map((row, i) => i === idx ? { ...row, price: e.target.value } : row))}
                                placeholder="800"
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white focus:border-primary outline-none text-sm"
                              />
                            </div>
                            <div className="col-span-1 sm:col-span-3">
                              <label className="block text-[11px] font-bold text-slate-500 mb-1">Stock</label>
                              <input
                                type="number"
                                value={sz.stock}
                                onChange={(e) => setEditSizes((prev) => prev.map((row, i) => i === idx ? { ...row, stock: e.target.value } : row))}
                                placeholder="10"
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white focus:border-primary outline-none text-sm"
                              />
                            </div>
                            <div className="col-span-2 sm:col-span-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() => setEditSizes((prev) => prev.length > 1 ? prev.filter((_, i) => i !== idx) : [{ label: '', price: '', stock: '' }])}
                                className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                title="Remove size"
                              >
                                <span className="material-symbols-outlined text-lg block">delete</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-4 border-t border-gray-100 space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">Product Details</label>
                          <textarea name="detailsProduct" value={form.detailsProduct} onChange={handleChange} rows={5}
                            placeholder="Pile height, knot density, backing, craftsmanship notes..."
                            className="w-full min-h-[120px] px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm leading-relaxed resize-y" />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-xs font-bold text-slate-700">Care Instructions</label>
                            <button
                              type="button"
                              onClick={() => setForm((prev) => ({ ...prev, detailsCare: FIELD_SUGGESTIONS.careTemplate }))}
                              className="text-xs font-semibold text-primary hover:underline"
                            >
                              Use standard care
                            </button>
                          </div>
                          <textarea name="detailsCare" value={form.detailsCare} onChange={handleChange} rows={5}
                            placeholder="Vacuuming, spot-cleaning, professional wash guidance..."
                            className="w-full min-h-[120px] px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm leading-relaxed resize-y" />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-xs font-bold text-slate-700">Shipping & Returns</label>
                            <button
                              type="button"
                              onClick={() => setForm((prev) => ({ ...prev, detailsShipping: FIELD_SUGGESTIONS.shippingTemplate }))}
                              className="text-xs font-semibold text-primary hover:underline"
                            >
                              Use standard policy
                            </button>
                          </div>
                          <textarea name="detailsShipping" value={form.detailsShipping} onChange={handleChange} rows={5}
                            placeholder="Delivery time, insured shipping, return window..."
                            className="w-full min-h-[120px] px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm leading-relaxed resize-y" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">About This Design</label>
                          <textarea name="detailsDesign" value={form.detailsDesign} onChange={handleChange} rows={5}
                            placeholder="Heritage story, motif inspiration, artisan region..."
                            className="w-full min-h-[120px] px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm leading-relaxed resize-y" />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-slate-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !!modalSuccess}
                  className="px-5 py-2.5 rounded-lg bg-[#0A2E18] hover:bg-[#124224] disabled:opacity-50 text-white text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">
                    {saving ? 'progress_activity' : modalSuccess ? 'check_circle' : editingProduct ? 'save' : 'add_circle'}
                  </span>
                  {saving ? 'Saving...' : modalSuccess ? 'Saved' : editingProduct ? 'Save Changes' : 'Add Rug'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
