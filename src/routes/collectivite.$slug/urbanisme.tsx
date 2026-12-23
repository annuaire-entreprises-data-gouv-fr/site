import { createFileRoute } from "@tanstack/react-router";
import { CollectiviteDVFSection } from "#/components/collectivite/urbanisme/dvf";
import { getCodeInseeToUse } from "#/utils/helpers/collectivites";
import { HeaderDefaultError } from "../_header-default/-error";
import { Route as CollectiviteRoute } from "./route";

export const Route = createFileRoute("/collectivite/$slug/urbanisme")({
  component: RouteComponent,
  errorComponent: HeaderDefaultError,
});

function RouteComponent() {
  const { uniteLegale, geoCommune } = CollectiviteRoute.useLoaderData();

  return (
    <CollectiviteDVFSection
      codeDepartement={geoCommune.departement.code}
      codeInsee={getCodeInseeToUse(uniteLegale.colter.codeInsee)}
    />
  );
}
