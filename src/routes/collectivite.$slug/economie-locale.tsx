import { createFileRoute } from "@tanstack/react-router";
import { CollectiviteEconomieLocaleSection } from "#/components/collectivite/economie-locale";
import { CollectiviteEtablissementsSection } from "#/components/collectivite/economie-locale/etablissements";
import { CollectiviteFluxEtablissementsSection } from "#/components/collectivite/economie-locale/flux-etablissements";
import { getCodeInseeToUse } from "#/utils/helpers/collectivites";
import { HeaderDefaultError } from "../_header-default/-error";
import { Route as CollectiviteRoute } from "./route";

export const Route = createFileRoute("/collectivite/$slug/economie-locale")({
  component: RouteComponent,
  errorComponent: HeaderDefaultError,
});

function RouteComponent() {
  const { geoCommune, uniteLegale } = CollectiviteRoute.useLoaderData();
  const codeInsee = getCodeInseeToUse(uniteLegale.colter.codeInsee);

  return (
    <>
      <CollectiviteEtablissementsSection
        codeInsee={codeInsee}
        geoCommune={geoCommune}
      />
      <CollectiviteEconomieLocaleSection codeInsee={codeInsee} />
      <CollectiviteFluxEtablissementsSection codeInsee={codeInsee} />
    </>
  );
}
