import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import Input from "./Input";

/** Campo de senha com botão de mostrar/ocultar. */
export default function SenhaInput(props) {
  const [visivel, setVisivel] = useState(false);
  return (
    <Input
      type={visivel ? "text" : "password"}
      icon={Lock}
      maxLength={72}
      trailing={
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
          className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          {visivel ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        </button>
      }
      {...props}
    />
  );
}
