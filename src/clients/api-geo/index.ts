import routes from "#/clients/routes";
import constants from "#/models/constants";
import type { Siren } from "#/utils/helpers";
import { httpGet } from "#/utils/network";
import { HttpNotFound } from "../exceptions";
import type {
  GeoCommuneResponse,
  GeoEPCIResponse,
  IGeoCommune,
  IGeoEPCI,
} from "./interface";

/**
 * GEO
 * https://geo.api.gouv.fr/
 */
export const clientGeoCommuneBySiren = async (
  siren: Siren
): Promise<IGeoCommune> => {
  const route = routes.geo.commune(siren);
  const [commune] = await httpGet<GeoCommuneResponse[]>(route, {
    timeout: constants.timeout.XL,
  });

  if (!commune) {
    throw new HttpNotFound(`commune not found for siren ${siren}`);
  }

  return commune;
};

export const clientGeoEpci = async (siren: Siren): Promise<IGeoEPCI> => {
  const route = routes.geo.epci(siren);
  return httpGet<GeoEPCIResponse>(route, {
    timeout: constants.timeout.XL,
  });
};
