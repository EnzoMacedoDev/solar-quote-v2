/** Bloco do formulário com ícone, título e descrição. */
export default function SecaoFormulario({ icon: Icone, titulo, descricao, acoes, children }) {
  return (
    <section className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            <Icone className="size-4" aria-hidden />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{titulo}</h3>
            {descricao && <p className="text-xs text-slate-500">{descricao}</p>}
          </div>
        </div>
        {acoes}
      </div>
      {children}
    </section>
  );
}
