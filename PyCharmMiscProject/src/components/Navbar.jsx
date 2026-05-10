import { Link } from "react-router-dom";
import { ShoppingCart, User, Search, Package, Shield, Info, MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    async function load() {
      const me = await base44.auth.me();
      setUser(me);
      const items = await base44.entities.CartItem.filter({ user_email: me.email });
      setCartCount(items.length);
    }
    load();

    const unsub = base44.entities.CartItem.subscribe(() => {
      base44.auth.me().then(me => {
        base44.entities.CartItem.filter({ user_email: me.email }).then(items => {
          setCartCount(items.length);
        });
      });
    });
    return unsub;
  }, []);

  const handleLogout = () => {
    base44.auth.logout("/sign-in");
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img
            src="https://media.base44.com/images/public/69f5c409b42f7f53fe1f038d/61496275f_ImageApr30202609_27_42PM.png"
            alt="John's Center"
            className="h-10 w-10 rounded-lg object-contain bg-black"
          />
          <div className="font-heading font-bold text-lg tracking-tight text-foreground hidden sm:block">
            <span className="text-foreground">JOHN'S</span><span className="text-primary"> CENTER</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            Shop
          </Link>
          <Link to="/categories/iPhone 16 Series" className="text-muted-foreground hover:text-foreground transition-colors">
            iPhone 16
          </Link>
          <Link to="/categories/iPhone 15 Series" className="text-muted-foreground hover:text-foreground transition-colors">
            iPhone 15
          </Link>
          <Link to="/categories/iPhone 14 Series" className="text-muted-foreground hover:text-foreground transition-colors">
            iPhone 14
          </Link>
          <Link to="/about" className="text-muted-foreground hover:text-foreground transition-colors">
            About
          </Link>
          <Link to="/support" className="text-muted-foreground hover:text-foreground transition-colors">
            Support
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground"
            onClick={() => setSearchOpen(!searchOpen)}
          >
            <Search className="h-5 w-5" />
          </Button>

          <Link to="/cart" className="relative">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-semibold">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <User className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {user && (
                <div className="px-3 py-2 text-sm">
                  <p className="font-medium text-foreground">{user.full_name || "User"}</p>
                  <p className="text-muted-foreground text-xs">{user.email}</p>
                </div>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/my-orders" className="flex items-center gap-2">
                  <Package className="h-4 w-4" /> My Orders
                </Link>
              </DropdownMenuItem>
              {user?.role === "admin" && (
                <DropdownMenuItem asChild>
                  <Link to="/admin/orders" className="flex items-center gap-2">
                    <Shield className="h-4 w-4" /> Admin Panel
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem asChild>
                <Link to="/about" className="flex items-center gap-2">
                  <Info className="h-4 w-4" /> About
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/support" className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" /> AI Support
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-border px-4 py-3 bg-background/95 backdrop-blur-xl">
          <div className="max-w-xl mx-auto">
            <Input
              placeholder="Search iPhones..."
              className="bg-secondary border-border"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && e.target.value) {
                  window.location.href = `/?search=${encodeURIComponent(e.target.value)}`;
                  setSearchOpen(false);
                }
              }}
            />
          </div>
        </div>
      )}
    </header>
  );
}