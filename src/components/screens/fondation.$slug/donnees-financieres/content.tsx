import { TwoColumnTable } from "#/components/table/simple";
import type { IFondationsRestreintes } from "#/models/espace-agent/fondations-restreintes/types";

const formatAnnees = (annees: number[]) =>
  [...annees].sort((a, b) => b - a).join(", ") || "Aucune année déclarée";

export const NoIndicateursFinanciersFondation = () => (
  <p>
    Les indicateurs financiers du RNF n’ont pas été retrouvés pour cette
    fondation.
  </p>
);

export function IndicateursFinanciersFondationContent({
  situationFinanciere,
}: Pick<IFondationsRestreintes, "situationFinanciere">) {
  return (
    <>
      <p>
        Années déclarées par la fondation au Répertoire national des fondations
        (RNF). Ces informations sont renseignées lorsque la fondation effectue
        la démarche correspondante ; une absence de déclaration ne signifie pas
        une absence de financement.
      </p>
      <TwoColumnTable
        body={[
          [
            "Subventions publiques",
            formatAnnees(situationFinanciere.anneesSubventionsPubliques),
          ],
          ...(situationFinanciere.anneesAppelGenerositePublique
            ? [
                [
                  "Appel à la générosité publique",
                  formatAnnees(
                    situationFinanciere.anneesAppelGenerositePublique
                  ),
                ],
              ]
            : []),
          ...(situationFinanciere.anneesFinancementsEtrangers
            ? [
                [
                  "Financements étrangers",
                  formatAnnees(situationFinanciere.anneesFinancementsEtrangers),
                ],
              ]
            : []),
        ]}
        firstColumnWidth="50%"
      />
    </>
  );
}
