import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle, Package, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function OrderConfirmation() {
  const { orderNumber } = useParams();

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", duration: 0.6 }}
      >
        <CheckCircle className="h-20 w-20 text-green-500 mx-auto" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h1 className="font-heading font-bold text-3xl text-foreground mt-6">Order Placed!</h1>
        <p className="text-muted-foreground mt-2">
          Your order <span className="font-semibold text-foreground">{orderNumber}</span> has been received.
        </p>
        <div className="bg-card rounded-xl border border-border p-4 mt-6 text-left space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Package className="h-4 w-4 text-primary" />
            <span className="text-foreground font-medium">What happens next?</span>
          </div>
          <ul className="text-sm text-muted-foreground space-y-1 ml-6 list-disc">
            <li>We'll verify your payment proof</li>
            <li>Once confirmed, your order will be processed</li>
            <li>You'll receive updates on your order status</li>
            <li>Track your order in "My Orders"</li>
          </ul>
        </div>

        <div className="flex gap-3 mt-6 justify-center">
          <Link to="/my-orders">
            <Button variant="outline" className="rounded-xl">
              View My Orders
            </Button>
          </Link>
          <Link to="/">
            <Button className="rounded-xl">
              Continue Shopping <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}