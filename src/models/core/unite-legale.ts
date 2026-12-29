import { clientUniteLegaleIG } from "#/clients/api-proxy/greffe";
import { clientRNEImmatriculationDate } from "#/clients/api-proxy/rne";
import {
  HttpBadRequestError,
  HttpForbiddenError,
  HttpNotFound,
  HttpServerError,
} from "#/clients/exceptions";
import { clientUniteLegaleRechercheEntreprise } from "#/clients/recherche-entreprise/siren";
import { clientUniteLegaleInsee } from "#/clients/sirene-insee/siren";
import { getIdccTitle } from "#/models/conventions-collectives";
import { createEtablissementsList } from "#/models/core/etablissements-list";
import { estActif, IETATADMINSTRATIF } from "#/models/core/etat-administratif";
import { getProtectedSiren, isProtectedSiren } from "#/models/protected-siren";
import {
  isLuhnValid,
  isPersonneMoraleFromNatureJuridique,
  type Siren,
  verifySiren,
} from "#/utils/helpers";
import {
  logFatalErrorInSentry,
  logInfoInSentry,
  logWarningInSentry,
} from "#/utils/sentry";
import getSession from "#/utils/server-side-helper/get-session";
import { EAdministration } from "../administrations/e-administration";
import {
  APINotRespondingFactory,
  type IAPINotRespondingError,
  isAPI404,
  isAPINotResponding,
} from "../api-not-responding";
import { FetchRessourceException, Information } from "../exceptions";
import {
  anonymiseUniteLegale,
  estDiffusible,
  ISTATUTDIFFUSION,
} from "./diffusion";
import { shouldUseInsee } from "./index.server";
import {
  createDefaultUniteLegale,
  type IEtablissement,
  type IUniteLegale,
  isEntrepreneurIndividuel,
  SirenNotFoundError,
} from "./types";

/**
 * PUBLIC METHODS
 */

interface IUniteLegaleOptions {
  isBot: boolean;
  page?: number;
}

/**
 * Return an uniteLegale if and only if siren is valid and exists otherwise throw SirenInvalid or SirenNotFound errors
 *
 */
export const getUniteLegaleFromSlug = async (
  slug: string,
  options: IUniteLegaleOptions
): Promise<IUniteLegale> => {
  const { isBot = false, page = 1 } = options;
  const builder = new UniteLegaleBuilder(slug, isBot, page);

  const uniteLegale = await builder.build();
  const session = await getSession();
  const protectedSiren = await getProtectedSiren(uniteLegale.siren);

  return anonymiseUniteLegale(uniteLegale, session, protectedSiren);
};

class UniteLegaleBuilder {
  private readonly _siren: Siren;
  private readonly _isBot: boolean;
  private readonly _page: number;

  constructor(slug: string, isBot = false, page = 1) {
    this._siren = verifySiren(slug);
    this._isBot = isBot;
    this._page = page;
  }

  build = async () => {
    let uniteLegale = await this.fetchFromClients();

    if (
      (await isProtectedSiren(uniteLegale.siren)) &&
      estDiffusible(uniteLegale)
    ) {
      // Insee can restrict an individual establishment independently of its SIREN.
      const protectIfDiffusible = (etablissement: IEtablissement) =>
        estDiffusible(etablissement)
          ? { ...etablissement, statutDiffusion: ISTATUTDIFFUSION.PROTECTED }
          : etablissement;
      uniteLegale = {
        ...uniteLegale,
        statutDiffusion: ISTATUTDIFFUSION.PROTECTED,
        siege: protectIfDiffusible(uniteLegale.siege),
        etablissements: createEtablissementsList(
          uniteLegale.etablissements.all.map(protectIfDiffusible),
          uniteLegale.etablissements.currentEtablissementPage,
          uniteLegale.etablissements.nombreEtablissements,
          uniteLegale.etablissements.nombreEtablissementsOuverts
        ),
      };
    }

    // en sommeil
    if (
      estActif(uniteLegale) &&
      uniteLegale.etablissements.nombreEtablissementsOuverts === 0
    ) {
      uniteLegale.etatAdministratif =
        IETATADMINSTRATIF.ACTIF_ZERO_ETABLISSEMENT;
    }

    // idcc
    uniteLegale.listeIdcc = await Promise.all(
      uniteLegale.listeIdcc.map(
        async ({ idcc }) => await getIdccTitle(uniteLegale.siren, idcc)
      )
    );

    return uniteLegale;
  };

