import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Package, Clock, CheckCircle, Truck, XCircle, Upload, Loader2, MapPin, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const STEPS = [
  { key: "pending", label: "Order.json Placed", desc: "Your order has been received", icon: Clock },
  { key: "payment_uploaded", label: "Payment Submitted", desc: "Proof of payment uploaded", icon: Upload },
  { key: "confirmed", label: "Payment Confirmed", desc: "Payment verified by John's Center", icon: CheckCircle },
  { key: "shipped", label: "Out for Delivery", desc: "Your iPhone is on its way", icon: Truck },
  { key: "delivered", label: "Delivered", desc: "Order.json successfully delivered", icon: MapPin },
];

const STEP_INDEX = {
  pending: 0,
  payment_uploaded: 1,
  confirmed: 2,
  shipped: 3,
  delivered: 4,
  cancelled: -1,
};

const STATUS_COLOR = {
  pending: "text-yellow-500",
  payment_uploaded: "text-blue-500",
  confirmed: "text-green-500",
  shipped: "text-primary",
  delivered: "text-green-500",
  cancelled: "text-destructive",
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    async function load() {
      const me = await base44.auth.me();
      const myOrders = await base44.entities.Order.filter({ user_email: me.email }, "-created_date");
      setOrders(myOrders);
      setLoading(false);
    }
    load();
    const unsub = base44.entities.Order.subscribe(() => {
      base44.auth.me().then(me => {
        base44.entities.Order.filter({ user_email: me.email }, "-created_date").then(setOrders);
      });
    });
    return unsub;
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="font-heading font-bold text-2xl text-foreground mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground">No orders yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const currentStep = STEP_INDEX[order.status] ?? 0;
            const isCancelled = order.status === "cancelled";
            const isExpanded = expandedId === order.id;

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card rounded-xl border border-border overflow-hidden"
              >
                {/* Header */}
                <button
                  className="w-full flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                >
                  <div className="flex items-start gap-3 text-left">
                    <Package className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="font-heading font-semibold text-foreground">{order.order_number}</p>
                      <p className="text-xs text-muted-foreground">{new Date(order.created_date).toLocaleDateString()} · {order.items?.length} item(s)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-heading font-bold text-foreground">R{order.total_amount?.toLocaleString()}</p>
                      <p className={`text-xs font-medium ${STATUS_COLOR[order.status] || "text-muted-foreground"}`}>
                        {isCancelled ? "Cancelled" : STEPS[currentStep]?.label || order.status}
                      </p>
                    </div>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                  </div>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 space-y-5 border-t border-border pt-4">
                        {/* Delivery Tracking */}
                        {!isCancelled ? (
                          <div>
                            <p className="text-sm font-semibold text-foreground mb-4">Delivery Tracking</p>
                            <div className="relative">
                              {STEPS.map((step, i) => {
                                const Icon = step.icon;
                                const isCompleted = i <= currentStep;
                                const isActive = i === currentStep;
                                return (
                                  <div key={step.key} className="flex gap-3 pb-5 last:pb-0 relative">
                                    {/* Vertical line */}
                                    {i < STEPS.length - 1 && (
                                      <div className={`absolute left-[15px] top-8 bottom-0 w-0.5 ${i < currentStep ? "bg-primary" : "bg-border"}`} />
                                    )}
                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 z-10 border-2 transition-all ${
                                      isActive
                                        ? "bg-primary border-primary text-primary-foreground"
                                        : isCompleted
                                        ? "bg-primary/20 border-primary text-primary"
                                        : "bg-secondary border-border text-muted-foreground"
                                    }`}>
                                      <Icon className="h-3.5 w-3.5" />
                                    </div>
                                    <div className="pt-0.5">
                                      <p className={`text-sm font-medium ${isCompleted ? "text-foreground" : "text-muted-foreground"}`}>
                                        {step.label}
                                        {isActive && (
                                          <span className="ml-2 text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">Current</span>
                                        )}
                                      </p>
                                      <p className="text-xs text-muted-foreground">{step.desc}</p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-lg">
                            <XCircle className="h-5 w-5 text-destructive" />
                            <p className="text-sm text-destructive font-medium">This order was cancelled.</p>
                          </div>
                        )}

                        {/* Items */}
                        <div>
                          <p className="text-sm font-semibold text-foreground mb-2">Items</p>
                          <div className="space-y-2">
                            {order.items?.map((item, i) => (
                              <div key={i} className="flex items-center gap-3">
                                <div className="h-12 w-10 rounded-lg bg-secondary/50 overflow-hidden shrink-0">
                                  <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm text-foreground line-clamp-1">{item.product_name}</p>
                                  <p className="text-xs text-muted-foreground">Qty: {item.quantity} · {item.storage}</p>
                                </div>
                                <p className="text-sm font-medium text-foreground">R{(item.price * item.quantity).toLocaleString()}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Delivery info */}
                        {order.shipping_address && (
                          <div className="text-sm">
                            <p className="font-semibold text-foreground mb-1">Delivery Address</p>
                            <p className="text-muted-foreground">{order.shipping_address}</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}