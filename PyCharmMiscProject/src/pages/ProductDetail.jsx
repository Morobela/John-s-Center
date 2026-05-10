import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowLeft, Check, Cpu, Monitor, Camera, Battery, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const STORAGE_OPTIONS = ["128GB", "256GB", "512GB", "1TB"];

export default function ProductDetail() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStorage, setSelectedStorage] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    async function load() {
      const p = await base44.entities.Product.get(productId);
      setProduct(p);
      setSelectedStorage(p.storage || "128GB");
      setLoading(false);
    }
    load();
  }, [productId]);

  const handleAddToCart = async () => {
    setAdding(true);
    const me = await base44.auth.me();
    await base44.entities.CartItem.create({
      product_id: product.id,
      product_name: product.name,
      product_image: product.image_url,
      price: product.price,
      quantity: 1,
      color: product.color || "",
      storage: selectedStorage,
      user_email: me.email,
    });
    toast.success("Added to cart!");
    setAdding(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Product not found</p>
        <Link to="/" className="text-primary mt-4 inline-block">Go back to shop</Link>
      </div>
    );
  }

  const specs = product.specs || {};

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="grid md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-secondary/30 rounded-2xl overflow-hidden aspect-square"
        >
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div>
            <p className="text-sm text-primary font-medium uppercase tracking-wider">{product.category}</p>
            <h1 className="font-heading font-bold text-3xl md:text-4xl text-foreground mt-1">{product.name}</h1>
            {product.color && (
              <p className="text-muted-foreground mt-1">{product.color}</p>
            )}
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-heading font-bold text-4xl text-foreground">
              R{product.price?.toLocaleString()}
            </span>
            {product.original_price && (
              <span className="text-lg text-muted-foreground line-through">
                R{product.original_price?.toLocaleString()}
              </span>
            )}
          </div>

          {product.description && (
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>
          )}

          {/* Storage Selection */}
          <div>
            <p className="text-sm font-medium text-foreground mb-2">Storage</p>
            <div className="flex flex-wrap gap-2">
              {STORAGE_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedStorage(s)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                    selectedStorage === s
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-foreground/20"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Specs */}
          {(specs.chip || specs.display || specs.camera || specs.battery) && (
            <div className="grid grid-cols-2 gap-3">
              {specs.chip && (
                <div className="bg-secondary/50 rounded-xl p-3 border border-border">
                  <Cpu className="h-4 w-4 text-primary mb-1" />
                  <p className="text-xs text-muted-foreground">Chip</p>
                  <p className="text-sm font-medium text-foreground">{specs.chip}</p>
                </div>
              )}
              {specs.display && (
                <div className="bg-secondary/50 rounded-xl p-3 border border-border">
                  <Monitor className="h-4 w-4 text-primary mb-1" />
                  <p className="text-xs text-muted-foreground">Display</p>
                  <p className="text-sm font-medium text-foreground">{specs.display}</p>
                </div>
              )}
              {specs.camera && (
                <div className="bg-secondary/50 rounded-xl p-3 border border-border">
                  <Camera className="h-4 w-4 text-primary mb-1" />
                  <p className="text-xs text-muted-foreground">Camera</p>
                  <p className="text-sm font-medium text-foreground">{specs.camera}</p>
                </div>
              )}
              {specs.battery && (
                <div className="bg-secondary/50 rounded-xl p-3 border border-border">
                  <Battery className="h-4 w-4 text-primary mb-1" />
                  <p className="text-xs text-muted-foreground">Battery</p>
                  <p className="text-sm font-medium text-foreground">{specs.battery}</p>
                </div>
              )}
            </div>
          )}

          <Button
            onClick={handleAddToCart}
            disabled={adding || product.in_stock === false}
            className="w-full h-14 text-base font-semibold rounded-xl"
            size="lg"
          >
            {adding ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <ShoppingCart className="h-5 w-5 mr-2" />
            )}
            {product.in_stock === false ? "Out of Stock" : "Add to Cart"}
          </Button>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Check className="h-4 w-4 text-green-500" />
            <span>Verified authentic device</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}