import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Upload, CheckCircle, Loader2, Building2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";



export default function Checkout() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [proofFile, setProofFile] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "", idNumber: "" });
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function load() {
      const me = await base44.auth.me();
      setUser(me);
      setForm((f) => ({ ...f, name: me.full_name || "" }));
      const cartItems = await base44.entities.CartItem.filter({ user_email: me.email });
      setItems(cartItems);
      setLoading(false);
    }
    load();
  }, []);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const verifyDocument = async () => {
    if (!proofFile) return;
    setVerifying(true);
    setVerifyResult(null);
    const { file_url } = await base44.integrations.Core.UploadFile({ file: proofFile });
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a payment verification assistant. Examine this image and determine if it is a valid proof of payment / bank transfer receipt. Look for: transaction amount, date, reference number, bank details. Respond with a JSON object with fields: is_valid (boolean), reason (string explaining your decision), amount_detected (string or null).`,
      file_urls: [file_url],
      response_json_schema: {
        type: "object",
        properties: {
          is_valid: { type: "boolean" },
          reason: { type: "string" },
          amount_detected: { type: "string" }
        }
      }
    });
    setVerifyResult({ ...result, file_url });
    setVerified(result.is_valid);
    setVerifying(false);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.address) {
      toast.error("Please fill in all delivery details");
      return;
    }
    if (!form.idNumber || form.idNumber.length !== 13) {
      toast.error("Please enter a valid 13-digit SA ID number");
      return;
    }
    if (!proofFile) {
      toast.error("Proof of payment is required to place an order");
      return;
    }
    if (!verified) {
      toast.error("Please verify your proof of payment before placing an order");
      return;
    }
    setSubmitting(true);

    const proofUrl = verifyResult?.file_url || "";

    const orderNumber = "SA-" + Date.now().toString(36).toUpperCase();

    await base44.entities.Order.create({
      order_number: orderNumber,
      user_email: user.email,
      user_name: form.name,
      items: items.map((i) => ({
        product_id: i.product_id,
        product_name: i.product_name,
        product_image: i.product_image,
        price: i.price,
        quantity: i.quantity,
        color: i.color,
        storage: i.storage,
      })),
      total_amount: total,
      status: "payment_uploaded",
      payment_method: "Capitec",
      payment_proof_url: proofUrl,
      shipping_address: form.address,
      phone_number: form.phone,
      customer_id_number: form.idNumber,
    });

    // Clear cart
    for (const item of items) {
      await base44.entities.CartItem.delete(item.id);
    }

    toast.success("Order.json placed successfully!");
    navigate("/order-confirmation/" + orderNumber);
    setSubmitting(false);
  };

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
        <p className="text-muted-foreground">Your cart is empty</p>
        <Link to="/"><Button className="mt-4">Continue Shopping</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <Link to="/cart" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to cart
      </Link>

      <h1 className="font-heading font-bold text-2xl text-foreground mb-6">Checkout</h1>

      <div className="space-y-6">
        {/* Order.json Summary */}
        <div className="bg-card rounded-xl border border-border p-4">
          <h2 className="font-heading font-semibold text-foreground mb-3">Order Summary</h2>
          {items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm py-2 border-b border-border last:border-0">
              <span className="text-foreground">{item.product_name} × {item.quantity}</span>
              <span className="font-medium text-foreground">R{(item.price * item.quantity).toLocaleString()}</span>
            </div>
          ))}
          <div className="flex justify-between mt-3 pt-3 border-t border-border">
            <span className="font-heading font-bold text-foreground">Total</span>
            <span className="font-heading font-bold text-foreground">R{total.toLocaleString()}</span>
          </div>
        </div>

        {/* Delivery Details */}
        <div className="bg-card rounded-xl border border-border p-4 space-y-4">
          <h2 className="font-heading font-semibold text-foreground">Delivery Details</h2>
          <div>
            <Label>Full Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label>SA ID Number <span className="text-destructive">*</span></Label>
            <Input
              value={form.idNumber}
              onChange={(e) => setForm({ ...form, idNumber: e.target.value.replace(/\D/g, "").slice(0, 13) })}
              placeholder="13-digit South African ID number"
              maxLength={13}
              className="mt-1"
            />
            {form.idNumber.length > 0 && (
              <p className={`text-xs mt-1 ${form.idNumber.length === 13 ? "text-green-500" : "text-yellow-500"}`}>
                {form.idNumber.length === 13 ? "✓ Valid length" : `${form.idNumber.length}/13 digits`}
              </p>
            )}
          </div>
          <div>
            <Label>Phone Number</Label>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="e.g. 071 234 5678" className="mt-1" />
          </div>
          <div>
            <Label>Delivery Address</Label>
            <Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Full street address, city, postal code" className="mt-1" rows={3} />
          </div>
        </div>

        {/* Banking Details — Capitec Only */}
        <div className="bg-primary/10 rounded-xl border border-primary/30 p-4">
          <h2 className="font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" /> Banking Details — Make Your Transfer
          </h2>
          <p className="text-xs text-muted-foreground mb-3">Transfer the exact total amount to the Capitec account below, then upload your proof of payment.</p>
          <div className="bg-card rounded-xl p-4 border border-border space-y-2">
            <p className="text-sm font-bold uppercase tracking-wider" style={{color:'#003DA5'}}>Capitec Bank</p>
            <div className="text-sm space-y-1.5">
              <div className="flex justify-between border-b border-border pb-1">
                <span className="text-muted-foreground">Account Name</span>
                <span className="font-semibold text-foreground">John's Center</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1">
                <span className="text-muted-foreground">Account No</span>
                <span className="font-semibold text-foreground">1374829301</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1">
                <span className="text-muted-foreground">Branch Code</span>
                <span className="font-semibold text-foreground">470010</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Account Type</span>
                <span className="font-semibold text-foreground">Savings</span>
              </div>
            </div>
          </div>
          <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <p className="text-xs text-yellow-400 font-medium">⚠️ Use your order number as the payment reference. Transfer R{total.toLocaleString()} exactly.</p>
          </div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <h2 className="font-heading font-semibold text-foreground mb-1">Proof of Payment <span className="text-destructive">*</span></h2>
          <p className="text-xs text-muted-foreground mb-4">
            Upload a screenshot of your bank transfer confirmation. This is required to place your order.
          </p>
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-8 cursor-pointer hover:border-primary/30 transition-colors">
            {proofFile ? (
              <div className="flex items-center gap-2 text-green-500">
                <CheckCircle className="h-5 w-5" />
                <span className="text-sm font-medium">{proofFile.name}</span>
              </div>
            ) : (
              <>
                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Click to upload proof</span>
              </>
            )}
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => { setProofFile(e.target.files[0]); setVerified(false); setVerifyResult(null); }}
            />
          </label>

          {proofFile && !verified && (
            <Button
              onClick={verifyDocument}
              disabled={verifying}
              variant="outline"
              className="w-full mt-3"
            >
              {verifying ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Verifying document...</> : "Verify Document"}
            </Button>
          )}

          {verifyResult && (
            <div className={`mt-3 p-3 rounded-lg border text-sm ${
              verifyResult.is_valid
                ? "bg-green-500/10 border-green-500/30 text-green-400"
                : "bg-destructive/10 border-destructive/30 text-destructive"
            }`}>
              <p className="font-semibold">{verifyResult.is_valid ? "✅ Document Verified" : "❌ Verification Failed"}</p>
              <p className="text-xs mt-1 opacity-80">{verifyResult.reason}</p>
              {verifyResult.amount_detected && (
                <p className="text-xs mt-1">Amount detected: {verifyResult.amount_detected}</p>
              )}
            </div>
          )}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full h-14 text-base font-semibold rounded-xl"
          size="lg"
        >
          {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
          Place Order — R{total.toLocaleString()}
        </Button>
      </div>
    </div>
  );
}