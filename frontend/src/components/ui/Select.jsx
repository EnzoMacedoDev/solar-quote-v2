import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import FormField, { classesCampo, descricaoCampo } from "./FormField";

/**
 * Lista de seleção.
 * options: [{ value, label }]  ·  placeholder: primeira opção vazia
 */
export default function Select({
  label,
  error,
  hint,
  required,
  options = [],
  placeholder,
  id,
  className,
  ref,
  ...props
}) {
  const idGerado = useId();
  const campoId = id || idGerado;

  return (
    <FormField id={campoId} label={label} required={required} hint={hint} error={error} className={className}>
      <div className="relative">
        <select
          ref={ref}
          id={campoId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={descricaoCampo(campoId, error, hint)}
          className={cn(classesCampo(error), "appearance-none pr-9 pl-3")}
          {...props}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((opcao) => (
            <option key={opcao.value} value={opcao.value}>
              {opcao.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden
        />
      </div>
    </FormField>
  );
}
