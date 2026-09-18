import { Link } from "react-router-dom";

type LogoProps = {
  className?: string;
  compact?: boolean;
  inverted?: boolean;
};

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" className={className} fill="none">
      <rect width="44" height="44" rx="14" fill="currentColor" />
      <path d="M12 23.5 20.1 31 33 15" stroke="var(--logo-check, #C7F36B)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 14h10" stroke="white" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className = "", compact = false, inverted = false }: LogoProps) {
  return (
    <Link to="/" aria-label="Facilitei — página inicial" className={`group inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark className="h-10 w-10 shrink-0 text-primary transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105" />
      {!compact && (
        <span className={`font-display text-[1.55rem] font-extrabold tracking-[-0.055em] ${inverted ? "text-[#F5F1E8]" : "text-dark-text"}`}>
          facilite<span className="text-primary">i</span>
        </span>
      )}
    </Link>
  );
}
