import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCart();
    const unsub = base44.entities.CartItem.subscribe(() => loadCart());
    return unsub;
  }, []);

  async function loadCart() {
    const me = await base44.auth.me();
    const cartItems = await base44.entities.CartItem.filter({ user_email: me.email });
    setItems(cartItems);
    setLoading(false);
  }

  const updateQuantity = async (item, delta) => {
    const newQty = item.quantity + delta;
    try {
      if (newQty <= 0) {
        await base44.entities.CartItem.delete(item.id);
        toast.success("Removed from cart");
      } else {
        await base44.entities.CartItem.update(item.id, { quantity: newQty });
      }
    } catch (e) {
      // item may already be removed
    }
  };

  const removeItem = async (item) => {
    try {
      await base44.entities.CartItem.delete(item.id);
      toast.success("Removed from cart");
    } catch (e) {
      // item may already be removed
    }
  };

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <ShoppingCart className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
        <h2 className="font-heading font-bold text-2xl text-foreground">Your cart is empty</h2>
        <p className="text-muted-foreground mt-2">Browse our collection and find your perfect iPhone</p>
        <Link to="/">
          <Button className="mt-6">Continue Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="font-heading font-bold text-2xl text-foreground mb-6">
        Shopping Cart ({items.length})
      </h1>

      <div className="space-y-3">
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="flex gap-4 bg-card rounded-xl border border-border p-3"
            >
              <div className="h-24 w-20 rounded-lg bg-secondary/50 overflow-hidden shrink-0">
                <img
                  src={item.product_image}
                  alt={item.product_name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-heading font-semibold text-foreground text-sm line-clamp-1">
                  {item.product_name}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {item.color && `${item.color} · `}{item.storage}
                </p>
                <p className="font-heading font-bold text-foreground mt-2">
                  R{(item.price * item.quantity).toLocaleString()}
                </p>

                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2 bg-secondary rounded-lg">
                    <button
                      onClick={() => updateQuantity(item, -1)}
                      className="h-8 w-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-sm font-medium text-foreground w-6 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item, 1)}
                      className="h-8 w-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item)}
                    className="text-destructive hover:text-destructive/80 transition-colors p-2"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Summary */}
      <div className="mt-8 bg-card rounded-xl border border-border p-6 space-y-4">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Subtotal ({items.length} items)</span>
          <span>R{total.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Delivery</span>
          <span className="text-green-500">Free</span>
        </div>
        <div className="border-t border-border pt-4 flex justify-between">
          <span className="font-heading font-bold text-lg text-foreground">Total</span>
          <span className="font-heading font-bold text-lg text-foreground">
            R{total.toLocaleString()}
          </span>
        </div>

        <div className="mt-4 p-3 bg-primary/10 border border-primary/30 rounded-xl text-xs text-muted-foreground space-y-1">
          <p>🚚 <span className="text-foreground font-medium">Delivery:</span> Orders are delivered between the <span className="text-primary font-semibold">10th and 15th day</span> after payment confirmation.</p>
          <p>💰 <span className="text-foreground font-medium">Late Guarantee:</span> If not delivered by the 30th day, you receive a full refund <span className="text-green-500 font-semibold">+ R50.00 extra</span>.</p>
          <p>❌ <span className="text-foreground font-medium">Cancellations:</span> Email us with <span className="italic">"Cancellation of my orders"</span> and we'll guide you through the process.</p>
        </div>
        <Link to="/checkout">
          <Button className="w-full h-12 text-base font-semibold rounded-xl mt-2" size="lg">
            Proceed to Checkout <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
        </Link>
      </div>
    </div>
  );
}