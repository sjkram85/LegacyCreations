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
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalDetails = document.getElementById("modalDetails");
  const modalMaterials = document.getElementById("modalMaterials");
  const modalAvailability = document.getElementById("modalAvailability");
  const modalBuyBtn = document.getElementById("modalBuyBtn");
  const modalInquireBtn = document.getElementById("modalInquireBtn");
  const modalShopBtn = document.getElementById("modalShopBtn");

  // Checkout modal elements
  const checkoutModal = document.getElementById("checkoutModal");
  const chkClose = document.getElementById("chkClose");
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
  let activeFilter = "all";
  let activeProduct = null;
  let activeCheckoutProduct = null;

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

  /* ------------------------------------------------------------------
     1. Populate Site Config Copy & Contact Links
     ------------------------------------------------------------------ */
  function getShopIconSvg(type) {
    const icons = {
      bag: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
      instagram: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`,
      facebook: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
      pin: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 0-3.55 19.35c-.06-.82-.11-2.08.02-2.98l.89-3.77s-.22-.45-.22-1.12c0-1.05.61-1.83 1.37-1.83.64 0 .95.48.95 1.06 0 .65-.41 1.62-.63 2.52-.18.75.38 1.37 1.12 1.37 1.34 0 2.38-1.42 2.38-3.46 0-1.81-1.3-3.08-3.16-3.08-2.15 0-3.41 1.61-3.41 3.28 0 .65.25 1.35.56 1.73.06.07.07.14.05.22l-.21.85c-.03.14-.11.17-.25.1-.94-.44-1.53-1.81-1.53-2.91 0-2.37 1.72-4.55 4.97-4.55 2.61 0 4.64 1.86 4.64 4.35 0 2.59-1.64 4.68-3.91 4.68-.76 0-1.48-.4-1.73-.87l-.47 1.8c-.17.66-.63 1.48-.94 1.98A10 10 0 1 0 12 2Z"/></svg>`
    };
    return icons[type] || icons.bag;
  }

  function renderHeaderAndStory() {
    const announcementText = document.getElementById("announcementText");
    const directEmailLink = document.getElementById("directEmailLink");
    const footerTagline = document.getElementById("footerTagline");
    const footerLocation = document.getElementById("footerLocation");
    const currentYear = document.getElementById("currentYear");
    const heroHeading = document.getElementById("heroHeading");
    const heroLead = document.getElementById("heroLead");
    const heroFloatingTitle = document.getElementById("heroFloatingTitle");
    const heroFloatingText = document.getElementById("heroFloatingText");
    const storyHeading = document.getElementById("storyHeading");
    const storyP1 = document.getElementById("storyParagraph1");
    const storyP2 = document.getElementById("storyParagraph2");

    if (announcementText && liveConfig.announcement) announcementText.textContent = liveConfig.announcement;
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
    if (storyHeading && liveConfig.storyHeading) storyHeading.textContent = liveConfig.storyHeading;
    if (storyP1 && liveConfig.storyParagraph1) storyP1.textContent = liveConfig.storyParagraph1;
    if (storyP2 && liveConfig.storyParagraph2) storyP2.textContent = liveConfig.storyParagraph2;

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

  function renderLinks() {
    if (heroQuickLinks) {
      heroQuickLinks.innerHTML = '<span class="hero-quick-links-label">Also Find Us On</span>';
    }
    if (shopLinksGrid) shopLinksGrid.innerHTML = "";
    if (footerShopLinks) footerShopLinks.innerHTML = "";

    const links = Array.isArray(liveConfig.shopLinks) ? liveConfig.shopLinks : [];
    links.forEach((link) => {
      const href = safeUrl(link.url, "https://legacycomputingservices.com");
      if (heroQuickLinks) {
        const pill = document.createElement("a");
        pill.href = href;
        pill.target = "_blank";
        pill.rel = "noopener noreferrer";
        pill.className = "quick-pill";
        pill.innerHTML = `${escHtml(link.name)} <span aria-hidden="true">&nearr;</span>`;
        heroQuickLinks.appendChild(pill);
      }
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
      if (footerShopLinks) {
        const li = document.createElement("li");
        li.innerHTML = `<a href="${escHtml(href)}" target="_blank" rel="noopener noreferrer">${escHtml(link.name)} (${escHtml(link.handle)})</a>`;
        footerShopLinks.appendChild(li);
      }
    });

    if (footerShopLinks && liveConfig.contactEmail) {
      const emailLi = document.createElement("li");
      emailLi.innerHTML = `<a href="mailto:${escHtml(liveConfig.contactEmail)}">${escHtml(liveConfig.contactEmail)}</a>`;
      footerShopLinks.appendChild(emailLi);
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

      card.innerHTML = `
        <div class="product-image-wrap" data-open-modal="${escHtml(product.id)}">
          <img src="${escHtml(safeUrl(product.image, "assets/images/crafts-feature.jpg"))}" alt="${escHtml(product.title)}" loading="lazy" />
          ${badgeHtml}
        </div>
        <div class="product-info">
          <div class="product-meta-row">
            <span class="product-cat">${escHtml(product.categoryLabel)}</span>
            <span class="product-price">${escHtml(product.price)}</span>
          </div>
          <h3 data-open-modal="${escHtml(product.id)}">${escHtml(product.title)}</h3>
          <p>${escHtml(product.shortDesc)}</p>
          ${variantsSummary}
          <div class="product-actions">
            <button type="button" class="btn btn-secondary" data-open-modal="${escHtml(product.id)}">Details</button>
            ${getPaymentsConfig().onlineCheckoutEnabled && !isSoldOut && parseFixedPrice(product.price) !== null
              ? `<button type="button" class="btn btn-primary" data-buy-id="${escHtml(product.id)}">Buy Now</button>`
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
    renderHeaderAndStory();
    renderLinks();
    renderCatalog(activeFilter);
    renderMarkets();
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

  collectionCards.forEach((card) => {
    const jump = () => {
      const targetFilter = card.dataset.jumpFilter;
      setActiveFilter(targetFilter);
      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
    };
    card.addEventListener("click", jump);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        jump();
      }
    });
  });

  // Initial local render, then hydrate live from Timeless Centurion Cloud CMS
  renderHeaderAndStory();
  renderLinks();
  renderCatalog("all");
  renderMarkets();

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
  function openProductModal(productId) {
    const product = liveProducts.find((p) => p.id === productId);
    if (!product || !productModal) return;

    const variants = getProductVariants(product);
    const soldOut = isProductSoldOut(product);

    activeProduct = product;
    modalImage.src = safeUrl(product.image, "assets/images/crafts-feature.jpg");
    modalImage.alt = product.title || "";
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

    if (modalBuyBtn) {
      const canBuy = getPaymentsConfig().onlineCheckoutEnabled && !soldOut && parseFixedPrice(product.price) !== null;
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
    modalClose.focus();
  }

  function closeProductModal() {
    if (!productModal) return;
    productModal.classList.remove("open");
    productModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeProduct = null;
  }

  function updateCheckoutSummary() {
    if (!activeCheckoutProduct) return;
    const pay = getPaymentsConfig();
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
    let qtyVal = Math.min(maxQty, Math.max(1, parseInt(chkQty?.value || "1", 10) || 1));
    if (chkQty && Number(chkQty.value || 1) !== qtyVal) {
      chkQty.value = String(qtyVal);
    }
    const fulfillment = chkFulfillment?.value === "shipping" ? "shipping" : "pickup";

    if (chkAddressGroup) {
      chkAddressGroup.style.display = fulfillment === "shipping" ? "flex" : "none";
    }
    if (chkAddress) {
      chkAddress.required = fulfillment === "shipping";
    }

    const subtotal = Math.round(unitPrice * qtyVal * 100) / 100;
    const shipInfo = resolveProductShipping(activeCheckoutProduct, pay, subtotal);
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

  function openCheckoutModal(productId) {
    const product = liveProducts.find((p) => p.id === productId);
    if (!product || !checkoutModal) return;
    const unitPrice = parseFixedPrice(product.price);
    if (unitPrice === null || isProductSoldOut(product)) {
      prefillInquiryForProduct(productId);
      return;
    }

    closeProductModal();
    activeCheckoutProduct = product;
    const pay = getPaymentsConfig();
    const shipInfo = resolveProductShipping(product, pay, unitPrice);
    const variants = getProductVariants(product);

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
        const firstInStock = variants.find((v) => v.qty > 0);
        if (firstInStock) chkVariant.value = firstInStock.name;
        chkVariant.required = true;
        chkVariantGroup.style.display = "flex";
      } else {
        chkVariant.required = false;
        chkVariantGroup.style.display = "none";
      }
    }
    if (chkQty) chkQty.value = "1";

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

    if (chkFulfillment) {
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

  catalogGrid?.addEventListener("click", (e) => {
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

  modalClose?.addEventListener("click", closeProductModal);
  productModal?.addEventListener("click", (e) => {
    if (e.target === productModal) closeProductModal();
  });
  modalBuyBtn?.addEventListener("click", () => {
    if (activeProduct) openCheckoutModal(activeProduct.id);
  });
  modalInquireBtn?.addEventListener("click", () => {
    if (activeProduct) prefillInquiryForProduct(activeProduct.id);
  });

  chkClose?.addEventListener("click", closeCheckoutModal);
  checkoutModal?.addEventListener("click", (e) => {
    if (e.target === checkoutModal) closeCheckoutModal();
  });
  chkQty?.addEventListener("input", updateCheckoutSummary);
  chkVariant?.addEventListener("change", updateCheckoutSummary);
  chkFulfillment?.addEventListener("change", updateCheckoutSummary);

  checkoutForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!activeCheckoutProduct) return;
    if (chkError) {
      chkError.style.display = "none";
      chkError.textContent = "";
    }

    const name = chkName?.value.trim() || "";
    const email = chkEmail?.value.trim() || "";
    const phone = chkPhone?.value.trim() || "";
    const variantName = chkVariant && chkVariantGroup?.style.display !== "none" ? (chkVariant.value || "").trim() : "";
    const fulfillment = chkFulfillment?.value === "shipping" ? "shipping" : "pickup";
    const shippingAddress = chkAddress?.value.trim() || "";
    const maxAllowed = parseInt(chkQty?.max || "20", 10) || 20;
    const qty = Math.min(maxAllowed, Math.max(1, parseInt(chkQty?.value || "1", 10) || 1));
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

    if (chkSubmitBtn) {
      chkSubmitBtn.disabled = true;
      chkSubmitBtn.textContent = "Preparing Secure Checkout...";
    }

    try {
      const resp = await fetch(`${API_BASE}/api/public/creations/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: activeCheckoutProduct.id,
          variantName,
          customer: name,
          email,
          phone,
          qty,
          fulfillment,
          shippingAddress,
          notes,
          website
        })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok || !data.checkoutUrl) {
        throw new Error(data.error || "Unable to start secure checkout right now.");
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
