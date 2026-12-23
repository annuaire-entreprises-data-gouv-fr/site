import { createFileRoute } from "@tanstack/react-router";
import { CollectiviteGeoSection } from "#/components/collectivite/identite/geo-section";
import { HeaderDefaultError } from "../_header-default/-error";
import { Route as CollectiviteRoute } from "./route";

export const Route = createFileRoute("/collectivite/$slug/identite")({
  component: RouteComponent,
  errorComponent: HeaderDefaultError,
});

function RouteComponent() {
  const { geoCommune } = CollectiviteRoute.useLoaderData();

  return <CollectiviteGeoSection geoCommune={geoCommune} />;
}
