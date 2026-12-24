import { clientGeoCommuneBySiren, clientGeoEpci } from "#/clients/api-geo";
import { EAdministration } from "#/models/administrations/e-administration";
import {
  type ICollectiviteTerritoriale,
  isCollectiviteTerritorialeCommune,
  isCollectiviteTerritorialeEPCI,
} from "#/models/core/types";
import { FetchRessourceException } from "#/models/exceptions";
import { logErrorInSentry } from "#/utils/sentry";
import { useFetchExternalData } from "./use-fetch-data";

export function useFetchGeoColter(uniteLegale: ICollectiviteTerritoriale) {
  return useFetchExternalData(
    {
      fetchData: async () => {
        if (isCollectiviteTerritorialeCommune(uniteLegale)) {
          const commune = await clientGeoCommuneBySiren(uniteLegale.siren);

          return ["commune", commune] as const;
        }

        if (isCollectiviteTerritorialeEPCI(uniteLegale)) {
          const epci = await clientGeoEpci(uniteLegale.siren);

          return ["epci", epci] as const;
        }

        return [
          "autre",
          {
            code: uniteLegale.colter.codeInsee,
            niveau: uniteLegale.colter.niveau,
            nom: uniteLegale.nomComplet,
          },
        ] as const;
      },
      administration: EAdministration.DINUM,
      logError: (e: any) => {
        if (e.status === 404) {
          return;
        }
        const exception = new FetchRessourceException({
          ressource: "ApiGeo",
          administration: EAdministration.DINUM,
          cause: e,
          context: {
            siren: uniteLegale.siren,
          },
        });
        logErrorInSentry(exception);
      },
    },
    [uniteLegale]
  );
}
