/**
 * Legacy Creations — Interactive Storefront & Catalog Logic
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
  const inquirySuccess = document.getElementById("inquirySuccess");
  const inquirySummaryText = document.getElementById("inquirySummaryText");
  const mailtoDraftBtn = document.getElementById("mailtoDraftBtn");
  const copyInquiryBtn = document.getElementById("copyInquiryBtn");
  const resetInquiryBtn = document.getElementById("resetInquiryBtn");

  // Mobile nav elements
  const mobileNav = document.getElementById("mobileNav");
  const mobileMenuOpen = document.getElementById("mobileMenuOpen");
  const mobileMenuClose = document.getElementById("mobileMenuClose");
  const siteHeader = document.getElementById("siteHeader");

  let activeProduct = null;

  /* ------------------------------------------------------------------
     1. Populate Site Config Copy & Contact Links
     ------------------------------------------------------------------ */
  const announcementText = document.getElementById("announcementText");
  const directEmailLink = document.getElementById("directEmailLink");
  const footerTagline = document.getElementById("footerTagline");
  const footerLocation = document.getElementById("footerLocation");
  const currentYear = document.getElementById("currentYear");

  if (announcementText) announcementText.textContent = SITE_CONFIG.announcement;
  if (directEmailLink) {
    directEmailLink.textContent = SITE_CONFIG.contactEmail;
    directEmailLink.href = `mailto:${SITE_CONFIG.contactEmail}`;
  }
  if (footerTagline) footerTagline.textContent = SITE_CONFIG.tagline;
  if (footerLocation) footerLocation.textContent = SITE_CONFIG.location;
  if (currentYear) currentYear.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     2. Icon Helper for Shop & Social Links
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

  /* ------------------------------------------------------------------
     3. Render Hero Quick Links, Shop Hub & Footer Links
     ------------------------------------------------------------------ */
  SITE_CONFIG.shopLinks.forEach((link) => {
    // Hero pill
    if (heroQuickLinks) {
      const pill = document.createElement("a");
      pill.href = link.url;
      pill.target = "_blank";
      pill.rel = "noopener noreferrer";
      pill.className = "quick-pill";
      pill.innerHTML = `${link.name} <span aria-hidden="true">&nearr;</span>`;
      heroQuickLinks.appendChild(pill);
    }

    // Shop Hub Card
    if (shopLinksGrid) {
      const card = document.createElement("a");
      card.href = link.url;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      card.className = "shop-link-card";
      card.innerHTML = `
        <div class="shop-link-top">
          <div class="shop-icon-circle">${getShopIconSvg(link.icon)}</div>
          <span class="shop-badge">${link.badge}</span>
        </div>
        <h3>${link.name}</h3>
        <span class="shop-handle">${link.handle}</span>
        <p>${link.description}</p>
        <span class="shop-visit">Visit ${link.name} <span aria-hidden="true">&rarr;</span></span>
      `;
      shopLinksGrid.appendChild(card);
    }

    // Footer Link
    if (footerShopLinks) {
      const li = document.createElement("li");
      li.innerHTML = `<a href="${link.url}" target="_blank" rel="noopener noreferrer">${link.name} (${link.handle})</a>`;
      footerShopLinks.appendChild(li);
    }
  });

  if (footerShopLinks) {
    const emailLi = document.createElement("li");
    emailLi.innerHTML = `<a href="mailto:${SITE_CONFIG.contactEmail}">${SITE_CONFIG.contactEmail}</a>`;
    footerShopLinks.appendChild(emailLi);
  }

  /* ------------------------------------------------------------------
     4. Render Product Catalog & Filtering
     ------------------------------------------------------------------ */
  function renderCatalog(filter = "all") {
    if (!catalogGrid) return;
    catalogGrid.innerHTML = "";

    const items = filter === "all"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === filter);

    items.forEach((product) => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <div class="product-image-wrap" data-open-modal="${product.id}">
          <img src="${product.image}" alt="${product.title}" loading="lazy" />
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        </div>
        <div class="product-info">
          <div class="product-meta-row">
            <span class="product-cat">${product.categoryLabel}</span>
            <span class="product-price">${product.price}</span>
          </div>
          <h3 data-open-modal="${product.id}">${product.title}</h3>
          <p>${product.shortDesc}</p>
          <div class="product-actions">
            <button type="button" class="btn btn-secondary" data-open-modal="${product.id}">Details</button>
            <button type="button" class="btn btn-primary" data-inquire-id="${product.id}">Inquire</button>
          </div>
        </div>
      `;
      catalogGrid.appendChild(card);
    });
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

  // Pillar collection cards jump straight to filtered catalog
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

  renderCatalog("all");

  /* ------------------------------------------------------------------
     5. Render Local Markets Schedule
     ------------------------------------------------------------------ */
  if (marketsList) {
    MARKETS.forEach((m) => {
      const el = document.createElement("article");
      el.className = "market-card";
      el.innerHTML = `
        <div class="market-date-row">
          <span class="market-date">${m.date}</span>
          <span class="market-day">${m.day}</span>
        </div>
        <h3>${m.title}</h3>
        <span class="market-location">${m.location}</span>
        <p>${m.note}</p>
      `;
      marketsList.appendChild(el);
    });
  }

  /* ------------------------------------------------------------------
     6. Quick-View Product Modal & Inquiry Pre-fill
     ------------------------------------------------------------------ */
  function openProductModal(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product || !productModal) return;

    activeProduct = product;
    modalImage.src = product.image;
    modalImage.alt = product.title;
    modalCategory.textContent = product.categoryLabel;
    modalTitle.textContent = product.title;
    modalPrice.textContent = product.price;
    modalDetails.textContent = product.details;
    modalMaterials.textContent = product.materials;
    modalAvailability.textContent = product.availability;

    if (product.shopUrl) {
      modalShopBtn.style.display = "inline-flex";
      modalShopBtn.href = product.shopUrl;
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
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    closeProductModal();

    // Ensure form is visible if user already submitted earlier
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
     7. Custom Order & Inquiry Form Handling
     ------------------------------------------------------------------ */
  let lastCompiledSummary = "";

  inquiryForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("inqName").value.trim();
    const email = document.getElementById("inqEmail").value.trim();
    const category = document.getElementById("inqCategory").value;
    const timeline = document.getElementById("inqTimeline").value.trim() || "Flexible";
    const item = document.getElementById("inqItem").value.trim() || "Custom Request";
    const details = document.getElementById("inqDetails").value.trim();

    if (!name || !email || !details) {
      inquiryForm.reportValidity();
      return;
    }

    lastCompiledSummary = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Category: ${category}`,
      `Item / Idea: ${item}`,
      `Needed By: ${timeline}`,
      ``,
      `Details:`,
      details
    ].join("\n");

    inquirySummaryText.textContent = lastCompiledSummary;

    const subject = encodeURIComponent(`Legacy Creations Inquiry — ${item}`);
    const body = encodeURIComponent(lastCompiledSummary);
    mailtoDraftBtn.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${subject}&body=${body}`;

    inquiryForm.style.display = "none";
    inquirySuccess.classList.add("visible");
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
