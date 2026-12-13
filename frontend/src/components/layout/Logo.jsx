import { Sun } from "lucide-react";

export default function Logo() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 items-center justify-center rounded-lg bg-brand-800 ring-1 ring-white/10">
        <Sun className="size-5 text-sol-400" aria-hidden />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-semibold text-white">SolarQuote</p>
        <p className="text-xs text-brand-300">GDS Solar</p>
      </div>
    </div>
  );
}
