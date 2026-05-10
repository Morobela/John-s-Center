import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import ProductCard from "../components/ProductCard";
import { Loader2 } from "lucide-react";

const CATEGORIES = ["All", "iPhone 16 Series", "iPhone 15 Series", "iPhone 14 Series"];

export default function Categories() {
  const { category } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(category === "all" ? "All" : category || "All");

  useEffect(() => {
    setActive(category === "all" ? "All" : category || "All");
  }, [category]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      let items;
      if (active === "All") {
        items = await base44.entities.Product.list();
      } else {
        items = await base44.entities.Product.filter({ category: active });
      }
      setProducts(items);
      setLoading(false);
    }
    load();
  }, [active]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="font-heading font-bold text-2xl text-foreground mb-4">
        {active === "All" ? "All iPhones" : active}
      </h1>

      <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActive(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              active === cat
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <p>No products found in this category</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}