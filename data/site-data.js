/**
 * Legacy Creations — Easy-to-Edit Store Content
 * Update your shop links, catalog pieces, and market schedule here
 * without having to touch any HTML or layout code.
 */

const SITE_CONFIG = {
  apiBase: "https://timeless.legacycomputingservices.com",
  brandName: "Legacy Creations",
  tagline: "Handcrafted Arts, Crafts & Boutique Apparel Made to Be Treasured",
  announcement: "Handmade in small batches • Custom orders & personalized gifts now open",
  contactEmail: "caroline@legacycreations.art",
  location: "Bel Air, Maryland • Local pickup & nationwide shipping",
  payments: {
    onlineCheckoutEnabled: true,
    venmoHandle: "@LegacyBrands",
    venmoUrl: "https://venmo.com/u/LegacyBrands",
    localPickupEnabled: true,
    localPickupLabel: "Local Pickup (Bel Air, MD) — Free",
    shippingEnabled: true,
    flatShippingRate: 8,
    freeShippingOver: 75,
    taxEnabled: false,
    taxRatePercent: 6
  },
  shopLinks: [
    {
      name: "Etsy Shop",
      handle: "Shop Ready-to-Ship Pieces",
      description: "Browse available handmade crafts, seasonal drops, and ready-to-ship boutique apparel.",
      url: "https://www.etsy.com",
      badge: "Online Store",
      icon: "bag"
    },
    {
      name: "Instagram",
      handle: "@legacycreationsbyck",
      description: "Behind-the-scenes studio peeks, new fabric arrivals, and first dibs on one-of-a-kind drops.",
      url: "https://www.instagram.com/legacycreationsbyck",
      badge: "New Drops",
      icon: "instagram"
    },
    {
      name: "Facebook",
      handle: "Legacy Creations Boutique",
      description: "Join our community for live previews, seasonal giveaways, and local market announcements.",
      url: "https://www.facebook.com/profile.php?id=61597012825066",
      badge: "Community",
      icon: "facebook"
    },
    {
      name: "Pinterest",
      handle: "Lookbook & Inspiration",
      description: "Explore past custom commissions, styling ideas, and handmade heirloom gift inspiration.",
      url: "https://www.pinterest.com",
      badge: "Inspiration",
      icon: "pin"
    }
  ]
};

const PRODUCTS = [
  {
    id: "botanical-crewneck",
    title: "Wildflower Embroidered Crewneck",
    category: "clothing",
    categoryLabel: "Clothing & Apparel",
    price: "$54",
    badge: "Bestseller",
    image: "assets/images/clothing-feature.jpg",
    shortDesc: "Cozy brushed-cotton oatmeal sweatshirt featuring hand-stitched botanical flora.",
    details: "Soft midweight cotton-blend fleece finished with original botanical embroidery in warm terracotta and antique gold thread. Relaxed unisex fit; pre-shrunk for everyday comfort.",
    materials: "80% Ring-spun Cotton, 20% Polyester • Sizes XS–2XL",
    availability: "Made to Order (5–7 business days)",
    shopUrl: "https://www.etsy.com"
  },
  {
    id: "pressed-floral-frame",
    title: "Heirloom Pressed Botanical Frame",
    category: "crafts",
    categoryLabel: "Arts & Crafts",
    price: "$42",
    badge: "One of a Kind",
    image: "assets/images/crafts-feature.jpg",
    shortDesc: "Real hand-pressed meadow florals arranged between vintage-inspired brass glass.",
    details: "Each botanical arrangement is carefully gathered, dried, and composed by hand so no two pieces are ever identical. Ideal for gallery walls, nurseries, or heartfelt housewarming gifts.",
    materials: "Pressed Real Botanicals, Antique Brass Frame • 8\" × 10\"",
    availability: "Ready to Ship",
    shopUrl: "https://www.etsy.com"
  },
  {
    id: "terracotta-linen-tunic",
    title: "Sunlit Terracotta Linen Tunic",
    category: "clothing",
    categoryLabel: "Clothing & Apparel",
    price: "$68",
    badge: "Small Batch",
    image: "assets/images/clothing-feature.jpg",
    shortDesc: "Breathable washed-linen boutique tunic with wooden buttons and relaxed drape.",
    details: "Curated and finished with subtle artisan detailing along the cuffs and collar. Effortlessly transitions from weekend farmers markets to cozy layered autumn evenings.",
    materials: "100% Washed European Linen • Sizes S–XL",
    availability: "Limited Small Batch",
    shopUrl: "https://www.etsy.com"
  },
  {
    id: "floral-wood-board",
    title: "Pyrography Botanical Serving Board",
    category: "crafts",
    categoryLabel: "Arts & Crafts",
    price: "$58",
    badge: "Hand-Burned",
    image: "assets/images/crafts-feature.jpg",
    shortDesc: "Hand-burned floral vine motif on solid walnut, sealed with food-safe beeswax.",
    details: "Freehand wood-burned leaf and blossom artwork makes this serving board equally suited for charcuterie nights or kitchen counter display. Can be personalized with a family name on request.",
    materials: "Solid American Walnut, Organic Beeswax Finish • 16\" × 9\"",
    availability: "Made to Order (7–10 days)",
    shopUrl: "https://www.etsy.com"
  },
  {
    id: "monogram-gift-bundle",
    title: "Custom Monogram Heirloom Gift Set",
    category: "custom",
    categoryLabel: "Custom & Gifts",
    price: "From $48",
    badge: "Personalized",
    image: "assets/images/custom-feature.jpg",
    shortDesc: "Hand-stitched monogrammed linen pouch, brass charm, and gift-ready botanical wrap.",
    details: "Thoughtfully tailored for bridal parties, birthdays, anniversaries, or new-home celebrations. Choose your initials, thread palette, and handwritten gift note.",
    materials: "Natural Linen, Cotton Embroidery Floss, Silk Ribbon",
    availability: "Custom Commission",
    shopUrl: ""
  },
  {
    id: "artisan-tote-candle-duo",
    title: "Atelier Canvas Tote & Soy Candle Duo",
    category: "crafts",
    categoryLabel: "Arts & Crafts",
    price: "$46",
    badge: "Studio Favorite",
    image: "assets/images/hero-atelier.jpg",
    shortDesc: "Heavyweight botanical-printed market tote paired with a warm amber & fig candle.",
    details: "Carry your weekend finds in a durable hand-printed canvas tote, paired with our hand-poured stoneware soy candle scented with cedarwood, golden honey, and wild fig.",
    materials: "12oz Organic Cotton Canvas • 8oz Hand-Poured Soy Wax",
    availability: "Ready to Ship",
    shopUrl: "https://www.etsy.com"
  }
];

const MARKETS = [
  {
    date: "Dec 6",
    day: "Saturday • 9 AM – 3 PM",
    title: "Winter Makers & Holiday Craft Market",
    location: "Downtown Pavilion • Booth #14",
    note: "Full apparel rack, holiday gift sets & live custom gift wrapping"
  },
  {
    date: "Dec 14",
    day: "Sunday • 10 AM – 4 PM",
    title: "Artisan Boutique Pop-Up",
    location: "Heritage Barn Marketplace",
    note: "One-of-a-kind pressed florals, knitwear & ready-to-gift bundles"
  },
  {
    date: "Jan 18",
    day: "Saturday • 10 AM – 2 PM",
    title: "Cozy Winter Studio Open House",
    location: "Local Community Market Hall",
    note: "Preview spring textiles and book custom commissions in person"
  }
];
