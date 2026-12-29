import { useId } from "react";
import { Minus, Plus } from "lucide-react";
import { QUANTIDADE_MAXIMA } from "../../utils/dimensionamento";
import { cn } from "../../utils/cn";
import FormField, { classesCampo, descricaoCampo } from "../ui/FormField";

const botao =
  "flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-superficie text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";

/** Campo de quantidade com botões − e +. value é texto (o que foi digitado). */
export default function QuantidadeInput({ label, value, onChange, error, hint, required }) {
  const id = useId();
  const numero = Number(value) || 0;

  const somar = (delta) => {
    const novo = Math.min(Math.max(Math.trunc(numero) + delta, 1), QUANTIDADE_MAXIMA);
    onChange(String(novo));
  };

  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <div className="flex gap-2">
        <button type="button" className={botao} onClick={() => somar(-1)} disabled={numero <= 1} aria-label="Diminuir quantidade">
          <Minus className="size-4" aria-hidden />
        </button>
        <input
          id={id}
          inputMode="numeric"
          placeholder="10"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
          aria-invalid={error ? true : undefined}
          aria-describedby={descricaoCampo(id, error, hint)}
          className={cn(classesCampo(error), "px-3 text-center tabular-nums")}
        />
        <button type="button" className={botao} onClick={() => somar(1)} disabled={numero >= QUANTIDADE_MAXIMA} aria-label="Aumentar quantidade">
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </FormField>
  );
}
