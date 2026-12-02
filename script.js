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
  const modalInquireBtn = document.getElementById("modalInquireBtn");
  const modalShopBtn = document.getElementById("modalShopBtn");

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
      const isSoldOut = Boolean(product.soldOut);
      card.className = `product-card${isSoldOut ? " is-sold-out" : ""}`;
      const badgeHtml = isSoldOut
        ? `<span class="product-badge sold-out">Sold Out</span>`
        : (product.badge ? `<span class="product-badge">${escHtml(product.badge)}</span>` : "");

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
          <div class="product-actions">
            <button type="button" class="btn btn-secondary" data-open-modal="${escHtml(product.id)}">Details</button>
            <button type="button" class="btn btn-primary" data-inquire-id="${escHtml(product.id)}">${isSoldOut ? "Request Similar" : "Inquire"}</button>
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

    activeProduct = product;
    modalImage.src = safeUrl(product.image, "assets/images/crafts-feature.jpg");
    modalImage.alt = product.title || "";
    modalCategory.textContent = product.categoryLabel || "";
    modalTitle.textContent = product.title || "";
    modalPrice.textContent = product.soldOut ? `${product.price} • Sold Out` : (product.price || "");
    modalDetails.textContent = product.details || product.shortDesc || "";
    modalMaterials.textContent = product.materials || "Handmade in small batches";
    modalAvailability.textContent = product.soldOut ? "Sold Out (Custom recreation available)" : (product.availability || "Made to Order");

    if (product.shopUrl && !product.soldOut) {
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
  modalInquireBtn?.addEventListener("click", () => {
    if (activeProduct) prefillInquiryForProduct(activeProduct.id);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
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
