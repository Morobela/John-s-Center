import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Upload,
  Loader2,
  User,
} from "lucide-react";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const STATUS_MAP = {
  pending: {
    label: "Pending",
    icon: Clock,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10",
  },
  payment_uploaded: {
    label: "Payment Uploaded",
    icon: Upload,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  confirmed: {
    label: "Confirmed",
    icon: CheckCircle,
    color: "text-green-500",
    bg: "bg-green-500/10",
  },
  shipped: {
    label: "Shipped",
    icon: Truck,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  delivered: {
    label: "Delivered",
    icon: CheckCircle,
    color: "text-green-600",
    bg: "bg-green-600/10",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    color: "text-destructive",
    bg: "bg-destructive/10",
  },
};

function IdentityGate({ user, onSuccess }) {
  const [form, setForm] = useState({
    name: user?.full_name || "",
    idNumber: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter your full name");
      return;
    }

    if (
      !form.idNumber.trim() ||
      form.idNumber.replace(/\s/g, "").length !== 13
    ) {
      setError("ID number must be exactly 13 digits");
      return;
    }

    try {
      setSaving(true);

      const session = await base44.entities.AdminSession.create({
        admin_name: form.name,
        id_number: form.idNumber,
        user_email: user?.email || "",
        is_active: true,
      });

      sessionStorage.setItem(
        "adminSession",
        JSON.stringify(session)
      );

      onSuccess(session);

      toast.success("Identity verified");
    } catch (err) {
      console.error(err);
      toast.error("Failed to create admin session");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl p-8 w-full max-w-sm"
      >
        <div className="flex justify-center mb-6">
          <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <User className="h-7 w-7 text-primary" />
          </div>
        </div>

        <h1 className="font-bold text-xl text-center mb-2">
          Admin Verification
        </h1>

        <p className="text-sm text-muted-foreground text-center mb-6">
          Confirm your identity to access the dashboard.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Full Name</Label>

            <Input
              className="mt-1"
              value={form.name}
              placeholder="Your full name"
              onChange={(e) => {
                setForm({
                  ...form,
                  name: e.target.value,
                });

                setError("");
              }}
            />
          </div>

          <div>
            <Label>SA ID Number</Label>

            <Input
              className="mt-1"
              value={form.idNumber}
              placeholder="0000000000000"
              maxLength={13}
              onChange={(e) => {
                setForm({
                  ...form,
                  idNumber: e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 13),
                });

                setError("");
              }}
            />

            {form.idNumber && (
              <p
                className={`text-xs mt-1 ${
                  form.idNumber.length === 13
                    ? "text-green-500"
                    : "text-muted-foreground"
                }`}
              >
                {form.idNumber.length}/13 digits
              </p>
            )}
          </div>

          {error && (
            <p className="text-destructive text-xs">{error}</p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={saving}
          >
            {saving && (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            )}

            Access Dashboard
          </Button>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminOrders() {
  const navigate = useNavigate();

  const [authState, setAuthState] = useState("checking");
  const [currentUser, setCurrentUser] = useState(null);
  const [currentSession, setCurrentSession] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    async function checkAuth() {
      try {
        const me = await base44.auth.me();

        setCurrentUser(me);

        if (!me || me.role !== "admin") {
          setAuthState("denied");
          return;
        }

        const storedSession =
          sessionStorage.getItem("adminSession");

        if (storedSession) {
          const parsed = JSON.parse(storedSession);

          setCurrentSession(parsed);
          setAuthState("dashboard");
        } else {
          setAuthState("identity");
        }
      } catch (error) {
        console.error(error);
        setAuthState("denied");
      }
    }

    checkAuth();
  }, []);

  async function loadOrders() {
    try {
      setLoading(true);

      const data = await base44.entities.Order.list();

      setOrders(data || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authState === "dashboard") {
      loadOrders();
    }
  }, [authState]);

  if (authState === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (authState === "denied") {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <Shield className="h-12 w-12 text-destructive" />

        <h1 className="text-2xl font-bold">
          Access Denied
        </h1>

        <Button onClick={() => navigate("/")}>
          Go Home
        </Button>
      </div>
    );
  }

  if (authState === "identity") {
    return (
      <IdentityGate
        user={currentUser}
        onSuccess={(session) => {
          setCurrentSession(session);
          setAuthState("dashboard");
        }}
      />
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">
            Admin Dashboard
          </h1>

          <p className="text-muted-foreground">
            Welcome {currentSession?.admin_name}
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => {
            sessionStorage.removeItem("adminSession");
            navigate("/");
          }}
        >
          Logout
        </Button>
      </div>

      <div className="mb-6">
        <Select
          value={filterStatus}
          onValueChange={setFilterStatus}
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">
              All Orders
            </SelectItem>

            {Object.keys(STATUS_MAP).map((status) => (
              <SelectItem
                key={status}
                value={status}
              >
                {STATUS_MAP[status].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              No orders found
            </div>
          ) : (
            orders
              .filter((order) =>
                filterStatus === "all"
                  ? true
                  : order.status === filterStatus
              )
              .map((order) => {
                const status =
                  STATUS_MAP[order.status] ||
                  STATUS_MAP.pending;

                const Icon = status.icon;

                return (
                  <div
                    key={order.id}
                    className="border rounded-xl p-4 flex items-center justify-between"
                  >
                    <div>
                      <h2 className="font-semibold">
                        Order #{order.id}
                      </h2>

                      <p className="text-sm text-muted-foreground">
                        {order.customer_name || "Unknown customer"}
                      </p>
                    </div>

                    <div
                      className={`flex items-center gap-2 px-3 py-1 rounded-full ${status.bg}`}
                    >
                      <Icon
                        className={`h-4 w-4 ${status.color}`}
                      />

                      <span
                        className={`text-sm ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </div>
                  </div>
                );
              })
          )}
        </div>
      )}
    </div>
  );
}