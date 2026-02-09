import { Link, useLocation } from "wouter";
import { useUser, useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  LayoutDashboard,
  Search,
  Wallet,
  LogOut,
  Upload,
  ShieldCheck,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const { data: user } = useUser();
  const { mutate: logout } = useLogout();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <nav className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-4">
            <Link href="/" className="mr-6 flex items-center space-x-2">
              <GraduationCap className="h-6 w-6 text-primary" />
              <span className="font-display font-bold text-xl">AcadBridge</span>
            </Link>
            <div className="flex gap-4">
              <Link href="/auth?mode=login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link href="/auth?mode=register">
                <Button className="btn-primary">Get Started</Button>
              </Link>
            </div>
          </div>
        </nav>
        <main className="flex-1">{children}</main>
      </div>
    );
  }

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-3 py-4">
        <Link href="/" className="flex items-center space-x-2 px-4 mb-8">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="font-display font-bold text-xl">AcadBridge</span>
        </Link>
        <div className="space-y-1">
          <NavItem href="/dashboard" icon={<LayoutDashboard />} label="Dashboard" active={location === "/dashboard"} onClick={() => setOpen(false)} />
          
          {(user.role === "student") && (
            <NavItem href="/marketplace" icon={<Search />} label="Browse Projects" active={location === "/marketplace"} onClick={() => setOpen(false)} />
          )}

          {(user.role === "provider") && (
            <NavItem href="/submit" icon={<Upload />} label="Submit Project" active={location === "/submit"} onClick={() => setOpen(false)} />
          )}

          <NavItem href="/wallet" icon={<Wallet />} label="Wallet" active={location === "/wallet"} onClick={() => setOpen(false)} />
          
          {user.role === "admin" && (
            <NavItem href="/admin/approvals" icon={<ShieldCheck />} label="Approvals" active={location.startsWith("/admin")} onClick={() => setOpen(false)} />
          )}
        </div>
      </div>
      <div className="mt-auto p-4 border-t">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
            {user.username.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
          </div>
        </div>
        <Button variant="outline" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => logout()}>
          <LogOut className="mr-2 h-4 w-4" />
          Log out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Mobile Nav */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-background border-b sticky top-0 z-50">
        <Link href="/" className="flex items-center space-x-2">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="font-display font-bold text-xl">AcadBridge</span>
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72">
            <NavContent />
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex h-screen overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-72 flex-col border-r bg-background/95 backdrop-blur">
          <NavContent />
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="container max-w-7xl mx-auto p-6 lg:p-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function NavItem({ href, icon, label, active, onClick }: { href: string; icon: React.ReactNode; label: string; active: boolean; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick}>
      <div className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${active ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
        {/* Clone element to force size if needed, though Lucide icons usually scale well */}
        <span className={active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"}>
          {icon}
        </span>
        {label}
      </div>
    </Link>
  );
}
