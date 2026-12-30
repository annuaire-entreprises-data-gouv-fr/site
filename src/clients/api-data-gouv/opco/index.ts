import { HttpNotFound } from "#/clients/exceptions";
import routes from "#/clients/routes";
import constants from "#/models/constants";
import type { Siret } from "#/utils/helpers";
import { httpGet } from "#/utils/network";
import type { IOpco, IOpcoDatagouvResponse } from "./interface";

/**
 * OPCO (opérateur de compétences) of an établissement
 * https://www.data.gouv.fr/datasets/table-siret-opco
 */
export const clientOpco = async (siret: Siret): Promise<IOpco> => {
  const response = await httpGet<IOpcoDatagouvResponse>(
    `${routes.datagouv.opco}?SIRET__exact=${siret}`,
    {
      timeout: constants.timeout.L,
    }
  );

  const { OPCO_PROPRIETAIRE: opcoProprietaire, OPCO_GESTION: opcoGestion } =
    response.data[0] ?? {};

  // the dataset also lists établissements without any OPCO
  if (!opcoProprietaire) {
    throw new HttpNotFound(`No OPCO found for siret ${siret}`);
  }

  return { opcoProprietaire, opcoGestion };
};
