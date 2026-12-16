import { redirect } from "next/navigation";
import { HelpTooltip } from "@/components/ui/HelpTooltip";
import { getCurrentUser } from "@/lib/auth/profile";
import { canAccessIniciativas } from "@/lib/auth/roles";
import { IniciativasSection } from "@/modules/iniciativas/components/IniciativasSection";
import { getIniciativas } from "@/modules/iniciativas/queries";

export default async function IniciativasPage() {
  // Admin e Gerência (a RLS da tabela também restringe).
  const currentUser = await getCurrentUser();
  if (!canAccessIniciativas(currentUser?.role)) redirect("/");

  const iniciativas = await getIniciativas();

  return (
    <div className="flex h-full flex-col gap-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-brand-accent uppercase">
          Gestão
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-foreground sm:text-3xl">
          Iniciativas
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-brand-graphite-light">
          Destaques, concentrações e pontos de atenção registrados ao longo de cada mês.
          <HelpTooltip text="Registros dos últimos 90 dias carregados na tela. Caso queira trazer todos os registros de uma só vez, basta selecionar o X nos filtros, ou utilizar o filtro de data conforme a necessidade." />
        </p>
      </div>

      <IniciativasSection iniciativas={iniciativas} />
    </div>
  );
}
