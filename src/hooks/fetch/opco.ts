import { clientOpco } from "#/clients/api-data-gouv/opco";
import { EAdministration } from "#/models/administrations/e-administration";
import { FetchRessourceException } from "#/models/exceptions";
import type { Siret } from "#/utils/helpers";
import { logErrorInSentry } from "#/utils/sentry";
import { useFetchExternalData } from "./use-fetch-data";

export function useFetchOpco(siret: Siret) {
  return useFetchExternalData(
    {
      fetchData: () => clientOpco(siret),
      administration: EAdministration.FRANCE_COMPETENCES,
      logError: (e: any) => {
        if (e.status === 404) {
          return;
        }
        const exception = new FetchRessourceException({
          ressource: "Opco",
          administration: EAdministration.FRANCE_COMPETENCES,
          cause: e,
          context: {
            siret,
          },
        });
        logErrorInSentry(exception);
      },
    },
    [siret]
  );
}
