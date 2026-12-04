/**
 * Legacy Creations — Interactive Storefront, Live Cloud Sync & Custom Order Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  const catalogGrid = document.getElementById("catalogGrid");
  const shopLinksGrid = document.getElementById("shopLinksGrid");
  const heroQuickLinks = document.getElementById("heroQuickLinks");
  const marketsList = document.getElementById("marketsList");
  const footerShopLinks = document.getElementById("footerShopLinks");
  const filterButtons = document.querySelectorAll(".filter-pill");
  const collectionCards = document.querySelectorAll("[data-jump-filter]");

  // Modal elements
  const productModal = document.getElementById("productModal");
  const modalClose = document.getElementById("modalClose");
  const modalImage = document.getElementById("modalImage");
  const modalImgPrev = document.getElementById("modalImgPrev");
  const modalImgNext = document.getElementById("modalImgNext");
  const modalImgCounter = document.getElementById("modalImgCounter");
  const modalGalleryThumbs = document.getElementById("modalGalleryThumbs");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalDetails = document.getElementById("modalDetails");
  const modalMaterials = document.getElementById("modalMaterials");
  const modalAvailability = document.getElementById("modalAvailability");
  const modalVariantGroup = document.getElementById("modalVariantGroup");
  const modalVariant = document.getElementById("modalVariant");
  const modalPersonalizationGroup = document.getElementById("modalPersonalizationGroup");
  const modalPersonalizationLabel = document.getElementById("modalPersonalizationLabel");
  const modalPersonalizationMode = document.getElementById("modalPersonalizationMode");
  const modalPersonalizationFields = document.getElementById("modalPersonalizationFields");
  const modalPersonalizationText = document.getElementById("modalPersonalizationText");
  const modalPersonalizationFont = document.getElementById("modalPersonalizationFont");
  const modalAddCartBtn = document.getElementById("modalAddCartBtn");
  const modalBuyBtn = document.getElementById("modalBuyBtn");
  const modalInquireBtn = document.getElementById("modalInquireBtn");
  const modalShopBtn = document.getElementById("modalShopBtn");

  // Checkout modal elements
  const checkoutModal = document.getElementById("checkoutModal");
  const chkClose = document.getElementById("chkClose");
  const chkSinglePreview = document.getElementById("chkSinglePreview");
  const chkCartList = document.getElementById("chkCartList");
  const chkImage = document.getElementById("chkImage");
  const chkCategory = document.getElementById("chkCategory");
  const chkTitle = document.getElementById("chkTitle");
  const chkUnitPrice = document.getElementById("chkUnitPrice");
  const chkSubtotal = document.getElementById("chkSubtotal");
  const chkShipping = document.getElementById("chkShipping");
  const chkTaxRow = document.getElementById("chkTaxRow");
  const chkTax = document.getElementById("chkTax");
  const chkTotal = document.getElementById("chkTotal");
  const chkVenmoLink = document.getElementById("chkVenmoLink");
  const checkoutForm = document.getElementById("checkoutForm");
  const chkQty = document.getElementById("chkQty");
  const chkQtyGroup = chkQty ? chkQty.closest(".form-group") : null;
  const chkFulfillment = document.getElementById("chkFulfillment");
  const chkAddressGroup = document.getElementById("chkAddressGroup");
  const chkAddress = document.getElementById("chkAddress");
  const chkName = document.getElementById("chkName");
  const chkEmail = document.getElementById("chkEmail");
  const chkPhone = document.getElementById("chkPhone");
  const chkNotes = document.getElementById("chkNotes");
  const chkWebsite = document.getElementById("chkWebsite");
  const chkError = document.getElementById("chkError");
  const chkSubmitBtn = document.getElementById("chkSubmitBtn");
  const chkVariantGroup = document.getElementById("chkVariantGroup");
  const chkVariant = document.getElementById("chkVariant");
  const chkPersonalizationGroup = document.getElementById("chkPersonalizationGroup");
  const chkPersonalizationLabel = document.getElementById("chkPersonalizationLabel");
  const chkPersonalizationMode = document.getElementById("chkPersonalizationMode");
  const chkPersonalizationFields = document.getElementById("chkPersonalizationFields");
  const chkPersonalizationText = document.getElementById("chkPersonalizationText");
  const chkPersonalizationFont = document.getElementById("chkPersonalizationFont");

  // Cart drawer elements
  const cartOpenBtn = document.getElementById("cartOpenBtn");
  const cartCountBadge = document.getElementById("cartCountBadge");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartCloseBtn = document.getElementById("cartCloseBtn");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartShipHint = document.getElementById("cartShipHint");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const cartCheckoutBtn = document.getElementById("cartCheckoutBtn");
  const cartClearBtn = document.getElementById("cartClearBtn");

  // Form elements
  const inquiryForm = document.getElementById("inquiryForm");
  const inqSubmitBtn = document.getElementById("inqSubmitBtn");
  const inquirySuccess = document.getElementById("inquirySuccess");
  const inquirySuccessTitle = document.getElementById("inquirySuccessTitle");
  const inquiryLiveNote = document.getElementById("inquiryLiveNote");
  const inquirySummaryText = document.getElementById("inquirySummaryText");
  const mailtoDraftBtn = document.getElementById("mailtoDraftBtn");
  const copyInquiryBtn = document.getElementById("copyInquiryBtn");
  const resetInquiryBtn = document.getElementById("resetInquiryBtn");

  // Mobile nav elements
  const mobileNav = document.getElementById("mobileNav");
  const mobileMenuOpen = document.getElementById("mobileMenuOpen");
  const mobileMenuClose = document.getElementById("mobileMenuClose");
  const siteHeader = document.getElementById("siteHeader");

  const API_BASE = (SITE_CONFIG.apiBase || "https://timeless.legacycomputingservices.com").replace(/\/+$/, "");

  let liveConfig = { ...SITE_CONFIG };
  let liveProducts = Array.isArray(PRODUCTS) ? PRODUCTS.slice() : [];
  let liveMarkets = Array.isArray(MARKETS) ? MARKETS.slice() : [];
  let livePromoBanner = { enabled: false };
  let liveFaqs = [];
  let liveTestimonials = [];
  let liveCustomBlocks = [];
  let activeFilter = "all";
  let activeProduct = null;
  let activeModalImages = [];
  let activeModalImgIdx = 0;
  let activeCheckoutProduct = null;
  let checkoutMode = "single";

  const CART_STORAGE_KEY = "lc_cart_v1";
  const DEFAULT_FONT_OPTIONS = [
    "Script / Calligraphy",
    "Classic Serif",
    "Modern Clean Sans",
    "Hand-Lettered / Playful",
    "Block / Monogram",
    "Maker's Choice"
  ];
  const cardPersonalizationDrafts = new Map();
  const cardImageIndices = new Map();
  let cart = [];

  function getProductImages(product) {
    if (!product || typeof product !== "object") return ["assets/images/crafts-feature.jpg"];
    const urls = [];
    const pushIfNew = (raw) => {
      const cleaned = safeUrl(raw, "");
      if (cleaned && !urls.includes(cleaned)) urls.push(cleaned);
    };
    if (product.image) pushIfNew(product.image);
    if (Array.isArray(product.images)) {
      product.images.forEach((u) => pushIfNew(u));
    }
    if (!urls.length) urls.push("assets/images/crafts-feature.jpg");
    return urls.slice(0, 8);
  }

  function isProductPersonalizable(product) {
    return Boolean(product && product.personalizationEnabled);
  }

  function getProductFontOptions(product) {
    const custom = Array.isArray(product && product.fontOptions)
      ? product.fontOptions.map((f) => String(f || "").trim()).filter(Boolean)
      : [];
    return custom.length ? custom : DEFAULT_FONT_OPTIONS;
  }

  function getPersonalizationDraft(productId) {
    return cardPersonalizationDrafts.get(productId) || { mode: "no", text: "", font: "" };
  }

  function setPersonalizationDraft(productId, patch) {
    const prev = getPersonalizationDraft(productId);
    cardPersonalizationDrafts.set(productId, { ...prev, ...patch });
  }

  function populateFontSelect(selectEl, product, preferredFont = "") {
    if (!selectEl) return;
    const fonts = getProductFontOptions(product);
    selectEl.innerHTML = "";
    fonts.forEach((fontName) => {
      const opt = document.createElement("option");
      opt.value = fontName;
      opt.textContent = fontName;
      selectEl.appendChild(opt);
    });
    if (preferredFont && fonts.includes(preferredFont)) {
      selectEl.value = preferredFont;
    } else if (fonts.length) {
      selectEl.value = fonts[0];
    }
  }

  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((c) => ({
          productId: String(c && c.productId ? c.productId : "").trim(),
          variantName: String(c && c.variantName ? c.variantName : "").trim(),
          personalizationText: String(c && c.personalizationText ? c.personalizationText : "").trim().slice(0, 120),
          personalizationFont: String(c && c.personalizationFont ? c.personalizationFont : "").trim().slice(0, 60),
          qty: Math.max(1, Math.min(20, Math.trunc(Number(c && c.qty != null ? c.qty : 1))))
        }))
        .filter((c) => Boolean(c.productId));
    } catch {
      return [];
    }
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }

  function parseFixedPrice(raw) {
    const s = String(raw || "").trim();
    const m = s.match(/^\$?\s*(\d+(?:\.\d{1,2})?)$/);
    if (!m) return null;
    const n = Math.round(Number(m[1]) * 100) / 100;
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function getPaymentsConfig() {
    const base = SITE_CONFIG.payments || {};
    const live = (liveConfig && liveConfig.payments) || {};
    return {
      onlineCheckoutEnabled: live.onlineCheckoutEnabled !== undefined ? Boolean(live.onlineCheckoutEnabled) : (base.onlineCheckoutEnabled !== false),
      venmoHandle: live.venmoHandle || base.venmoHandle || "@LegacyBrands",
      venmoUrl: safeUrl(live.venmoUrl || base.venmoUrl || "https://venmo.com/u/LegacyBrands", "https://venmo.com/u/LegacyBrands"),
      localPickupEnabled: live.localPickupEnabled !== undefined ? Boolean(live.localPickupEnabled) : (base.localPickupEnabled !== false),
      localPickupLabel: live.localPickupLabel || base.localPickupLabel || "Local Pickup (Bel Air, MD) — Free",
      shippingEnabled: live.shippingEnabled !== undefined ? Boolean(live.shippingEnabled) : (base.shippingEnabled !== false),
      flatShippingRate: Number.isFinite(Number(live.flatShippingRate)) ? Number(live.flatShippingRate) : Number(base.flatShippingRate || 8),
      smallShippingRate: Number.isFinite(Number(live.smallShippingRate)) ? Number(live.smallShippingRate) : Number(base.smallShippingRate || 6),
      standardShippingRate: Number.isFinite(Number(live.standardShippingRate)) ? Number(live.standardShippingRate) : Number(base.standardShippingRate || 10),
      oversizedShippingRate: Number.isFinite(Number(live.oversizedShippingRate)) ? Number(live.oversizedShippingRate) : Number(base.oversizedShippingRate || 18),
      freeShippingOver: Number.isFinite(Number(live.freeShippingOver)) ? Number(live.freeShippingOver) : Number(base.freeShippingOver || 75),
      taxEnabled: live.taxEnabled !== undefined ? Boolean(live.taxEnabled) : Boolean(base.taxEnabled),
      taxRatePercent: Number.isFinite(Number(live.taxRatePercent)) ? Number(live.taxRatePercent) : Number(base.taxRatePercent || 6)
    };
  }

  function resolveProductShipping(product, pay, subtotal) {
    const tier = String((product && product.shippingTier) || "default").trim().toLowerCase();
    if (tier === "pickup_only") {
      return { allowed: false, baseRate: 0, fee: 0, excludeFree: true, label: "Local Pickup Only" };
    }
    let baseRate = pay.flatShippingRate;
    let label = "Flat-Rate Shipping";
    if (tier === "small") {
      baseRate = pay.smallShippingRate;
      label = "Small / Apparel Shipping";
    } else if (tier === "standard") {
      baseRate = pay.standardShippingRate;
      label = "Standard Craft Shipping";
    } else if (tier === "oversized") {
      baseRate = pay.oversizedShippingRate;
      label = "Oversized / Fragile Shipping";
    } else if (tier === "custom" && product && product.shippingRate != null && Number.isFinite(Number(product.shippingRate))) {
      baseRate = Math.max(0, Number(product.shippingRate));
      label = "Custom Item Shipping";
    }
    baseRate = Math.round(Number(baseRate || 0) * 100) / 100;
    const excludeFree = Boolean(product && product.excludeFreeShipping);
    const freeOver = pay.freeShippingOver > 0 ? pay.freeShippingOver : 0;
    const freeApplied = !excludeFree && freeOver > 0 && subtotal >= freeOver;
    return {
      allowed: true,
      baseRate,
      fee: freeApplied ? 0 : baseRate,
      excludeFree,
      freeApplied,
      label
    };
  }

  function fmtUsd(n) {
    return `$${Number(n || 0).toFixed(2)}`;
  }

  function escHtml(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(raw, fallback = "#") {
    const s = String(raw || "").trim();
    if (!s) return fallback;
    if (/^https?:\/\//i.test(s)) return s;
    if (s.startsWith("/")) return API_BASE + s;
    if (/^assets\/[a-zA-Z0-9_./-]+$/.test(s) && !s.includes("..")) return s;
    return fallback;
  }

  function safeCtaHref(raw, fallback = "#custom-orders") {
    const s = String(raw || "").trim();
    if (!s) return fallback;
    if (/^#[a-zA-Z][a-zA-Z0-9_-]{0,60}$/.test(s)) return s;
    if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(s)) return s;
    return safeUrl(s, fallback);
  }

  const THEME_PRESETS = {
    "warm-editorial": null,
    "spring-blossom": {
      bgCream: "#FDF4F5",
      bgIvory: "#FFF9FA",
      accent: "#B55B6E",
      accentDark: "#8F3E50",
      gold: "#C49A6C",
      ink: "#332229",
      announcementBg: "#4A2B36",
      announcementText: "#FFF4F6"
    },
    "autumn-harvest": {
      bgCream: "#F7EADC",
      bgIvory: "#FCF6EE",
      accent: "#9E4722",
      accentDark: "#783315",
      gold: "#C2843C",
      ink: "#2E1F16",
      announcementBg: "#3D2315",
      announcementText: "#FAE8D4"
    },
    "winter-holiday": {
      bgCream: "#F5EFE9",
      bgIvory: "#FCF9F6",
      accent: "#8B2635",
      accentDark: "#691925",
      gold: "#B08D57",
      ink: "#1E2D24",
      announcementBg: "#1D3327",
      announcementText: "#F8F2E8"
    },
    "coastal-sage": {
      bgCream: "#EFF4F1",
      bgIvory: "#F8FBF9",
      accent: "#4F7766",
      accentDark: "#39594B",
      gold: "#A88C5D",
      ink: "#1F2F28",
      announcementBg: "#253830",
      announcementText: "#F0F6F2"
    }
  };

  function isSafeHex(v) {
    return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(String(v || "").trim());
  }

  function applyTheme(themeObj) {
    const rootStyle = document.documentElement.style;
    const t = themeObj && typeof themeObj === "object" ? themeObj : {};
    const presetKey = String(t.preset || "warm-editorial").trim().toLowerCase();
    const preset = THEME_PRESETS[presetKey] || null;
    const map = [
      ["--bg-cream", "bgCream"],
      ["--bg-ivory", "bgIvory"],
      ["--terracotta", "accent"],
      ["--terracotta-deep", "accentDark"],
      ["--gold", "gold"],
      ["--ink", "ink"],
      ["--announcement-bg", "announcementBg"],
      ["--announcement-text", "announcementText"]
    ];
    map.forEach(([cssVar, prop]) => {
      const customVal = isSafeHex(t[prop]) ? String(t[prop]).trim() : "";
      const presetVal = preset && isSafeHex(preset[prop]) ? preset[prop] : "";
      const finalVal = customVal || presetVal;
      if (finalVal) {
        rootStyle.setProperty(cssVar, finalVal);
      } else {
        rootStyle.removeProperty(cssVar);
      }
    });
  }

  /* ------------------------------------------------------------------
     1. Populate Site Config Copy & Contact Links
     ------------------------------------------------------------------ */
  function getShopIconSvg(type) {
    const icons = {
      bag: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
      instagram: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`,
      facebook: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
      pin: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 0-3.55 19.35c-.06-.82-.11-2.08.02-2.98l.89-3.77s-.22-.45-.22-1.12c0-1.05.61-1.83 1.37-1.83.64 0 .95.48.95 1.06 0 .65-.41 1.62-.63 2.52-.18.75.38 1.37 1.12 1.37 1.34 0 2.38-1.42 2.38-3.46 0-1.81-1.3-3.08-3.16-3.08-2.15 0-3.41 1.61-3.41 3.28 0 .65.25 1.35.56 1.73.06.07.07.14.05.22l-.21.85c-.03.14-.11.17-.25.1-.94-.44-1.53-1.81-1.53-2.91 0-2.37 1.72-4.55 4.97-4.55 2.61 0 4.64 1.86 4.64 4.35 0 2.59-1.64 4.68-3.91 4.68-.76 0-1.48-.4-1.73-.87l-.47 1.8c-.17.66-.63 1.48-.94 1.98A10 10 0 1 0 12 2Z"/></svg>`,
      tiktok: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>`,
      globe: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
      mail: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`
    };
    return icons[type] || icons.bag;
  }

  function renderHeaderAndStory() {
    const announcementText = document.getElementById("announcementText");
    const directEmailLink = document.getElementById("directEmailLink");
    const footerTagline = document.getElementById("footerTagline");
    const footerLocation = document.getElementById("footerLocation");
    const footerBrandName = document.getElementById("footerBrandName");
    const brandWordmarkName = document.getElementById("brandWordmarkName");
    const currentYear = document.getElementById("currentYear");
    const heroHeading = document.getElementById("heroHeading");
    const heroLead = document.getElementById("heroLead");
    const heroFloatingTitle = document.getElementById("heroFloatingTitle");
    const heroFloatingText = document.getElementById("heroFloatingText");
    const heroImage = document.getElementById("heroImage");
    const storyHeading = document.getElementById("storyHeading");
    const storyP1 = document.getElementById("storyParagraph1");
    const storyP2 = document.getElementById("storyParagraph2");
    const storyImage = document.getElementById("storyImage");
    const copy = liveConfig.copy && typeof liveConfig.copy === "object" ? liveConfig.copy : {};

    if (announcementText && liveConfig.announcement) announcementText.textContent = liveConfig.announcement;
    if (brandWordmarkName && liveConfig.brandName) {
      const parts = String(liveConfig.brandName).trim().split(/\s+/);
      if (parts.length > 1) {
        brandWordmarkName.innerHTML = `<span>${escHtml(parts[0])}</span> ${escHtml(parts.slice(1).join(" "))}`;
      } else {
        brandWordmarkName.textContent = liveConfig.brandName;
      }
    }
    if (footerBrandName && liveConfig.brandName) footerBrandName.textContent = liveConfig.brandName;
    if (directEmailLink && liveConfig.contactEmail) {
      directEmailLink.textContent = liveConfig.contactEmail;
      directEmailLink.href = `mailto:${liveConfig.contactEmail}`;
    }
    if (footerTagline && liveConfig.tagline) footerTagline.textContent = liveConfig.tagline;
    if (footerLocation && liveConfig.location) footerLocation.textContent = liveConfig.location;
    if (currentYear) currentYear.textContent = new Date().getFullYear();

    if (heroHeading && liveConfig.heroTitle) {
      heroHeading.innerHTML = `${escHtml(liveConfig.heroTitle)} <em>${escHtml(liveConfig.heroEmphasis || "Boutique Apparel")}</em> ${escHtml(liveConfig.heroTitleSuffix || "Made to Be Treasured")}`;
    }
    if (heroLead && liveConfig.heroLead) heroLead.textContent = liveConfig.heroLead;
    if (heroFloatingTitle && liveConfig.heroFloatingTitle) heroFloatingTitle.textContent = liveConfig.heroFloatingTitle;
    if (heroFloatingText && liveConfig.heroFloatingText) heroFloatingText.textContent = liveConfig.heroFloatingText;
    if (heroImage && liveConfig.heroImage) {
      heroImage.src = safeUrl(liveConfig.heroImage, "assets/images/hero-atelier.jpg");
    }
    if (storyHeading && liveConfig.storyHeading) storyHeading.textContent = liveConfig.storyHeading;
    if (storyP1 && liveConfig.storyParagraph1) storyP1.textContent = liveConfig.storyParagraph1;
    if (storyP2 && liveConfig.storyParagraph2) storyP2.textContent = liveConfig.storyParagraph2;
    if (storyImage && liveConfig.storyImage) {
      storyImage.src = safeUrl(liveConfig.storyImage, "assets/images/custom-feature.jpg");
    }

    const textBindings = [
      ["navSubtitle", copy.navSubtitle],
      ["navCtaBtn", copy.navCtaText],
      ["mobileNavCtaBtn", copy.navCtaText],
      ["heroPrimaryCta", copy.heroPrimaryCta],
      ["heroSecondaryCta", copy.heroSecondaryCta],
      ["collectionsEyebrowText", copy.collectionsEyebrow],
      ["collectionsHeading", copy.collectionsHeading],
      ["collectionsSubtitle", copy.collectionsSubtitle],
      ["catalogEyebrowText", copy.catalogEyebrow],
      ["catalogHeading", copy.catalogHeading],
      ["catalogSubtitle", copy.catalogSubtitle],
      ["shopLinksEyebrowText", copy.shopLinksEyebrow],
      ["shopLinksHeading", copy.shopLinksHeading],
      ["shopLinksSubtitle", copy.shopLinksSubtitle],
      ["customOrdersEyebrowText", copy.customOrdersEyebrow],
      ["customOrdersHeading", copy.customOrdersHeading],
      ["customOrdersSubtitle", copy.customOrdersSubtitle],
      ["customOrdersPaymentNote", copy.customOrdersPaymentNote],
      ["storyEyebrowText", copy.storyEyebrow],
      ["marketsEyebrowText", copy.marketsEyebrow],
      ["marketsHeading", copy.marketsHeading],
      ["marketsSubtitle", copy.marketsSubtitle],
      ["faqEyebrowText", copy.faqEyebrow],
      ["faqHeading", copy.faqHeading],
      ["faqSubtitle", copy.faqSubtitle],
      ["testimonialsEyebrowText", copy.testimonialsEyebrow],
      ["testimonialsHeading", copy.testimonialsHeading],
      ["testimonialsSubtitle", copy.testimonialsSubtitle]
    ];
    textBindings.forEach(([id, val]) => {
      if (!val) return;
      const node = document.getElementById(id);
      if (node) node.textContent = val;
    });

    const customStepsList = document.getElementById("customStepsList");
    if (customStepsList && Array.isArray(liveConfig.customSteps) && liveConfig.customSteps.length) {
      customStepsList.innerHTML = "";
      liveConfig.customSteps.forEach((step, idx) => {
        const item = document.createElement("div");
        item.className = "step-item";
        item.innerHTML = `
          <div class="step-num">${idx + 1}</div>
          <div>
            <h4>${escHtml(step.title)}</h4>
            <p>${escHtml(step.description)}</p>
          </div>
        `;
        customStepsList.appendChild(item);
      });
    }

    const storyValuesList = document.getElementById("storyValuesList");
    if (storyValuesList && Array.isArray(liveConfig.storyValues) && liveConfig.storyValues.length) {
      storyValuesList.innerHTML = "";
      liveConfig.storyValues.forEach((val) => {
        const pill = document.createElement("div");
        pill.className = "value-pill";
        pill.innerHTML = `
          <strong>${escHtml(val.title)}</strong>
          <span>${escHtml(val.text)}</span>
        `;
        storyValuesList.appendChild(pill);
      });
    }

    const pay = getPaymentsConfig();
    const acceptedVenmoLink = document.getElementById("acceptedVenmoLink");
    if (acceptedVenmoLink) {
      acceptedVenmoLink.textContent = pay.venmoHandle;
      acceptedVenmoLink.href = pay.venmoUrl;
    }
    if (chkVenmoLink) {
      chkVenmoLink.textContent = pay.venmoHandle;
      chkVenmoLink.href = pay.venmoUrl;
    }
  }

  function renderCollections() {
    const collectionsGrid = document.getElementById("collectionsGrid");
    if (!collectionsGrid || !Array.isArray(liveConfig.collections) || !liveConfig.collections.length) return;
    collectionsGrid.innerHTML = "";
    liveConfig.collections.forEach((col) => {
      const card = document.createElement("article");
      card.className = "collection-card reveal in-view";
      card.dataset.jumpFilter = col.filter || "all";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div class="collection-media">
          <img src="${escHtml(safeUrl(col.image, "assets/images/crafts-feature.jpg"))}" alt="${escHtml(col.title)}" />
        </div>
        <div class="collection-body">
          <span class="collection-tag">${escHtml(col.tag)}</span>
          <h3>${escHtml(col.title)}</h3>
          <p>${escHtml(col.description)}</p>
          <span class="collection-link">
            ${escHtml(col.linkLabel || "Browse Collection")}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </span>
        </div>
      `;
      collectionsGrid.appendChild(card);
    });
  }

  function renderPromoBanner() {
    const section = document.getElementById("promoBannerSection");
    const inner = document.getElementById("promoBannerInner");
    if (!section || !inner) return;
    const sec = liveConfig.sections && typeof liveConfig.sections === "object" ? liveConfig.sections : {};
    const pb = livePromoBanner && typeof livePromoBanner === "object" ? livePromoBanner : {};
    if (sec.promoBanner === false || !pb.enabled || (!pb.title && !pb.text)) {
      section.style.display = "none";
      inner.innerHTML = "";
      return;
    }
    const href = safeCtaHref(pb.ctaHref, "#catalog");
    const isExternal = /^https?:\/\//i.test(href);
    inner.innerHTML = `
      <div class="promo-banner-card">
        <div class="promo-banner-content">
          ${pb.badge ? `<span class="promo-banner-badge">${escHtml(pb.badge)}</span>` : ""}
          ${pb.title ? `<h3>${escHtml(pb.title)}</h3>` : ""}
          ${pb.text ? `<p>${escHtml(pb.text)}</p>` : ""}
        </div>
        ${pb.ctaLabel ? `<a href="${escHtml(href)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ""} class="btn btn-primary">${escHtml(pb.ctaLabel)}</a>` : ""}
      </div>
    `;
    section.style.display = "block";
  }

  function renderCustomBlocks() {
    const section = document.getElementById("customBlocksSection");
    const grid = document.getElementById("customBlocksGrid");
    if (!section || !grid) return;
    const sec = liveConfig.sections && typeof liveConfig.sections === "object" ? liveConfig.sections : {};
    if (sec.customBlocks === false || !Array.isArray(liveCustomBlocks) || !liveCustomBlocks.length) {
      section.style.display = "none";
      grid.innerHTML = "";
      return;
    }
    grid.innerHTML = "";
    liveCustomBlocks.forEach((b) => {
      const card = document.createElement("article");
      card.className = "custom-block-card";
      const href = b.ctaHref ? safeCtaHref(b.ctaHref, "") : "";
      const isExternal = href && /^https?:\/\//i.test(href);
      card.innerHTML = `
        ${b.image ? `<div class="custom-block-media"><img src="${escHtml(safeUrl(b.image, "assets/images/crafts-feature.jpg"))}" alt="${escHtml(b.title)}" loading="lazy" /></div>` : ""}
        <div class="custom-block-body">
          ${b.eyebrow ? `<span class="eyebrow" style="margin-bottom:0;">${escHtml(b.eyebrow)}</span>` : ""}
          ${b.badge ? `<span class="promo-banner-badge" style="align-self:flex-start;margin-bottom:0;">${escHtml(b.badge)}</span>` : ""}
          ${b.title ? `<h3>${escHtml(b.title)}</h3>` : ""}
          ${b.body ? `<p>${escHtml(b.body)}</p>` : ""}
          ${(b.ctaLabel && href) ? `<div style="margin-top:auto;padding-top:0.5rem;"><a href="${escHtml(href)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ""} class="btn btn-secondary">${escHtml(b.ctaLabel)}</a></div>` : ""}
        </div>
      `;
      grid.appendChild(card);
    });
    section.style.display = "block";
  }

  function renderTestimonials() {
    const section = document.getElementById("testimonialsSection");
    const grid = document.getElementById("testimonialsGrid");
    if (!section || !grid) return;
    const sec = liveConfig.sections && typeof liveConfig.sections === "object" ? liveConfig.sections : {};
    if (sec.testimonials === false || !Array.isArray(liveTestimonials) || !liveTestimonials.length) {
      section.style.display = "none";
      grid.innerHTML = "";
      return;
    }
    grid.innerHTML = "";
    liveTestimonials.forEach((t) => {
      const card = document.createElement("article");
      card.className = "testimonial-card";
      card.innerHTML = `
        <blockquote class="testimonial-quote">“${escHtml(t.quote)}”</blockquote>
        <div class="testimonial-author">
          <strong>${escHtml(t.author || "Verified Customer")}</strong>
          ${t.detail ? `<span>${escHtml(t.detail)}</span>` : ""}
        </div>
      `;
      grid.appendChild(card);
    });
    section.style.display = "block";
  }

  function renderFaqs() {
    const section = document.getElementById("faqSection");
    const list = document.getElementById("faqList");
    if (!section || !list) return;
    const sec = liveConfig.sections && typeof liveConfig.sections === "object" ? liveConfig.sections : {};
    if (sec.faq === false || !Array.isArray(liveFaqs) || !liveFaqs.length) {
      section.style.display = "none";
      list.innerHTML = "";
      return;
    }
    list.innerHTML = "";
    liveFaqs.forEach((f, idx) => {
      const det = document.createElement("details");
      det.className = "faq-item";
      if (idx === 0) det.open = true;
      det.innerHTML = `
        <summary>${escHtml(f.question)}</summary>
        <p class="faq-answer">${escHtml(f.answer)}</p>
      `;
      list.appendChild(det);
    });
    section.style.display = "block";
  }

  function applySectionVisibility(sections) {
    const sec = sections && typeof sections === "object" ? sections : {};
    const pairs = [
      ["announcementBar", sec.announcement !== false],
      ["collections", sec.collections !== false],
      ["catalog", sec.catalog !== false],
      ["shop-links", sec.shopLinks !== false],
      ["custom-orders", sec.customOrders !== false],
      ["our-story", sec.ourStory !== false],
      ["markets", sec.markets !== false]
    ];
    pairs.forEach(([id, visible]) => {
      const node = document.getElementById(id);
      if (node) node.style.display = visible ? "" : "none";
    });
  }

  function isPlaceholderSocialUrl(url) {
    return /^https?:\/\/(www\.)?(etsy|instagram|facebook|pinterest)\.com\/?$/i.test(String(url || "").trim());
  }

  function renderLinks() {
    if (shopLinksGrid) shopLinksGrid.innerHTML = "";
    if (footerShopLinks) footerShopLinks.innerHTML = "";

    const rawLinks = Array.isArray(liveConfig.shopLinks) ? liveConfig.shopLinks : [];
    const configuredLinks = rawLinks.filter((link) => link && !isPlaceholderSocialUrl(link.url));
    const links = configuredLinks.length ? configuredLinks : rawLinks;

    links.forEach((link) => {
      const href = safeUrl(link.url, "https://legacycomputingservices.com");
      if (shopLinksGrid) {
        const card = document.createElement("a");
        card.href = href;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
        card.className = "shop-link-card";
        card.innerHTML = `
          <div class="shop-link-top">
            <div class="shop-icon-circle">${getShopIconSvg(link.icon)}</div>
            <span class="shop-badge">${escHtml(link.badge)}</span>
          </div>
          <h3>${escHtml(link.name)}</h3>
          <span class="shop-handle">${escHtml(link.handle)}</span>
          <p>${escHtml(link.description)}</p>
          <span class="shop-visit">Visit ${escHtml(link.name)} <span aria-hidden="true">&rarr;</span></span>
        `;
        shopLinksGrid.appendChild(card);
      }
    });

    if (footerShopLinks) {
      if (liveConfig.contactEmail) {
        const emailLi = document.createElement("li");
        emailLi.innerHTML = `<a href="mailto:${escHtml(liveConfig.contactEmail)}">${escHtml(liveConfig.contactEmail)}</a>`;
        footerShopLinks.appendChild(emailLi);
      }
      const hubLi = document.createElement("li");
      hubLi.innerHTML = `<a href="#shop-links">Social Media Hub</a>`;
      footerShopLinks.appendChild(hubLi);
      const customLi = document.createElement("li");
      customLi.innerHTML = `<a href="#custom-orders">Request a Custom Piece</a>`;
      footerShopLinks.appendChild(customLi);
    }
  }

  function getProductVariants(product) {
    if (!product || !Array.isArray(product.variants)) return [];
    return product.variants
      .map((v) => ({
        name: String(v && v.name ? v.name : "").trim(),
        qty: Math.max(0, Math.trunc(Number(v && v.qty != null ? v.qty : 0)))
      }))
      .filter((v) => Boolean(v.name));
  }

  function isProductSoldOut(product) {
    const variants = getProductVariants(product);
    if (variants.length > 0 && variants.every((v) => v.qty <= 0)) return true;
    return Boolean(product && product.soldOut);
  }

  function getCartEntries() {
    const out = [];
    for (const raw of cart) {
      const product = liveProducts.find((p) => p.id === raw.productId && !p.hidden);
      if (!product || isProductSoldOut(product)) continue;
      const unitPrice = parseFixedPrice(product.price);
      if (unitPrice === null) continue;
      const variants = getProductVariants(product);
      let variant = null;
      let maxQty = 20;
      if (variants.length > 0) {
        const wanted = String(raw.variantName || "").toLowerCase();
        variant = variants.find((v) => v.name.toLowerCase() === wanted && v.qty > 0);
        if (!variant) continue;
        maxQty = Math.max(1, variant.qty);
      }
      const qty = Math.min(maxQty, Math.max(1, Math.trunc(Number(raw.qty || 1))));
      out.push({
        productId: product.id,
        variantName: variant ? variant.name : "",
        personalizationText: raw.personalizationText || "",
        personalizationFont: raw.personalizationText ? (raw.personalizationFont || "") : "",
        qty,
        maxQty,
        unitPrice,
        product,
        variant
      });
    }
    return out;
  }

  function syncCartWithCatalog() {
    const entries = getCartEntries();
    cart = entries.map((e) => ({
      productId: e.productId,
      variantName: e.variantName,
      personalizationText: e.personalizationText || "",
      personalizationFont: e.personalizationFont || "",
      qty: e.qty
    }));
    saveCartToStorage();
  }

  function getVariantQtyInCart(productId, variantName, excludeIdx = -1) {
    const targetVar = String(variantName || "").trim().toLowerCase();
    return cart.reduce((sum, item, i) => {
      if (i === excludeIdx || item.productId !== productId) return sum;
      if (targetVar && String(item.variantName || "").trim().toLowerCase() !== targetVar) return sum;
      return sum + Math.max(1, Math.trunc(Number(item.qty || 1)));
    }, 0);
  }

  function resolveCartShipping(cartEntries, pay, cartSubtotal) {
    let highestBaseRate = -1;
    let excludeFree = false;
    let pickupOnlyItem = null;
    for (const entry of cartEntries) {
      const shipInfo = resolveProductShipping(entry.product, pay, 0);
      if (!shipInfo.allowed) {
        pickupOnlyItem = entry.product;
        break;
      }
      if (shipInfo.excludeFree) excludeFree = true;
      if (shipInfo.baseRate > highestBaseRate) highestBaseRate = shipInfo.baseRate;
    }
    if (pickupOnlyItem) {
      return {
        allowed: false,
        pickupOnlyTitle: pickupOnlyItem.title || "Item",
        baseRate: 0,
        fee: 0,
        excludeFree: true,
        freeApplied: false
      };
    }
    const baseRate = highestBaseRate >= 0 ? Math.round(highestBaseRate * 100) / 100 : Math.round(Number(pay.flatShippingRate || 0) * 100) / 100;
    const freeOver = pay.freeShippingOver > 0 ? pay.freeShippingOver : 0;
    const freeApplied = !excludeFree && freeOver > 0 && cartSubtotal >= freeOver;
    return {
      allowed: true,
      baseRate,
      fee: freeApplied ? 0 : baseRate,
      excludeFree,
      freeApplied
    };
  }

  function renderCartDrawer() {
    const entries = getCartEntries();
    const totalCount = entries.reduce((sum, e) => sum + e.qty, 0);
    if (cartCountBadge) {
      cartCountBadge.textContent = String(totalCount);
      cartCountBadge.style.display = totalCount > 0 ? "inline-flex" : "none";
    }
    const subtotal = Math.round(entries.reduce((sum, e) => sum + (e.unitPrice * e.qty), 0) * 100) / 100;
    if (cartSubtotalEl) cartSubtotalEl.textContent = fmtUsd(subtotal);
    if (cartCheckoutBtn) cartCheckoutBtn.disabled = entries.length === 0;
    if (cartClearBtn) cartClearBtn.style.display = entries.length > 0 ? "inline-flex" : "none";

    const pay = getPaymentsConfig();
    if (cartShipHint) {
      if (!entries.length) {
        cartShipHint.style.display = "none";
      } else {
        const ship = resolveCartShipping(entries, pay, subtotal);
        cartShipHint.style.display = "block";
        if (!ship.allowed) {
          cartShipHint.textContent = `📍 "${ship.pickupOnlyTitle}" is Local Pickup only.`;
        } else if (!pay.shippingEnabled) {
          cartShipHint.textContent = "📍 Local Pickup (Bel Air, MD) — Free.";
        } else if (ship.freeApplied) {
          cartShipHint.textContent = "🎉 Free shipping unlocked for your cart!";
        } else if (!ship.excludeFree && pay.freeShippingOver > 0) {
          const remaining = Math.max(0, pay.freeShippingOver - subtotal);
          cartShipHint.textContent = `Shipping from ${fmtUsd(ship.baseRate)} · Add ${fmtUsd(remaining)} more for free shipping!`;
        } else {
          cartShipHint.textContent = `Estimated shipping: ${fmtUsd(ship.baseRate)} (or Local Pickup free).`;
        }
      }
    }

    if (!cartItemsList) return;
    if (!entries.length) {
      cartItemsList.innerHTML = `<div class="cart-empty-state">Your shopping cart is empty.<br />Browse our handmade pieces and click <strong>Add to Cart</strong> to start an order!</div>`;
      return;
    }

    cartItemsList.innerHTML = "";
    entries.forEach((entry, idx) => {
      const row = document.createElement("div");
      row.className = "cart-item-row";
      const lineTotal = Math.round(entry.unitPrice * entry.qty * 100) / 100;
      row.innerHTML = `
        <img src="${escHtml(safeUrl(entry.product.image, "assets/images/crafts-feature.jpg"))}" alt="${escHtml(entry.product.title)}" class="cart-item-thumb" />
        <div class="cart-item-info">
          <h4 class="cart-item-title">${escHtml(entry.product.title)}</h4>
          ${entry.variantName ? `<div class="cart-item-variant">Color / Style: ${escHtml(entry.variantName)}</div>` : ""}
          ${entry.personalizationText ? `<div class="cart-item-pers">Personalization: &ldquo;${escHtml(entry.personalizationText)}&rdquo;${entry.personalizationFont ? ` &middot; Font: ${escHtml(entry.personalizationFont)}` : ""}</div>` : ""}
          <div class="cart-item-price">${fmtUsd(entry.unitPrice)} each &middot; <strong>${fmtUsd(lineTotal)}</strong></div>
          <div class="cart-qty-ctrl">
            <button type="button" class="cart-qty-btn" data-cart-dec="${idx}" aria-label="Decrease quantity">&minus;</button>
            <strong style="min-width:20px;text-align:center;font-size:0.86rem;">${entry.qty}</strong>
            <button type="button" class="cart-qty-btn" data-cart-inc="${idx}" ${getVariantQtyInCart(entry.productId, entry.variantName) >= entry.maxQty ? "disabled" : ""} aria-label="Increase quantity">+</button>
            <button type="button" class="cart-remove-btn" data-cart-rm="${idx}">Remove</button>
          </div>
        </div>
      `;
      cartItemsList.appendChild(row);
    });
  }

  function openCartDrawer() {
    if (!cartDrawer) return;
    renderCartDrawer();
    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    cartCloseBtn?.focus();
  }

  function closeCartDrawer() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function addToCart(productId, variantName = "", qty = 1, personalization = null) {
    const product = liveProducts.find((p) => p.id === productId && !p.hidden);
    if (!product || isProductSoldOut(product)) return false;
    const unitPrice = parseFixedPrice(product.price);
    if (unitPrice === null) {
      prefillInquiryForProduct(productId);
      return false;
    }

    const variants = getProductVariants(product);
    let chosenVariant = "";
    let maxQty = 20;
    if (variants.length > 0) {
      const wanted = String(variantName || "").trim().toLowerCase();
      const matched = wanted
        ? variants.find((v) => v.name.toLowerCase() === wanted && v.qty > 0)
        : variants.find((v) => v.qty > 0);
      if (!matched) {
        alert("Please choose an available color or style.");
        return false;
      }
      chosenVariant = matched.name;
      maxQty = Math.max(1, matched.qty);
    }

    const pText = personalization && personalization.text ? String(personalization.text).trim().slice(0, 120) : "";
    const pFont = pText && personalization && personalization.font ? String(personalization.font).trim().slice(0, 60) : "";

    const addQty = Math.max(1, Math.trunc(Number(qty || 1)));
    const inCartVariantQty = variants.length > 0 ? getVariantQtyInCart(product.id, chosenVariant) : 0;
    if (variants.length > 0 && inCartVariantQty + addQty > maxQty) {
      alert(`Only ${maxQty} total in stock for "${chosenVariant || product.title}".`);
      openCartDrawer();
      return false;
    }

    const existingIdx = cart.findIndex((c) => (
      c.productId === product.id &&
      String(c.variantName || "").toLowerCase() === chosenVariant.toLowerCase() &&
      String(c.personalizationText || "").toLowerCase() === pText.toLowerCase() &&
      String(c.personalizationFont || "").toLowerCase() === pFont.toLowerCase()
    ));
    if (existingIdx >= 0) {
      cart[existingIdx].qty = Math.min(20, cart[existingIdx].qty + addQty);
    } else {
      cart.push({
        productId: product.id,
        variantName: chosenVariant,
        personalizationText: pText,
        personalizationFont: pFont,
        qty: Math.min(maxQty, addQty)
      });
    }
    saveCartToStorage();
    renderCartDrawer();
    openCartDrawer();
    return true;
  }

  function updateCartQty(idx, delta) {
    const entries = getCartEntries();
    const target = entries[idx];
    if (!target) return;
    const nextQty = target.qty + delta;
    if (nextQty <= 0) {
      cart.splice(idx, 1);
    } else {
      const variants = getProductVariants(target.product);
      if (variants.length > 0) {
        const otherQty = getVariantQtyInCart(target.productId, target.variantName, idx);
        const allowedForRow = Math.max(1, target.maxQty - otherQty);
        cart[idx].qty = Math.min(allowedForRow, nextQty);
      } else {
        cart[idx].qty = Math.min(target.maxQty, nextQty);
      }
    }
    saveCartToStorage();
    renderCartDrawer();
  }

  function removeCartItem(idx) {
    if (idx < 0 || idx >= cart.length) return;
    cart.splice(idx, 1);
    saveCartToStorage();
    renderCartDrawer();
  }

  function clearCart() {
    cart = [];
    saveCartToStorage();
    renderCartDrawer();
  }

  function renderCatalog(filter = activeFilter) {
    activeFilter = filter;
    if (!catalogGrid) return;
    catalogGrid.innerHTML = "";

    const visible = liveProducts.filter((p) => !p.hidden);
    const items = filter === "all"
      ? visible
      : visible.filter((p) => p.category === filter);

    if (!items.length) {
      catalogGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--ink-muted);padding:2rem 0;">No pieces listed in this category right now — request a custom creation below!</p>`;
      return;
    }

    items.forEach((product) => {
      const card = document.createElement("article");
      const variants = getProductVariants(product);
      const isSoldOut = isProductSoldOut(product);
      card.className = `product-card${isSoldOut ? " is-sold-out" : ""}`;
      const badgeHtml = isSoldOut
        ? `<span class="product-badge sold-out">Sold Out</span>`
        : (product.badge ? `<span class="product-badge">${escHtml(product.badge)}</span>` : "");
      const variantsSummary = variants.length
        ? `<p style="font-size:0.78rem;color:var(--ink-muted);margin:0.35rem 0 0;">Colors: ${variants.map((v) => (
          v.qty > 0
            ? `${escHtml(v.name)} (${v.qty})`
            : `<span style="text-decoration:line-through;opacity:0.65">${escHtml(v.name)} (Out)</span>`
        )).join(" · ")}</p>`
        : "";
      const canPersonalize = isProductPersonalizable(product) && !isSoldOut;
      const persDraft = getPersonalizationDraft(product.id);
      const fonts = canPersonalize ? getProductFontOptions(product) : [];
      const selectedFont = persDraft.font && fonts.includes(persDraft.font) ? persDraft.font : (fonts[0] || "");
      const personalizeHtml = canPersonalize
        ? `
          <div class="card-personalize-box">
            <label for="card-pers-mode-${escHtml(product.id)}">${escHtml(product.personalizationLabel || "Personalization Request")}</label>
            <select id="card-pers-mode-${escHtml(product.id)}" data-card-pers-mode="${escHtml(product.id)}">
              <option value="no"${persDraft.mode !== "yes" ? " selected" : ""}>No personalization</option>
              <option value="yes"${persDraft.mode === "yes" ? " selected" : ""}>Add personalization (name or phrase)</option>
            </select>
            <div class="card-personalize-fields" data-card-pers-fields="${escHtml(product.id)}" style="display:${persDraft.mode === "yes" ? "flex" : "none"};">
              <input type="text" data-card-pers-text="${escHtml(product.id)}" maxlength="80" value="${escHtml(persDraft.text || "")}" placeholder="Name or phrase (e.g., Sarah)" aria-label="Personalization name or phrase" />
              <select data-card-pers-font="${escHtml(product.id)}" aria-label="Font preference">
                ${fonts.map((f) => `<option value="${escHtml(f)}"${f === selectedFont ? " selected" : ""}>Font: ${escHtml(f)}</option>`).join("")}
              </select>
            </div>
          </div>
        `
        : "";
      const canBuy = getPaymentsConfig().onlineCheckoutEnabled && !isSoldOut && parseFixedPrice(product.price) !== null;
      const imgs = getProductImages(product);
      const curImgIdx = Math.max(0, Math.min(imgs.length - 1, cardImageIndices.get(product.id) || 0));
      cardImageIndices.set(product.id, curImgIdx);
      const galleryControlsHtml = imgs.length > 1
        ? `
          <span class="product-photo-count">${imgs.length} photos</span>
          <button type="button" class="card-gallery-btn is-prev" data-card-img-prev="${escHtml(product.id)}" aria-label="Previous photo">&lsaquo;</button>
          <button type="button" class="card-gallery-btn is-next" data-card-img-next="${escHtml(product.id)}" aria-label="Next photo">&rsaquo;</button>
          <div class="card-gallery-dots" aria-label="Choose photo">
            ${imgs.map((_, i) => `<button type="button" class="card-gallery-dot${i === curImgIdx ? " active" : ""}" data-card-img-dot="${escHtml(product.id)}:${i}" aria-label="Photo ${i + 1}"></button>`).join("")}
          </div>
        `
        : "";

      card.innerHTML = `
        <div class="product-image-wrap" data-open-modal="${escHtml(product.id)}">
          <img src="${escHtml(imgs[curImgIdx])}" alt="${escHtml(product.title)}" loading="lazy" data-card-img-el="${escHtml(product.id)}" />
          ${badgeHtml}
          ${galleryControlsHtml}
        </div>
        <div class="product-info">
          <div class="product-meta-row">
            <span class="product-cat">${escHtml(product.categoryLabel)}</span>
            <span class="product-price">${escHtml(product.price)}</span>
          </div>
          <h3 data-open-modal="${escHtml(product.id)}">${escHtml(product.title)}</h3>
          <p>${escHtml(product.shortDesc)}</p>
          ${variantsSummary}
          ${personalizeHtml}
          <div class="product-actions">
            <button type="button" class="btn btn-secondary" data-open-modal="${escHtml(product.id)}">Details</button>
            ${canBuy
              ? `<button type="button" class="btn btn-primary" data-add-cart-id="${escHtml(product.id)}">${variants.length > 0 ? "Choose Color / Add" : "Add to Cart"}</button>`
              : `<button type="button" class="btn btn-primary" data-inquire-id="${escHtml(product.id)}">${isSoldOut ? "Request Similar" : "Inquire"}</button>`}
          </div>
        </div>
      `;
      catalogGrid.appendChild(card);
    });
  }

  function renderMarkets() {
    if (!marketsList) return;
    marketsList.innerHTML = "";
    if (!liveMarkets.length) {
      marketsList.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--ink-muted);">New pop-up &amp; craft fair dates coming soon!</p>`;
      return;
    }
    liveMarkets.forEach((m) => {
      const el = document.createElement("article");
      el.className = "market-card";
      el.innerHTML = `
        <div class="market-date-row">
          <span class="market-date">${escHtml(m.date)}</span>
          <span class="market-day">${escHtml(m.day)}</span>
        </div>
        <h3>${escHtml(m.title)}</h3>
        <span class="market-location">${escHtml(m.location)}</span>
        <p>${escHtml(m.note)}</p>
      `;
      marketsList.appendChild(el);
    });
  }

  function hydrateAll(sitePayload) {
    if (!sitePayload || typeof sitePayload !== "object") return;
    if (sitePayload.config && typeof sitePayload.config === "object") {
      liveConfig = { ...SITE_CONFIG, ...sitePayload.config };
    }
    if (Array.isArray(sitePayload.products)) {
      liveProducts = sitePayload.products;
    }
    if (Array.isArray(sitePayload.markets)) {
      liveMarkets = sitePayload.markets;
    }
    livePromoBanner = sitePayload.promoBanner && typeof sitePayload.promoBanner === "object" ? sitePayload.promoBanner : { enabled: false };
    liveFaqs = Array.isArray(sitePayload.faqs) ? sitePayload.faqs : [];
    liveTestimonials = Array.isArray(sitePayload.testimonials) ? sitePayload.testimonials : [];
    liveCustomBlocks = Array.isArray(sitePayload.customBlocks) ? sitePayload.customBlocks : [];

    applyTheme(liveConfig.theme);
    applySectionVisibility(liveConfig.sections);
    syncCartWithCatalog();
    renderHeaderAndStory();
    renderCollections();
    renderPromoBanner();
    renderLinks();
    renderCatalog(activeFilter);
    renderCustomBlocks();
    renderTestimonials();
    renderFaqs();
    renderMarkets();
    renderCartDrawer();
  }

  function setActiveFilter(filter) {
    filterButtons.forEach((btn) => {
      const isMatch = btn.dataset.filter === filter;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });
    renderCatalog(filter);
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => setActiveFilter(btn.dataset.filter));
  });

  const collectionsGrid = document.getElementById("collectionsGrid");
  const jumpToCollectionCard = (card) => {
    if (!card) return;
    const targetFilter = card.dataset.jumpFilter;
    if (!targetFilter) return;
    setActiveFilter(targetFilter);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };
  if (collectionsGrid) {
    collectionsGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-jump-filter]");
      if (card) jumpToCollectionCard(card);
    });
    collectionsGrid.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest("[data-jump-filter]");
        if (card) {
          e.preventDefault();
          jumpToCollectionCard(card);
        }
      }
    });
  } else {
    collectionCards.forEach((card) => {
      card.addEventListener("click", () => jumpToCollectionCard(card));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          jumpToCollectionCard(card);
        }
      });
    });
  }

  // Initial local render, then hydrate live from Timeless Centurion Cloud CMS
  cart = loadCartFromStorage();
  syncCartWithCatalog();
  renderHeaderAndStory();
  renderLinks();
  renderCatalog("all");
  renderMarkets();
  renderCartDrawer();

  fetch(`${API_BASE}/api/public/creations/site`, { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && data.ok && data.site) {
        hydrateAll(data.site);
      }
    })
    .catch(() => {
      // Offline fallback cleanly keeps starter catalog from data/site-data.js
    });

  /* ------------------------------------------------------------------
     6. Quick-View Product Modal & Inquiry Pre-fill
     ------------------------------------------------------------------ */
  function setModalImageIndex(idx) {
    if (!activeModalImages.length || !modalImage) return;
    const len = activeModalImages.length;
    activeModalImgIdx = ((idx % len) + len) % len;
    modalImage.src = activeModalImages[activeModalImgIdx];
    if (modalImgCounter && len > 1) {
      modalImgCounter.textContent = `${activeModalImgIdx + 1} / ${len}`;
    }
    if (modalGalleryThumbs && len > 1) {
      modalGalleryThumbs.querySelectorAll(".modal-gallery-thumb").forEach((btn, i) => {
        btn.classList.toggle("active", i === activeModalImgIdx);
      });
    }
  }

  function openProductModal(productId, focusVariant = false) {
    const product = liveProducts.find((p) => p.id === productId);
    if (!product || !productModal) return;

    const variants = getProductVariants(product);
    const soldOut = isProductSoldOut(product);

    activeProduct = product;
    activeModalImages = getProductImages(product);
    activeModalImgIdx = Math.max(0, Math.min(activeModalImages.length - 1, cardImageIndices.get(product.id) || 0));
    modalImage.src = activeModalImages[activeModalImgIdx];
    modalImage.alt = product.title || "";

    const hasMultiImgs = activeModalImages.length > 1;
    if (modalImgPrev) modalImgPrev.style.display = hasMultiImgs ? "inline-flex" : "none";
    if (modalImgNext) modalImgNext.style.display = hasMultiImgs ? "inline-flex" : "none";
    if (modalImgCounter) {
      modalImgCounter.style.display = hasMultiImgs ? "inline-block" : "none";
      modalImgCounter.textContent = hasMultiImgs ? `${activeModalImgIdx + 1} / ${activeModalImages.length}` : "";
    }
    if (modalGalleryThumbs) {
      modalGalleryThumbs.innerHTML = "";
      if (hasMultiImgs) {
        activeModalImages.forEach((src, i) => {
          const thumbBtn = document.createElement("button");
          thumbBtn.type = "button";
          thumbBtn.className = `modal-gallery-thumb${i === activeModalImgIdx ? " active" : ""}`;
          thumbBtn.setAttribute("aria-label", `View photo ${i + 1}`);
          thumbBtn.innerHTML = `<img src="${escHtml(src)}" alt="${escHtml(product.title)} view ${i + 1}" />`;
          thumbBtn.addEventListener("click", () => setModalImageIndex(i));
          modalGalleryThumbs.appendChild(thumbBtn);
        });
        modalGalleryThumbs.style.display = "flex";
      } else {
        modalGalleryThumbs.style.display = "none";
      }
    }
    modalCategory.textContent = product.categoryLabel || "";
    modalTitle.textContent = product.title || "";
    modalPrice.textContent = soldOut ? `${product.price} • Sold Out` : (product.price || "");
    modalDetails.textContent = product.details || product.shortDesc || "";
    modalMaterials.textContent = product.materials || "Handmade in small batches";
    modalAvailability.textContent = soldOut
      ? "Sold Out (Custom recreation available)"
      : (variants.length
        ? `Available colors: ${variants.map((v) => (v.qty > 0 ? `${v.name} (${v.qty})` : `${v.name} (Out)`)).join(" · ")}`
        : (product.availability || "Made to Order"));

    if (modalVariantGroup && modalVariant) {
      modalVariant.innerHTML = "";
      if (variants.length > 0 && !soldOut) {
        variants.forEach((v) => {
          const opt = document.createElement("option");
          opt.value = v.name;
          opt.textContent = v.qty > 0 ? `${v.name} — ${v.qty} in stock` : `${v.name} — Out of Stock`;
          opt.disabled = v.qty <= 0;
          modalVariant.appendChild(opt);
        });
        const firstAvail = variants.find((v) => v.qty > 0);
        if (firstAvail) modalVariant.value = firstAvail.name;
        modalVariantGroup.style.display = "flex";
      } else {
        modalVariantGroup.style.display = "none";
      }
    }

    if (modalPersonalizationGroup && modalPersonalizationMode && modalPersonalizationFields) {
      if (isProductPersonalizable(product) && !soldOut) {
        const draft = getPersonalizationDraft(product.id);
        if (modalPersonalizationLabel) {
          modalPersonalizationLabel.textContent = product.personalizationLabel || "Personalization Request";
        }
        modalPersonalizationMode.value = draft.mode === "yes" ? "yes" : "no";
        if (modalPersonalizationText) modalPersonalizationText.value = draft.text || "";
        populateFontSelect(modalPersonalizationFont, product, draft.font);
        modalPersonalizationFields.style.display = draft.mode === "yes" ? "flex" : "none";
        modalPersonalizationGroup.style.display = "flex";
      } else {
        modalPersonalizationGroup.style.display = "none";
      }
    }

    const canBuy = getPaymentsConfig().onlineCheckoutEnabled && !soldOut && parseFixedPrice(product.price) !== null;
    if (modalAddCartBtn) {
      modalAddCartBtn.style.display = canBuy ? "inline-flex" : "none";
    }
    if (modalBuyBtn) {
      modalBuyBtn.style.display = canBuy ? "inline-flex" : "none";
      if (modalInquireBtn) {
        modalInquireBtn.classList.toggle("btn-primary", !canBuy);
        modalInquireBtn.classList.toggle("btn-secondary", canBuy);
      }
    }

    if (product.shopUrl && !soldOut) {
      modalShopBtn.style.display = "inline-flex";
      modalShopBtn.href = safeUrl(product.shopUrl, "#");
    } else {
      modalShopBtn.style.display = "none";
    }

    productModal.classList.add("open");
    productModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (focusVariant && modalVariant && modalVariantGroup?.style.display !== "none") {
      modalVariant.focus();
    } else {
      modalClose.focus();
    }
  }

  function closeProductModal() {
    if (!productModal) return;
    productModal.classList.remove("open");
    productModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeProduct = null;
  }

  function updateCheckoutSummary() {
    const pay = getPaymentsConfig();
    const fulfillment = chkFulfillment?.value === "shipping" ? "shipping" : "pickup";
    if (chkAddressGroup) {
      chkAddressGroup.style.display = fulfillment === "shipping" ? "flex" : "none";
    }
    if (chkAddress) {
      chkAddress.required = fulfillment === "shipping";
    }

    let subtotal = 0;
    let shipInfo = null;
    if (checkoutMode === "cart") {
      const entries = getCartEntries();
      if (!entries.length) return;
      subtotal = Math.round(entries.reduce((acc, e) => acc + (e.unitPrice * e.qty), 0) * 100) / 100;
      shipInfo = resolveCartShipping(entries, pay, subtotal);
    } else {
      if (!activeCheckoutProduct) return;
      const unitPrice = parseFixedPrice(activeCheckoutProduct.price) || 0;
      const variants = getProductVariants(activeCheckoutProduct);
      let maxQty = 20;
      if (variants.length > 0 && chkVariant) {
        const selName = String(chkVariant.value || "").trim().toLowerCase();
        const matched = variants.find((v) => v.name.toLowerCase() === selName);
        if (matched) {
          maxQty = Math.max(1, matched.qty);
        }
      }
      if (chkQty) {
        chkQty.max = String(maxQty);
      }
      const qtyVal = Math.min(maxQty, Math.max(1, parseInt(chkQty?.value || "1", 10) || 1));
      if (chkQty && Number(chkQty.value || 1) !== qtyVal) {
        chkQty.value = String(qtyVal);
      }
      subtotal = Math.round(unitPrice * qtyVal * 100) / 100;
      shipInfo = resolveProductShipping(activeCheckoutProduct, pay, subtotal);
    }

    const shipFee = fulfillment === "pickup" ? 0 : shipInfo.fee;
    const taxAmt = (pay.taxEnabled && pay.taxRatePercent > 0)
      ? Math.round(subtotal * (pay.taxRatePercent / 100) * 100) / 100
      : 0;
    const total = Math.round((subtotal + shipFee + taxAmt) * 100) / 100;

    if (chkSubtotal) chkSubtotal.textContent = fmtUsd(subtotal);
    if (chkShipping) {
      chkShipping.textContent = fulfillment === "pickup"
        ? "Free (Local Pickup)"
        : (shipFee === 0 ? "Free!" : fmtUsd(shipFee));
    }
    if (chkTaxRow && chkTax) {
      chkTaxRow.style.display = taxAmt > 0 ? "flex" : "none";
      chkTax.textContent = fmtUsd(taxAmt);
    }
    if (chkTotal) chkTotal.textContent = fmtUsd(total);
  }

  function populateFulfillmentOptions(pay, shipInfo) {
    if (!chkFulfillment) return;
    chkFulfillment.innerHTML = "";
    if (pay.localPickupEnabled || !shipInfo.allowed) {
      const opt = document.createElement("option");
      opt.value = "pickup";
      opt.textContent = pay.localPickupLabel || "Local Pickup (Bel Air, MD) — Free";
      chkFulfillment.appendChild(opt);
    }
    if (pay.shippingEnabled && shipInfo.allowed) {
      const opt = document.createElement("option");
      opt.value = "shipping";
      const freeNote = !shipInfo.excludeFree && pay.freeShippingOver > 0
        ? `, free ${fmtUsd(pay.freeShippingOver)}+`
        : "";
      const shipDesc = shipInfo.baseRate > 0
        ? `Shipping (${fmtUsd(shipInfo.baseRate)}${freeNote})`
        : "Shipping — Free";
      opt.textContent = shipDesc;
      chkFulfillment.appendChild(opt);
    }
  }

  function openCheckoutModal(productId, preselectedVariant = "") {
    const product = liveProducts.find((p) => p.id === productId);
    if (!product || !checkoutModal) return;
    const unitPrice = parseFixedPrice(product.price);
    if (unitPrice === null || isProductSoldOut(product)) {
      prefillInquiryForProduct(productId);
      return;
    }

    closeProductModal();
    closeCartDrawer();
    checkoutMode = "single";
    activeCheckoutProduct = product;
    const pay = getPaymentsConfig();
    const shipInfo = resolveProductShipping(product, pay, unitPrice);
    const variants = getProductVariants(product);

    if (chkSinglePreview) chkSinglePreview.style.display = "flex";
    if (chkCartList) {
      chkCartList.style.display = "none";
      chkCartList.innerHTML = "";
    }
    if (chkQtyGroup) chkQtyGroup.style.display = "flex";

    if (chkVariantGroup && chkVariant) {
      chkVariant.innerHTML = "";
      if (variants.length > 0) {
        variants.forEach((v) => {
          const opt = document.createElement("option");
          opt.value = v.name;
          opt.textContent = v.qty > 0 ? `${v.name} — ${v.qty} in stock` : `${v.name} — Out of Stock`;
          opt.disabled = v.qty <= 0;
          chkVariant.appendChild(opt);
        });
        const wantedLow = String(preselectedVariant || "").trim().toLowerCase();
        const picked = wantedLow
          ? variants.find((v) => v.name.toLowerCase() === wantedLow && v.qty > 0)
          : null;
        const firstInStock = picked || variants.find((v) => v.qty > 0);
        if (firstInStock) chkVariant.value = firstInStock.name;
        chkVariant.required = true;
        chkVariantGroup.style.display = "flex";
      } else {
        chkVariant.required = false;
        chkVariantGroup.style.display = "none";
      }
    }
    if (chkQty) chkQty.value = "1";

    if (chkPersonalizationGroup && chkPersonalizationMode && chkPersonalizationFields) {
      if (isProductPersonalizable(product)) {
        const draft = getPersonalizationDraft(product.id);
        if (chkPersonalizationLabel) {
          chkPersonalizationLabel.textContent = product.personalizationLabel || "Personalization Request";
        }
        chkPersonalizationMode.value = draft.mode === "yes" ? "yes" : "no";
        if (chkPersonalizationText) chkPersonalizationText.value = draft.text || "";
        populateFontSelect(chkPersonalizationFont, product, draft.font);
        chkPersonalizationFields.style.display = draft.mode === "yes" ? "flex" : "none";
        chkPersonalizationGroup.style.display = "flex";
      } else {
        chkPersonalizationGroup.style.display = "none";
      }
    }

    if (chkImage) {
      chkImage.src = safeUrl(product.image, "assets/images/crafts-feature.jpg");
      chkImage.alt = product.title || "";
    }
    if (chkCategory) chkCategory.textContent = product.categoryLabel || "";
    if (chkTitle) chkTitle.textContent = product.title || "";
    if (chkUnitPrice) chkUnitPrice.textContent = fmtUsd(unitPrice);
    if (chkError) {
      chkError.style.display = "none";
      chkError.textContent = "";
    }

    populateFulfillmentOptions(pay, shipInfo);
    updateCheckoutSummary();
    checkoutModal.classList.add("open");
    checkoutModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    chkClose?.focus();
  }

  function openCartCheckoutModal() {
    const entries = getCartEntries();
    if (!entries.length || !checkoutModal) return;

    closeProductModal();
    closeCartDrawer();
    checkoutMode = "cart";
    activeCheckoutProduct = null;
    const pay = getPaymentsConfig();
    const subtotal = Math.round(entries.reduce((acc, e) => acc + (e.unitPrice * e.qty), 0) * 100) / 100;
    const shipInfo = resolveCartShipping(entries, pay, subtotal);

    if (chkSinglePreview) chkSinglePreview.style.display = "none";
    if (chkVariantGroup) chkVariantGroup.style.display = "none";
    if (chkVariant) chkVariant.required = false;
    if (chkPersonalizationGroup) chkPersonalizationGroup.style.display = "none";
    if (chkQtyGroup) chkQtyGroup.style.display = "none";

    if (chkCartList) {
      chkCartList.innerHTML = "";
      entries.forEach((e) => {
        const row = document.createElement("div");
        row.className = "checkout-cart-row";
        const lineTotal = Math.round(e.unitPrice * e.qty * 100) / 100;
        row.innerHTML = `
          <img src="${escHtml(safeUrl(e.product.image, "assets/images/crafts-feature.jpg"))}" alt="${escHtml(e.product.title)}" />
          <div style="flex:1;min-width:0;">
            <div style="font-weight:700;font-size:0.86rem;color:var(--ink);">${escHtml(e.product.title)}</div>
            <div style="font-size:0.76rem;color:var(--ink-secondary);">${e.variantName ? `${escHtml(e.variantName)} &middot; ` : ""}Qty ${e.qty} &times; ${fmtUsd(e.unitPrice)}</div>
            ${e.personalizationText ? `<div style="font-size:0.74rem;color:var(--terracotta-deep);">Personalization: &ldquo;${escHtml(e.personalizationText)}&rdquo;${e.personalizationFont ? ` (${escHtml(e.personalizationFont)})` : ""}</div>` : ""}
          </div>
          <strong style="font-size:0.88rem;color:var(--terracotta);">${fmtUsd(lineTotal)}</strong>
        `;
        chkCartList.appendChild(row);
      });
      chkCartList.style.display = "flex";
    }

    if (chkError) {
      chkError.style.display = "none";
      chkError.textContent = "";
    }

    populateFulfillmentOptions(pay, shipInfo);
    updateCheckoutSummary();
    checkoutModal.classList.add("open");
    checkoutModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    chkClose?.focus();
  }

  function closeCheckoutModal() {
    if (!checkoutModal) return;
    checkoutModal.classList.remove("open");
    checkoutModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeCheckoutProduct = null;
    checkoutMode = "single";
  }

  function prefillInquiryForProduct(productId) {
    const product = liveProducts.find((p) => p.id === productId);
    if (!product) return;

    closeProductModal();
    inquiryForm.style.display = "block";
    inquirySuccess.classList.remove("visible");

    const catSelect = document.getElementById("inqCategory");
    const itemInput = document.getElementById("inqItem");
    const detailsInput = document.getElementById("inqDetails");

    if (catSelect) {
      if (product.category === "clothing") catSelect.value = "Clothing & Apparel";
      else if (product.category === "crafts") catSelect.value = "Arts & Crafts";
      else catSelect.value = "Custom / Personalized Gift";
    }
    if (itemInput) itemInput.value = `${product.title} (${product.price})`;
    if (detailsInput && !detailsInput.value.trim()) {
      detailsInput.placeholder = `Let us know your preferred size, colors, or personalization for ${product.title}...`;
    }

    document.getElementById("custom-orders")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.getElementById("inqName")?.focus(), 450);
  }

  catalogGrid?.addEventListener("change", (e) => {
    const modeSel = e.target.closest("[data-card-pers-mode]");
    if (modeSel) {
      const pid = modeSel.dataset.cardPersMode;
      const modeVal = modeSel.value === "yes" ? "yes" : "no";
      const prod = liveProducts.find((p) => p.id === pid);
      const fonts = getProductFontOptions(prod);
      const curFontEl = catalogGrid.querySelector(`[data-card-pers-font="${pid}"]`);
      const fieldsWrap = catalogGrid.querySelector(`[data-card-pers-fields="${pid}"]`);
      setPersonalizationDraft(pid, {
        mode: modeVal,
        font: curFontEl ? curFontEl.value : (fonts[0] || "")
      });
      if (fieldsWrap) fieldsWrap.style.display = modeVal === "yes" ? "flex" : "none";
      if (modeVal === "yes") {
        catalogGrid.querySelector(`[data-card-pers-text="${pid}"]`)?.focus();
      }
      return;
    }
    const fontSel = e.target.closest("[data-card-pers-font]");
    if (fontSel) {
      setPersonalizationDraft(fontSel.dataset.cardPersFont, { font: fontSel.value });
    }
  });

  catalogGrid?.addEventListener("input", (e) => {
    const textIn = e.target.closest("[data-card-pers-text]");
    if (textIn) {
      setPersonalizationDraft(textIn.dataset.cardPersText, { text: textIn.value });
    }
  });

  function updateCardGallerySlide(pid, nextIdx) {
    const prod = liveProducts.find((p) => p.id === pid);
    if (!prod || !catalogGrid) return;
    const imgs = getProductImages(prod);
    if (imgs.length <= 1) return;
    const normIdx = ((nextIdx % imgs.length) + imgs.length) % imgs.length;
    cardImageIndices.set(pid, normIdx);
    const imgEl = catalogGrid.querySelector(`[data-card-img-el="${pid}"]`);
    if (imgEl) imgEl.src = imgs[normIdx];
    catalogGrid.querySelectorAll(`[data-card-img-dot^="${pid}:"]`).forEach((dot, i) => {
      dot.classList.toggle("active", i === normIdx);
    });
  }

  catalogGrid?.addEventListener("click", (e) => {
    const prevImgBtn = e.target.closest("[data-card-img-prev]");
    if (prevImgBtn) {
      const pid = prevImgBtn.dataset.cardImgPrev;
      updateCardGallerySlide(pid, (cardImageIndices.get(pid) || 0) - 1);
      return;
    }
    const nextImgBtn = e.target.closest("[data-card-img-next]");
    if (nextImgBtn) {
      const pid = nextImgBtn.dataset.cardImgNext;
      updateCardGallerySlide(pid, (cardImageIndices.get(pid) || 0) + 1);
      return;
    }
    const dotBtn = e.target.closest("[data-card-img-dot]");
    if (dotBtn) {
      const raw = String(dotBtn.dataset.cardImgDot || "");
      const sep = raw.lastIndexOf(":");
      if (sep > 0) {
        updateCardGallerySlide(raw.slice(0, sep), parseInt(raw.slice(sep + 1), 10) || 0);
      }
      return;
    }
    const addCartTrigger = e.target.closest("[data-add-cart-id]");
    if (addCartTrigger) {
      const pid = addCartTrigger.dataset.addCartId;
      const prod = liveProducts.find((p) => p.id === pid);
      const variants = getProductVariants(prod);
      const draft = getPersonalizationDraft(pid);
      if (variants.length > 0) {
        openProductModal(pid, true);
      } else {
        if (isProductPersonalizable(prod) && draft.mode === "yes" && !String(draft.text || "").trim()) {
          alert("Please enter the name or phrase you would like personalized.");
          catalogGrid.querySelector(`[data-card-pers-text="${pid}"]`)?.focus();
          return;
        }
        const pers = isProductPersonalizable(prod) && draft.mode === "yes"
          ? { text: draft.text, font: draft.font || getProductFontOptions(prod)[0] || "" }
          : null;
        addToCart(pid, "", 1, pers);
      }
      return;
    }
    const buyTrigger = e.target.closest("[data-buy-id]");
    if (buyTrigger) {
      openCheckoutModal(buyTrigger.dataset.buyId);
      return;
    }
    const modalTrigger = e.target.closest("[data-open-modal]");
    if (modalTrigger) {
      openProductModal(modalTrigger.dataset.openModal);
      return;
    }
    const inquireTrigger = e.target.closest("[data-inquire-id]");
    if (inquireTrigger) {
      prefillInquiryForProduct(inquireTrigger.dataset.inquireId);
    }
  });

  modalPersonalizationMode?.addEventListener("change", () => {
    const isYes = modalPersonalizationMode.value === "yes";
    if (modalPersonalizationFields) modalPersonalizationFields.style.display = isYes ? "flex" : "none";
    if (activeProduct) {
      setPersonalizationDraft(activeProduct.id, {
        mode: isYes ? "yes" : "no",
        font: modalPersonalizationFont ? modalPersonalizationFont.value : ""
      });
    }
    if (isYes) modalPersonalizationText?.focus();
  });
  modalPersonalizationText?.addEventListener("input", () => {
    if (activeProduct) setPersonalizationDraft(activeProduct.id, { text: modalPersonalizationText.value });
  });
  modalPersonalizationFont?.addEventListener("change", () => {
    if (activeProduct) setPersonalizationDraft(activeProduct.id, { font: modalPersonalizationFont.value });
  });

  chkPersonalizationMode?.addEventListener("change", () => {
    const isYes = chkPersonalizationMode.value === "yes";
    if (chkPersonalizationFields) chkPersonalizationFields.style.display = isYes ? "flex" : "none";
    if (activeCheckoutProduct) {
      setPersonalizationDraft(activeCheckoutProduct.id, {
        mode: isYes ? "yes" : "no",
        font: chkPersonalizationFont ? chkPersonalizationFont.value : ""
      });
    }
    if (isYes) chkPersonalizationText?.focus();
  });
  chkPersonalizationText?.addEventListener("input", () => {
    if (activeCheckoutProduct) setPersonalizationDraft(activeCheckoutProduct.id, { text: chkPersonalizationText.value });
  });
  chkPersonalizationFont?.addEventListener("change", () => {
    if (activeCheckoutProduct) setPersonalizationDraft(activeCheckoutProduct.id, { font: chkPersonalizationFont.value });
  });

  modalImgPrev?.addEventListener("click", () => setModalImageIndex(activeModalImgIdx - 1));
  modalImgNext?.addEventListener("click", () => setModalImageIndex(activeModalImgIdx + 1));

  modalClose?.addEventListener("click", closeProductModal);
  productModal?.addEventListener("click", (e) => {
    if (e.target === productModal) closeProductModal();
  });
  modalAddCartBtn?.addEventListener("click", () => {
    if (!activeProduct) return;
    const chosen = modalVariant && modalVariantGroup?.style.display !== "none" ? (modalVariant.value || "") : "";
    let pers = null;
    if (modalPersonalizationGroup && modalPersonalizationGroup.style.display !== "none" && modalPersonalizationMode?.value === "yes") {
      const pText = modalPersonalizationText ? modalPersonalizationText.value.trim() : "";
      if (!pText) {
        alert("Please enter the name or phrase you would like personalized.");
        modalPersonalizationText?.focus();
        return;
      }
      pers = {
        text: pText,
        font: modalPersonalizationFont ? modalPersonalizationFont.value : ""
      };
    }
    const ok = addToCart(activeProduct.id, chosen, 1, pers);
    if (ok) closeProductModal();
  });
  modalBuyBtn?.addEventListener("click", () => {
    if (!activeProduct) return;
    if (modalPersonalizationGroup && modalPersonalizationGroup.style.display !== "none" && modalPersonalizationMode?.value === "yes") {
      const pText = modalPersonalizationText ? modalPersonalizationText.value.trim() : "";
      if (!pText) {
        alert("Please enter the name or phrase you would like personalized.");
        modalPersonalizationText?.focus();
        return;
      }
    }
    const chosen = modalVariant && modalVariantGroup?.style.display !== "none" ? (modalVariant.value || "") : "";
    openCheckoutModal(activeProduct.id, chosen);
  });
  modalInquireBtn?.addEventListener("click", () => {
    if (activeProduct) prefillInquiryForProduct(activeProduct.id);
  });

  cartOpenBtn?.addEventListener("click", openCartDrawer);
  cartCloseBtn?.addEventListener("click", closeCartDrawer);
  cartDrawer?.addEventListener("click", (e) => {
    if (e.target === cartDrawer) closeCartDrawer();
  });
  cartItemsList?.addEventListener("click", (e) => {
    const decBtn = e.target.closest("[data-cart-dec]");
    if (decBtn) {
      updateCartQty(parseInt(decBtn.dataset.cartDec, 10), -1);
      return;
    }
    const incBtn = e.target.closest("[data-cart-inc]");
    if (incBtn) {
      updateCartQty(parseInt(incBtn.dataset.cartInc, 10), 1);
      return;
    }
    const rmBtn = e.target.closest("[data-cart-rm]");
    if (rmBtn) {
      removeCartItem(parseInt(rmBtn.dataset.cartRm, 10));
    }
  });
  cartClearBtn?.addEventListener("click", clearCart);
  cartCheckoutBtn?.addEventListener("click", openCartCheckoutModal);

  chkClose?.addEventListener("click", closeCheckoutModal);
  checkoutModal?.addEventListener("click", (e) => {
    if (e.target === checkoutModal) closeCheckoutModal();
  });
  chkQty?.addEventListener("input", updateCheckoutSummary);
  chkVariant?.addEventListener("change", updateCheckoutSummary);
  chkFulfillment?.addEventListener("change", updateCheckoutSummary);

  checkoutForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (checkoutMode === "single" && !activeCheckoutProduct) return;
    const cartEntriesNow = checkoutMode === "cart" ? getCartEntries() : [];
    if (checkoutMode === "cart" && !cartEntriesNow.length) return;

    if (chkError) {
      chkError.style.display = "none";
      chkError.textContent = "";
    }

    const name = chkName?.value.trim() || "";
    const email = chkEmail?.value.trim() || "";
    const phone = chkPhone?.value.trim() || "";
    const fulfillment = chkFulfillment?.value === "shipping" ? "shipping" : "pickup";
    const shippingAddress = chkAddress?.value.trim() || "";
    const notes = chkNotes?.value.trim() || "";
    const website = chkWebsite?.value.trim() || "";

    if (!name || !email || (fulfillment === "shipping" && shippingAddress.length < 8)) {
      checkoutForm.reportValidity();
      if (fulfillment === "shipping" && shippingAddress.length < 8 && chkError) {
        chkError.textContent = "Please enter your full street address, city, state, and ZIP for shipping.";
        chkError.style.display = "block";
      }
      return;
    }

    let singlePersText = "";
    let singlePersFont = "";
    if (checkoutMode === "single" && chkPersonalizationGroup && chkPersonalizationGroup.style.display !== "none" && chkPersonalizationMode?.value === "yes") {
      singlePersText = chkPersonalizationText ? chkPersonalizationText.value.trim() : "";
      singlePersFont = chkPersonalizationFont ? chkPersonalizationFont.value.trim() : "";
      if (!singlePersText) {
        if (chkError) {
          chkError.textContent = "Please enter the name or phrase you would like personalized.";
          chkError.style.display = "block";
        }
        chkPersonalizationText?.focus();
        return;
      }
    }

    if (chkSubmitBtn) {
      chkSubmitBtn.disabled = true;
      chkSubmitBtn.textContent = "Preparing Secure Checkout...";
    }

    const payload = checkoutMode === "cart"
      ? {
        items: cartEntriesNow.map((entry) => ({
          productId: entry.product.id,
          variantName: entry.variantName || "",
          personalizationText: entry.personalizationText || "",
          personalizationFont: entry.personalizationFont || "",
          qty: entry.qty
        })),
        customer: name,
        email,
        phone,
        fulfillment,
        shippingAddress,
        notes,
        website
      }
      : {
        productId: activeCheckoutProduct.id,
        variantName: chkVariant && chkVariantGroup?.style.display !== "none" ? (chkVariant.value || "").trim() : "",
        personalizationText: singlePersText,
        personalizationFont: singlePersFont,
        customer: name,
        email,
        phone,
        qty: Math.min(parseInt(chkQty?.max || "20", 10) || 20, Math.max(1, parseInt(chkQty?.value || "1", 10) || 1)),
        fulfillment,
        shippingAddress,
        notes,
        website
      };

    try {
      const resp = await fetch(`${API_BASE}/api/public/creations/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok || !data.checkoutUrl) {
        throw new Error(data.error || "Unable to start secure checkout right now.");
      }
      if (checkoutMode === "cart") {
        clearCart();
      }
      window.location.href = data.checkoutUrl;
    } catch (err) {
      if (chkError) {
        chkError.textContent = err.message || "Unable to start secure checkout right now.";
        chkError.style.display = "block";
      }
      if (chkSubmitBtn) {
        chkSubmitBtn.disabled = false;
        chkSubmitBtn.textContent = "Continue to Secure Payment →";
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (checkoutModal?.classList.contains("open")) closeCheckoutModal();
      if (cartDrawer?.classList.contains("open")) closeCartDrawer();
      if (productModal?.classList.contains("open")) closeProductModal();
      if (mobileNav?.classList.contains("open")) toggleMobileMenu(false);
    }
  });

  /* ------------------------------------------------------------------
     7. Custom Order & Inquiry Form Handling (Live Timeless Centurion + Mailto Fallback)
     ------------------------------------------------------------------ */
  let lastCompiledSummary = "";

  inquiryForm?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("inqName").value.trim();
    const email = document.getElementById("inqEmail").value.trim();
    const phone = document.getElementById("inqPhone")?.value.trim() || "";
    const category = document.getElementById("inqCategory").value;
    const timeline = document.getElementById("inqTimeline").value.trim() || "Flexible";
    const budget = document.getElementById("inqBudget")?.value.trim() || "";
    const item = document.getElementById("inqItem").value.trim() || "Custom Request";
    const details = document.getElementById("inqDetails").value.trim();
    const website = document.getElementById("inqWebsite")?.value.trim() || "";

    if (!name || !email || !details) {
      inquiryForm.reportValidity();
      return;
    }

    lastCompiledSummary = [
      `Name: ${name}`,
      `Email: ${email}`,
      phone ? `Phone: ${phone}` : null,
      `Category: ${category}`,
      `Item / Idea: ${item}`,
      budget ? `Estimated Budget: ${budget}` : null,
      `Needed By: ${timeline}`,
      "",
      "Details:",
      details
    ].filter((x) => x !== null).join("\n");

    inquirySummaryText.textContent = lastCompiledSummary;
    const subject = encodeURIComponent(`Legacy Creations Inquiry — ${item}`);
    const body = encodeURIComponent(lastCompiledSummary);
    mailtoDraftBtn.href = `mailto:${liveConfig.contactEmail}?subject=${subject}&body=${body}`;

    if (inqSubmitBtn) {
      inqSubmitBtn.disabled = true;
      inqSubmitBtn.textContent = "Sending Inquiry…";
    }

    try {
      const res = await fetch(`${API_BASE}/api/public/creations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          itemType: item || category,
          budget,
          neededBy: timeline,
          details: `[${category}] ${details}`,
          source: "legacy-creations",
          website
        })
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        const ref = json.id ? ` (Ref: ${String(json.id).slice(0, 8).toUpperCase()})` : "";
        if (inquirySuccessTitle) inquirySuccessTitle.textContent = "Request Received!";
        if (inquiryLiveNote) {
          inquiryLiveNote.textContent = `Thank you, ${name}! Your custom design request was sent directly to our studio desk${ref}. We will reply within 1–2 business days.`;
        }
      } else {
        throw new Error(json.error || "Offline fallback");
      }
    } catch {
      if (inquirySuccessTitle) inquirySuccessTitle.textContent = "Inquiry Draft Ready!";
      if (inquiryLiveNote) {
        inquiryLiveNote.textContent = "Click Open in Email App below (or Copy Inquiry Text) to finish sending your request.";
      }
    } finally {
      if (inqSubmitBtn) {
        inqSubmitBtn.disabled = false;
        inqSubmitBtn.textContent = "Send Inquiry";
      }
      inquiryForm.style.display = "none";
      inquirySuccess.classList.add("visible");
    }
  });

  copyInquiryBtn?.addEventListener("click", async () => {
    if (!lastCompiledSummary) return;
    try {
      await navigator.clipboard.writeText(lastCompiledSummary);
      const original = copyInquiryBtn.textContent;
      copyInquiryBtn.textContent = "Copied!";
      setTimeout(() => { copyInquiryBtn.textContent = original; }, 2000);
    } catch {
      copyInquiryBtn.textContent = "Select & Copy Above";
    }
  });

  resetInquiryBtn?.addEventListener("click", () => {
    inquiryForm.reset();
    inquiryForm.style.display = "block";
    inquirySuccess.classList.remove("visible");
  });

  /* ------------------------------------------------------------------
     8. Mobile Navigation & Scroll Polish
     ------------------------------------------------------------------ */
  function toggleMobileMenu(open) {
    if (!mobileNav) return;
    mobileNav.classList.toggle("open", open);
    mobileNav.setAttribute("aria-hidden", String(!open));
    mobileMenuOpen?.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  mobileMenuOpen?.addEventListener("click", () => toggleMobileMenu(true));
  mobileMenuClose?.addEventListener("click", () => toggleMobileMenu(false));
  mobileNav?.addEventListener("click", (e) => {
    if (e.target === mobileNav || e.target.closest("a")) toggleMobileMenu(false);
  });

  window.addEventListener("scroll", () => {
    siteHeader?.classList.toggle("scrolled", window.scrollY > 24);
  }, { passive: true });

  /* ------------------------------------------------------------------
     9. Subtle Scroll-Reveal Animations
     ------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }
});
