import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { buttonStyles } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-card">
        <div className="flex justify-center">
          <Logo size={34} />
        </div>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">404</p>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">Page not found</h1>
        <p className="mt-2 text-sm text-ink-500">This part of HUBER doesn't exist yet. Head back to the app.</p>
        <Link to="/" className={buttonStyles("primary", "md", "mt-6")}>
          <ArrowLeft className="h-4 w-4" />
          Back to HUBER
        </Link>
      </div>
    </div>
  );
}
