import { Link } from "react-router-dom";
import { Plus, Star } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function ProductCard({ product, featured = false }) {
  const discount = product.original_price ?
  Math.round((product.original_price - product.price) / product.original_price * 100) :
  0;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const me = await base44.auth.me();
    await base44.entities.CartItem.create({
      product_id: product.id,
      product_name: product.name,
      product_image: product.image_url,
      price: product.price,
      quantity: 1,
      color: product.color || "",
      storage: product.storage || "128GB",
      user_email: me.email
    });
    toast.success("Added to cart!");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={featured ? "col-span-2 row-span-2" : ""}>

      <Link
        to={`/product/${product.id}`}
        className="group block relative bg-card rounded-xl overflow-hidden border border-border hover:border-primary/30 transition-all duration-300">

        {discount > 0 &&
        <div className="absolute top-3 left-3 z-10 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-1 rounded-md">
            -{discount}%
          </div>
        }

        {!product.in_stock &&
        <div className="absolute top-3 right-3 z-10 bg-muted text-muted-foreground text-xs font-medium px-2 py-1 rounded-md">
            Out of Stock
          </div>
        }

        <div className={`relative bg-secondary/50 overflow-hidden ${featured ? "aspect-square" : "aspect-[3/4]"}`}>





          <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {product.in_stock !== false &&
          <button
            onClick={handleQuickAdd}
            className="absolute bottom-3 right-3 h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:scale-110 shadow-lg">

              <Plus className="h-5 w-5" />
            </button>
          }
        </div>

        <div className="p-3 space-y-1">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            {product.category}
          </p>
          <h3 className="font-heading font-semibold text-foreground text-sm leading-tight line-clamp-2">
            {product.name}
          </h3>
          {product.color &&
          <p className="text-xs text-muted-foreground">{product.color} · {product.storage || "128GB"}</p>
          }
          <div className="flex items-baseline gap-2 pt-1">
            <span className="font-heading font-bold text-lg text-foreground">
              R{product.price?.toLocaleString()}
            </span>
            {product.original_price &&
            <span className="text-xs text-muted-foreground line-through">
                R{product.original_price?.toLocaleString()}
              </span>
            }
          </div>
        </div>
      </Link>
    </motion.div>);

}