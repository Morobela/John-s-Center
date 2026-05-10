import { motion } from "framer-motion";
import { Phone, Mail, Truck, ShieldCheck, RefreshCw, MessageCircle, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <img
          src="https://media.base44.com/images/public/69f5c409b42f7f53fe1f038d/61496275f_ImageApr30202609_27_42PM.png"
          alt="John's Center"
          className="h-24 w-24 rounded-2xl object-contain bg-black mx-auto mb-4"
        />
        <h1 className="font-heading font-extrabold text-4xl text-foreground">
          About <span className="text-primary">John's Center</span>
        </h1>
        <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
          John's Center is your premium destination for brand new and pre-owned Apple iPhones in South Africa.
          We offer authentic devices at unbeatable prices, with a seamless buying experience backed by
          outstanding customer support.
        </p>
      </motion.div>

      {/* Delivery Policy */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-primary/10 border border-primary/30 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <Truck className="h-6 w-6 text-primary" />
          <h2 className="font-heading font-bold text-xl text-foreground">Delivery Policy</h2>
        </div>
        <div className="space-y-3 text-sm text-foreground">
          <div className="flex gap-3 p-3 bg-card rounded-xl border border-border">
            <ShieldCheck className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
            <p>
              <span className="font-semibold">Delivery Timeframe:</span> Your order will be delivered between the{" "}
              <span className="text-primary font-bold">10th day and the 15th day</span> after your payment is confirmed.
            </p>
          </div>
          <div className="flex gap-3 p-3 bg-card rounded-xl border border-border">
            <RefreshCw className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
            <p>
              <span className="font-semibold">Late Delivery Guarantee:</span> If your order is not delivered by the{" "}
              <span className="text-yellow-400 font-bold">30th day</span>, you will receive a{" "}
              <span className="text-green-500 font-bold">full refund of your money plus an additional R50.00</span> as compensation.
            </p>
          </div>
          <div className="flex gap-3 p-3 bg-card rounded-xl border border-border">
            <Mail className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
            <p>
              <span className="font-semibold">Order Cancellations:</span> If you wish to cancel your order, please contact our email address and include the message{" "}
              <span className="text-primary font-bold">"Cancellation of my orders"</span>. We will then provide you with all the necessary steps and instructions.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Why Choose Us */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="font-heading font-bold text-xl text-foreground mb-4">Why Choose John's Center?</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { icon: ShieldCheck, title: "100% Authentic", desc: "Every iPhone is verified and genuine — no refurbished devices sold as new." },
            { icon: Truck, title: "Fast Delivery", desc: "Nationwide delivery across South Africa, tracked every step of the way." },
            { icon: MessageCircle, title: "24/7 Support", desc: "Our AI assistant and human support team are here whenever you need help." },
          ].map((item) => (
            <div key={item.title} className="bg-card border border-border rounded-xl p-4 space-y-2">
              <item.icon className="h-6 w-6 text-primary" />
              <h3 className="font-heading font-semibold text-foreground">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Contact */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="bg-card border border-border rounded-2xl p-6">
        <h2 className="font-heading font-bold text-xl text-foreground mb-4">Contact Us</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <Phone className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-muted-foreground text-xs">Phone / WhatsApp</p>
              <a href="tel:+27693228823" className="text-foreground font-semibold hover:text-primary transition-colors">
                +27 69 322 8823
              </a>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Mail className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-muted-foreground text-xs">Email</p>
              <a href="mailto:support@johnscenter.co.za" className="text-foreground font-semibold hover:text-primary transition-colors">
                support@johnscenter.co.za
              </a>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <MapPin className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-muted-foreground text-xs">Location</p>
              <p className="text-foreground font-semibold">South Africa</p>
            </div>
          </div>
        </div>
        <div className="mt-5">
          <Link to="/support">
            <Button className="rounded-xl">Chat with AI Support</Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}