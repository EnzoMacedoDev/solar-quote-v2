import { useId } from "react";
import { cn } from "../../utils/cn";
import FormField, { classesCampo, descricaoCampo } from "./FormField";

/**
 * Campo de texto com rótulo, erro e ajuda.
 * - icon: ícone do Lucide à esquerda
 * - prefix / suffix: texto fixo dentro do campo (ex.: "R$", "Wp")
 * - trailing: elemento clicável à direita (ex.: botão de mostrar senha)
 */
export default function Input({
  label,
  error,
  hint,
  required,
  icon: Icone,
  prefix,
  suffix,
  trailing,
  id,
  className,
  ref,
  ...props
}) {
  const idGerado = useId();
  const campoId = id || idGerado;
  const temEsquerda = Icone || prefix;

  return (
    <FormField id={campoId} label={label} required={required} hint={hint} error={error} className={className}>
      <div className="relative">
        {temEsquerda && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">
            {Icone ? <Icone className="size-4" aria-hidden /> : prefix}
          </span>
        )}
        <input
          ref={ref}
          id={campoId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={descricaoCampo(campoId, error, hint)}
          className={cn(classesCampo(error), temEsquerda ? "pl-9" : "pl-3", suffix || trailing ? "pr-12" : "pr-3")}
          {...props}
        />
        {trailing && <span className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</span>}
        {suffix && !trailing && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400">
            {suffix}
          </span>
        )}
      </div>
    </FormField>
  );
}
