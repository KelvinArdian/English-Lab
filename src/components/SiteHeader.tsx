import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, LogOut, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useProgress } from "@/lib/progress-store";

const NAV = [
  { to: "/", label: "Beranda" },
  { to: "/vocabulary", label: "Kosakata" },
  { to: "/practice", label: "Latihan" },
  { to: "/learning", label: "Jalur Belajar" },
  { to: "/materi-umum", label: "Materi Umum" },
  { to: "/word-of-the-day", label: "Kata Hari Ini" },
  { to: "/progress", label: "Progres" },
  { to: "/assessment", label: "Tes Penempatan" },
  { to: "/topup", label: "Top Up" },
] as const;

function AccountArea({ onNavigate }: { onNavigate?: () => void }) {
  const { user, loading, signOut } = useAuth();
  const { data } = useProgress();
  if (loading) return <span className="h-9 w-20" aria-hidden />;
  if (!user)
    return (
      <Link to="/auth" className="btn-primary" onClick={onNavigate}>Masuk</Link>
    );
  const name = data?.profile.displayName || user.email?.split("@")[0] || "Akun";
  return (
    <div className="flex items-center gap-1">
      <Link to="/profile" className="nav-link inline-flex items-center gap-1" activeProps={{ className: "nav-link-active" }} onClick={onNavigate}>
        <User className="h-4 w-4" aria-hidden /> <span className="max-w-[10rem] truncate">{name}</span>
      </Link>
      <button className="btn-soft" onClick={() => { onNavigate?.(); void signOut(); }} aria-label="Keluar">
        <LogOut className="h-4 w-4" aria-hidden /> Keluar
      </button>
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl text-foreground">
          <img src="/logo.png" alt="" width={36} height={36} className="h-9 w-9 rounded-lg" />
          <span>English<span className="text-primary">Lab</span></span>
        </Link>
        <nav className="hidden gap-1 lg:flex" aria-label="Navigasi utama">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="nav-link px-2" activeProps={{ className: "nav-link-active" }} activeOptions={{ exact: true }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden lg:block"><AccountArea /></div>
        <button className="btn-soft lg:hidden" onClick={() => setOpen(!open)} aria-label="Buka menu" aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t px-4 py-3 lg:hidden" aria-label="Navigasi seluler">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="nav-link" activeProps={{ className: "nav-link-active" }} activeOptions={{ exact: true }}>
              {n.label}
            </Link>
          ))}
          <div className="mt-2 border-t pt-3"><AccountArea onNavigate={() => setOpen(false)} /></div>
        </nav>
      )}
    </header>
  );
}
