/**
 * Run this once from the browser console to seed sample products:
 * import { seedProducts } from './lib/seedProducts'; seedProducts();
 * Or call it from an admin button.
 */
import { addDoc, collection, getDocs, query, limit, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

const SAMPLE_PRODUCTS = [
  {
    name: "Royal Obsidian Chronograph",
    description: "A masterpiece of horology featuring a Swiss automatic movement, sapphire crystal glass, and an obsidian-toned dial with gold indices. Water-resistant to 100 meters.",
    category: "Watches",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
      "https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=600&q=80",
    ],
    videos: [],
    price: 45000,
    originalPrice: 60000,
    stock: 8,
    rating: 4.8,
    reviewCount: 124,
    razorpayLink: "",
    tags: ["Swiss", "Automatic", "Luxury", "Limited"],
    trending: true,
    isNew: false,
  },
  {
    name: "Sansa Gold Leaf Necklace",
    description: "Handcrafted 22K gold necklace with delicate leaf-shaped pendants. Each piece is unique and comes with a certificate of authenticity and velvet gift box.",
    category: "Jewelry",
    images: [
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80",
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80",
    ],
    videos: [],
    price: 28000,
    originalPrice: 35000,
    stock: 12,
    rating: 4.9,
    reviewCount: 87,
    razorpayLink: "",
    tags: ["Gold", "Handcrafted", "22K", "Gift"],
    trending: true,
    isNew: true,
  },
  {
    name: "Luxora Midnight Tote",
    description: "Genuine Italian leather tote in midnight black. Spacious interior with suede lining, gold-toned hardware, and adjustable shoulder strap. Perfect for the modern professional.",
    category: "Bags",
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80",
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80",
    ],
    videos: [],
    price: 18500,
    originalPrice: 22000,
    stock: 5,
    rating: 4.7,
    reviewCount: 53,
    razorpayLink: "",
    tags: ["Leather", "Italian", "Tote", "Professional"],
    trending: false,
    isNew: true,
  },
  {
    name: "Eclipse Diamond Bracelet",
    description: "Sterling silver bracelet set with lab-grown diamonds in a celestial eclipse pattern. Adjustable fit, hypoallergenic, and comes in a premium Luxora gift box.",
    category: "Jewelry",
    images: [
      "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=600&q=80",
    ],
    videos: [],
    price: 12000,
    originalPrice: undefined,
    stock: 20,
    rating: 4.6,
    reviewCount: 201,
    razorpayLink: "",
    tags: ["Diamond", "Silver", "Celestial"],
    trending: true,
    isNew: false,
  },
  {
    name: "Aurum Silk Scarf",
    description: "100% pure silk scarf with hand-painted gold motifs inspired by Mughal artistry. Lightweight, lustrous, and an eternal fashion statement.",
    category: "Accessories",
    images: [
      "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&q=80",
    ],
    videos: [],
    price: 6500,
    originalPrice: 8000,
    stock: 30,
    rating: 4.5,
    reviewCount: 68,
    razorpayLink: "",
    tags: ["Silk", "Mughal", "Scarf", "Pure"],
    trending: false,
    isNew: true,
  },
  {
    name: "Velvet Noir Blazer",
    description: "Premium velvet blazer in deep noir, tailored for a sharp silhouette. Features satin lapels, two-button closure, and a fully lined interior. Available in select sizes.",
    category: "Clothing",
    images: [
      "https://images.unsplash.com/photo-1507680434567-5739c80be1ac?w=600&q=80",
    ],
    videos: [],
    price: 15000,
    originalPrice: 18500,
    stock: 7,
    rating: 4.8,
    reviewCount: 42,
    razorpayLink: "",
    tags: ["Velvet", "Blazer", "Tailored", "Premium"],
    trending: true,
    isNew: true,
  },
  {
    name: "Heritage Oud Cologne",
    description: "A rare blend of aged oud, amber, and sandalwood. This 50ml Eau de Parfum is long-lasting (12+ hours) and comes in a hand-blown crystal bottle.",
    category: "Accessories",
    images: [
      "https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&q=80",
    ],
    videos: [],
    price: 9800,
    originalPrice: undefined,
    stock: 15,
    rating: 4.9,
    reviewCount: 156,
    razorpayLink: "",
    tags: ["Oud", "Perfume", "Crystal", "Rare"],
    trending: true,
    isNew: false,
  },
  {
    name: "Glacier Minimalist Watch",
    description: "Ultra-thin Japanese quartz movement with a glacier-white ceramic case and brushed titanium bracelet. A statement of understated elegance.",
    category: "Watches",
    images: [
      "https://images.unsplash.com/photo-1542496658-e33a6d0d8d27?w=600&q=80",
    ],
    videos: [],
    price: 22000,
    originalPrice: 28000,
    stock: 10,
    rating: 4.6,
    reviewCount: 89,
    razorpayLink: "",
    tags: ["Ceramic", "Titanium", "Japanese", "Minimalist"],
    trending: false,
    isNew: true,
  },
];

export async function seedProducts() {
  const snap = await getDocs(query(collection(db, "products"), limit(1)));
  if (!snap.empty) {
    console.log("Products already seeded.");
    return;
  }
  for (const product of SAMPLE_PRODUCTS) {
    await addDoc(collection(db, "products"), {
      ...product,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  console.log("Sample products seeded successfully!");
}
