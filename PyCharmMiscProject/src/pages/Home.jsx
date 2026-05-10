
import React, { useState, useEffect } from "react";
import ProductCard from "../components/ProductCard";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const HERO_BG =
  "https://media.base44.com/images/public/69f5c409b42f7f53fe1f038d/cb4492963_generated_20cab939.png";

const LOGO =
  "https://media.base44.com/images/public/69f5c409b42f7f53fe1f038d/61496275f_ImageApr30202609_27_42PM.png";

const CATEGORIES = [
  "All",
  "Brand New",
  "Pre-Owned",
  "iPhone 16 Series",
  "iPhone 15 Series",
  "iPhone 14 Series",
  "iPhone 13 Series",
  "iPhone 12 Series",
  "iPhone 11 Series",
];

const localProducts = [
  {
    id: 1,
    name: "iPhone 11 64GB",
    category: "iPhone 11 Series",
    condition: "Pre-Owned",
    price: 4700,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-11.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-11.jpg",
    is_featured: true,
  },
  {
    id: 2,
    name: "iPhone 11 Pro 128GB",
    category: "iPhone 11 Series",
    condition: "Pre-Owned",
    price: 5600,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-11-pro.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-11-pro.jpg",
  },
  {
    id: 3,
    name: "iPhone 12 128GB",
    category: "iPhone 12 Series",
    condition: "Pre-Owned",
    price: 6800,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-12.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-12.jpg",
  },
  {
    id: 4,
    name: "iPhone 12 Pro Max",
    category: "iPhone 12 Series",
    condition: "Pre-Owned",
    price: 8000,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-12-pro-max-.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-12-pro-max-.jpg",
  },
  {
    id: 5,
    name: "iPhone 13 256GB",
    category: "iPhone 13 Series",
    condition: "Pre-Owned",
    price: 8500,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-13.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-13.jpg",
  },
  {
    id: 6,
    name: "iPhone 13 Pro Max",
    category: "iPhone 13 Series",
    condition: "Pre-Owned",
    price: 10000,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-13-pro-max.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-13-pro-max.jpg",
  },
  {
    id: 7,
    name: "iPhone 14 128GB",
    category: "iPhone 14 Series",
    condition: "Pre-Owned",
    price: 10800,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-14.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-14.jpg",
  },
  {
    id: 8,
    name: "iPhone 14 Pro Max",
    category: "iPhone 14 Series",
    condition: "Pre-Owned",
    price: 12200,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-14-pro-max-.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-14-pro-max-.jpg",
  },
  {
    id: 9,
    name: "iPhone 15 128GB",
    category: "iPhone 15 Series",
    condition: "Brand New",
    price: 12500,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-15.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-15.jpg",
  },
  {
    id: 10,
    name: "iPhone 15 Pro Max",
    category: "iPhone 15 Series",
    condition: "Brand New",
    price: 15000,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-15-pro-max.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-15-pro-max.jpg",
  },
  {
    id: 11,
    name: "iPhone 16 128GB",
    category: "iPhone 16 Series",
    condition: "Brand New",
    price: 13800,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16.jpg",
  },
  {
    id: 12,
    name: "iPhone 16 Pro Max",
    category: "iPhone 16 Series",
    condition: "Brand New",
    price: 18000,
    image_url:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-pro-max.jpg",
    image:
      "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16-pro-max.jpg",
  },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    setLoading(true);

    let items = [...localProducts];

    if (activeCategory === "Brand New") {
      items = items.filter((p) => p.condition === "Brand New");
    } else if (activeCategory === "Pre-Owned") {
      items = items.filter((p) => p.condition === "Pre-Owned");
    } else if (activeCategory !== "All") {
      items = items.filter((p) => p.category === activeCategory);
    }

    setProducts(items);
    setLoading(false);
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-background">
      {/* HERO SECTION */}
      <section className="relative h-[50vh] md:h-[55vh] overflow-hidden">
        <img
          src={HERO_BG}
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/60" />

        <div className="relative z-10 h-full flex flex-col items-center justify-center px-4 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <img
              src={LOGO}
              alt="Logo"
              className="h-24 w-24 rounded-2xl object-contain bg-black mx-auto mb-4"
            />

            <h1 className="font-extrabold text-4xl md:text-6xl tracking-tight">
              JOHN'S <span className="text-blue-400">CENTER</span>
            </h1>

            <p className="mt-3 text-gray-200 text-base md:text-lg">
              Premium Apple Devices at Affordable Prices
            </p>
          </motion.div>
        </div>
      </section>

      {/* CATEGORY FILTER */}
      <div className="sticky top-16 z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCTS */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-black" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}