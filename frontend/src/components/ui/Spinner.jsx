import { LoaderCircle } from "lucide-react";
import { cn } from "../../utils/cn";

export default function Spinner({ className, label = "Carregando" }) {
  return (
    <LoaderCircle className={cn("size-5 animate-spin text-brand-600", className)} role="status" aria-label={label} />
  );
}

/** Carregamento ocupando uma área inteira (página ou card). */
export function PageLoader({ texto = "Carregando…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-slate-500">
      <Spinner className="size-6" />
      {texto}
    </div>
  );
}