  fetchFromClients = async (): Promise<IUniteLegale> => {
    const shouldRetry = true;
    const uniteLegaleRechercheEntreprise =
      await fetchUniteLegaleFromRechercheEntreprise(
        this._siren,
        this._page,
        shouldRetry
      );

    const isProtected = await isProtectedSiren(this._siren);

    const useInsee = shouldUseInsee(
      uniteLegaleRechercheEntreprise,
      this._isBot,
      (ul: IUniteLegale) =>
        // the ul object does not have statutDiffusion mapped to protected yet, so we need to check if the siren is protected
        !estDiffusible(ul) || isProtected || isEntrepreneurIndividuel(ul),
      (ul: IUniteLegale) => {
        // checks for inconsistency in recherche response - needs a validation from sirene API
        // - no dateMiseAJourInsee CAN mean there are two siren for this UL
        // - no siege siret means CAN mean siege might be corrupted
        return !(ul.dateMiseAJourInsee && ul.siege.siret);
      }
    );

    if (!useInsee) {
      if (isAPI404(uniteLegaleRechercheEntreprise)) {
        return this.fallBackOnIG();
      }
      if (isAPINotResponding(uniteLegaleRechercheEntreprise)) {
        throw new HttpServerError("Recherche failed, return 500");
      }
      return uniteLegaleRechercheEntreprise;
    }

    const uniteLegaleInsee = await fetchUniteLegaleFromInsee(
      this._siren,
      this._page,
      false
    );

    /**
     * Nowhere to be found
     */
    if (
      isAPI404(uniteLegaleRechercheEntreprise) &&
      isAPI404(uniteLegaleInsee)
    ) {
      return this.fallBackOnIG();
    }

    /**
     * Siren in RNE, not in Sirene
     */
    if (
      isAPI404(uniteLegaleInsee) &&
      !isAPINotResponding(uniteLegaleRechercheEntreprise)
    ) {
      return uniteLegaleRechercheEntreprise;
    }

    if (isAPINotResponding(uniteLegaleInsee)) {
      /***
       * Sirene Insee failed
       */
      if (isAPI404(uniteLegaleRechercheEntreprise)) {
        return this.fallBackOnIG();
      }
      if (isAPINotResponding(uniteLegaleRechercheEntreprise)) {
        throw new HttpServerError("Both API failed");
      }
      return uniteLegaleRechercheEntreprise;
    }
    /**
     * Sirene succeed but siren not in recherhce or recherche failed
     */
    if (
      isAPINotResponding(uniteLegaleRechercheEntreprise) ||
      isAPI404(uniteLegaleRechercheEntreprise)
    ) {
      logWarningInSentry(
        new FetchRessourceException({
          ressource: "UniteLegaleRecherche",
          administration: EAdministration.DINUM,
          message: "Fail to find siren in recherche API",
          context: {
            siren: this._siren,
          },
        })
      );

      try {
        const { dateMiseAJourInpi } = await clientRNEImmatriculationDate(
          this._siren
        );
        return {
          ...uniteLegaleInsee,
          dateMiseAJourInpi,
        };
      } catch {
        return uniteLegaleInsee;
      }
    }

    const siegeInsee = uniteLegaleInsee.siege;
    const siegeRechercheEntreprise = uniteLegaleRechercheEntreprise.siege;

    /**
     * Default case, both API answered
     */
    return {
      ...uniteLegaleInsee,
      siege: {
        ...siegeInsee,
        complements: {
          ...siegeInsee.complements,
          // Insee does not know about OPCO
          aOpco:
            siegeInsee.siret === siegeRechercheEntreprise.siret &&
            siegeRechercheEntreprise.complements.aOpco,
        },
      },
      // The uniteLegale from rechercheEntreprise properly removes sigle for non diffusible personnes morales
      nomComplet: isPersonneMoraleFromNatureJuridique(
        uniteLegaleInsee.natureJuridique
      )
        ? (uniteLegaleRechercheEntreprise.nomComplet ??
          uniteLegaleInsee.nomComplet)
        : uniteLegaleInsee.nomComplet,
      complements: {
        ...uniteLegaleInsee?.complements,
        ...uniteLegaleRechercheEntreprise.complements,
      },
      colter: {
        ...uniteLegaleInsee?.colter,
        ...uniteLegaleRechercheEntreprise.colter,
      },
      immatriculation: uniteLegaleRechercheEntreprise.immatriculation,
      chemin: uniteLegaleRechercheEntreprise.chemin,
      listeIdcc: uniteLegaleRechercheEntreprise.listeIdcc,
      dateDerniereMiseAJour:
        uniteLegaleRechercheEntreprise.dateDerniereMiseAJour,
      dateMiseAJourInsee:
        uniteLegaleInsee.dateMiseAJourInsee ??
        uniteLegaleRechercheEntreprise.dateMiseAJourInsee,
      dateMiseAJourInpi: uniteLegaleRechercheEntreprise.dateMiseAJourInpi,
      bodacc: uniteLegaleRechercheEntreprise.bodacc,
      tva: uniteLegaleRechercheEntreprise.tva,
    };
  };

  /**
   * last resort - only when not found in other API
   */
  fallBackOnIG = async () => {
    if (!isLuhnValid(this._siren)) {
      throw new SirenNotFoundError(this._siren);
    }

    const uniteLegaleGreffe = await fetchUniteLegaleFromIG(this._siren);

    if (isAPINotResponding(uniteLegaleGreffe)) {
      throw new SirenNotFoundError(this._siren);
    }
    logInfoInSentry(
      new Information({
        name: "Fallback on IG",
        message: "Not found in RNE or Sirene, but found in IG",
        context: {
          siren: this._siren,
        },
      })
    );

    return uniteLegaleGreffe;
  };
}

//=========================
//        API calls
//=========================

/**
 * Fetch Unite Legale from Sirene Recherche Entreprise
 */

export const fetchUniteLegaleFromRechercheEntreprise = async (
  siren: Siren,
  pageEtablissements: number,
  shouldRetry: boolean
): Promise<IUniteLegale | IAPINotRespondingError> => {
  try {
    return await clientUniteLegaleRechercheEntreprise(
      siren,
      pageEtablissements
    );
  } catch (e: any) {
    if (e instanceof HttpNotFound) {
      return APINotRespondingFactory(EAdministration.DINUM, 404);
    }
    if (shouldRetry) {
      const shouldRetryAgain = false;
      return await fetchUniteLegaleFromRechercheEntreprise(
        siren,
        pageEtablissements,
        shouldRetryAgain
      );
    }
    logFatalErrorInSentry(
      new FetchRessourceException({
        cause: e,
        ressource: "UniteLegale",
        administration: EAdministration.DINUM,
        context: {
          siren,
        },
      })
    );

    return APINotRespondingFactory(EAdministration.DINUM, 500);
  }
};

/**
 * Fetch Unite Legale from Sirene INSEE
 */
const fetchUniteLegaleFromInsee = async (
  siren: Siren,
  page: number,
  useFallback: boolean
): Promise<IUniteLegale | IAPINotRespondingError> => {
  try {
    return await clientUniteLegaleInsee(siren, page, useFallback);
  } catch (e: any) {
    if (e instanceof HttpForbiddenError) {
      const uniteLegale = createDefaultUniteLegale(siren);
      uniteLegale.statutDiffusion = ISTATUTDIFFUSION.NON_DIFF_STRICT;
      uniteLegale.nomComplet = "Entreprise non-diffusée";

      return uniteLegale;
    }
    if (e instanceof HttpNotFound) {
      return APINotRespondingFactory(EAdministration.INSEE, 404);
    }

    if (!useFallback) {
      return await fetchUniteLegaleFromInsee(siren, page, true);
    }

    logWarningInSentry(
      new FetchRessourceException({
        ressource: "UniteLegaleInsee",
        administration: EAdministration.INSEE,
        message: `Fail to fetch from INSEE ${
          useFallback ? "fallback" : ""
        } API`,
        cause: e,
        context: {
          siren,
        },
      })
    );

    return APINotRespondingFactory(EAdministration.INSEE, 500);
  }
};

/**
 * Fetch Unite Legale from IG
 */
const fetchUniteLegaleFromIG = async (
  siren: Siren
): Promise<IUniteLegale | IAPINotRespondingError> => {
  try {
    return await clientUniteLegaleIG(siren);
  } catch (e: any) {
    // not found or not a valid siren
    if (e instanceof HttpNotFound || e instanceof HttpBadRequestError) {
      return APINotRespondingFactory(EAdministration.INFOGREFFE, 404);
    }

    logWarningInSentry(
      new FetchRessourceException({
        ressource: "UniteLegaleGreffe",
        administration: EAdministration.INFOGREFFE,
        message: "Fail to fetch from IG API",
        cause: e,
        context: {
          siren,
        },
      })
    );

    return APINotRespondingFactory(EAdministration.INFOGREFFE, 500);
  }
};
