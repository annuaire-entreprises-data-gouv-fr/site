import { createServerOnlyFn } from "@tanstack/react-start";
import { HttpNotFound } from "#/clients/exceptions";
import routes from "#/clients/routes";
import constants from "#/models/constants";
import { createEtablissementsList } from "#/models/core/etablissements-list";
import { estActif, IETATADMINSTRATIF } from "#/models/core/etat-administratif";
import {
  createDefaultUniteLegale,
  NotEnoughParamsException,
} from "#/models/core/types";
import type { ISearchResults } from "#/models/search";
import type SearchFilterParams from "#/models/search/search-filter-params";
import {
  isEntrepreneurIndividuelFromNatureJuridique,
  isPersonneMoraleFromNatureJuridique,
  isSiren,
  parseIntWithDefaultValue,
  verifySiren,
} from "#/utils/helpers";
import {
  libelleFromCategoriesJuridiques,
  libelleFromCodeNAFWithoutNomenclature,
} from "#/utils/helpers/formatting/labels";
import {
  etatFromEtatAdministratifInsee,
  parseDateCreationInsee,
  statuDiffusionFromStatutDiffusionInsee,
} from "#/utils/helpers/insee-variables";
import { httpGet } from "#/utils/network";
import type { IResult, ISearchResponse } from "./interface";
import {
  aggregateDirigeants,
  mapToElusModel,
  mapToEtablissement,
  mapToImmatriculation,
  mapToSiege,
  mapToTrancheEffectif,
} from "./mapToDomain";

interface ClientSearchRechercheEntreprise {
  inclureBodacc?: boolean;
  inclureEtablissements?: boolean;
  inclureImmatriculation?: boolean;
  pageEtablissements?: number;
  pageResultatsRecherche?: number;
  searchFilterParams?: SearchFilterParams;
  searchTerms: string;
}

/**
 * Get raw results for searchTerms from Sirene open API
 */
export const clientSearchRechercheEntrepriseRaw = createServerOnlyFn(
  async (
    {
      searchTerms,
      searchFilterParams,
      inclureEtablissements = false,
      inclureImmatriculation = false,
      inclureBodacc = false,
      pageResultatsRecherche = 1,
      pageEtablissements = 1,
    }: ClientSearchRechercheEntreprise,
    signal?: AbortSignal
  ): Promise<ISearchResponse> => {
    const encodedTerms = encodeURIComponent(searchTerms);

    const route =
      process.env.ALTERNATIVE_SEARCH_ROUTE ||
      `${process.env.API_RECHERCHE_ENTREPRISE_URL}${routes.rechercheEntreprise.rechercheUniteLegale}`;

    const filters = searchFilterParams?.toApiURI();

    if (!filters && (!encodedTerms || encodedTerms.length < 3)) {
      throw new NotEnoughParamsException();
    }

    let url = route;
    url += `?per_page=10&page=${pageResultatsRecherche}&q=${encodedTerms}&limite_matching_etablissements=3${
      searchFilterParams?.toApiURI() || ""
    }`;

    url += "&include_admin=admin";

    if (inclureBodacc) {
      url += ",bodacc";
    }

    if (inclureEtablissements) {
      url += ",etablissements";
    }

    if (inclureImmatriculation) {
      url += ",immatriculation";
    }

    if (inclureEtablissements && pageEtablissements) {
      url += `&page_etablissements=${pageEtablissements}`;
    }

    url += "&mtm_campaign=annuaire-entreprises-site";

    const timeout = constants.timeout.L;

    const results = await httpGet<ISearchResponse>(url, {
      timeout,
      headers: { referer: "annuaire-entreprises-site" },
      signal,
    });
    return results;
  }
);

/**
 * Get results for searchTerms from Sirene open API and map to domain
 */
const clientSearchRechercheEntreprise = async (
  {
    searchTerms,
    searchFilterParams,
    inclureEtablissements = false,
    inclureImmatriculation = false,
    inclureBodacc = false,
    pageResultatsRecherche = 1,
    pageEtablissements = 1,
  }: ClientSearchRechercheEntreprise,
  signal?: AbortSignal
): Promise<ISearchResults> => {
  const results = await clientSearchRechercheEntrepriseRaw(
    {
      searchTerms,
      searchFilterParams,
      inclureEtablissements,
      inclureImmatriculation,
      inclureBodacc,
      pageResultatsRecherche,
      pageEtablissements,
    },
    signal
  );

  if (!results.results || results.results.length === 0) {
    throw new HttpNotFound("No results");
  }
  return mapToDomainObjectNew(results, pageEtablissements);
};

const mapToDomainObjectNew = (
  data: ISearchResponse,
  pageEtablissements: number
): ISearchResults => {
  const { total_results = 0, total_pages = 0, results = [], page } = data;

  return {
    currentPage: parseIntWithDefaultValue(page as string, 1),
    resultCount: total_results,
    pageCount: total_pages,
    results: results.map((r) => mapToUniteLegale(r, pageEtablissements)),
  };
};

const mapToUniteLegale = (result: IResult, pageEtablissements: number) => {
  const {
    nature_juridique,
    siege,
    dirigeants,
    complements,
    immatriculation,
    matching_etablissements,
    categorie_entreprise,
    annee_categorie_entreprise = null,
    tranche_effectif_salarie = null,
    annee_tranche_effectif_salarie = null,
    date_creation,
    date_fermeture,
    date_mise_a_jour,
    date_mise_a_jour_insee,
    date_mise_a_jour_rne,
    statut_diffusion,
    etablissements = [],
    caractere_employeur = "",
    etat_administratif,
    nombre_etablissements_ouverts,
    tva,
    bodacc,
    opposition_diffusion_commerciale = false,
  } = result;

  const {
    collectivite_territoriale = null,
    est_bio = false,
    egapro_renseignee = false,
    est_organisme_formation = false,
    est_qualiopi = false,
    est_entrepreneur_spectacle = false,
    numero_rnf = null,
    est_ess = false,
    est_finess = false,
    est_rge = false,
    est_administration = false,
    est_uai = false,
    est_societe_mission = false,
    identifiant_association = null,
    statut_entrepreneur_spectacle = "",
    est_association = false,
    liste_idcc = [],
    liste_finess_juridique = [],
    est_siae = false,
    type_siae = "",
    est_achats_responsables = false,
    est_patrimoine_vivant = false,
    est_alim_confiance = false,
    est_avocat = false,
    bilan_ges_renseigne = false,
    a_aide_minimis = false,
    a_aide_ademe = false,
    noms_de_domaine = [],
  } = complements || {};

  const nomComplet = (result.nom_complet || "Nom inconnu").toUpperCase();

  const siren = verifySiren(result.siren);

  const colter = collectivite_territoriale
    ? {
        codeColter: collectivite_territoriale.code || null,
        codeInsee: collectivite_territoriale.code_insee || null,
        niveau: collectivite_territoriale.niveau || null,
        elus: (collectivite_territoriale?.elus || []).map(mapToElusModel),
      }
    : { codeColter: null };

  const etablissementSiege = mapToSiege(siege, nature_juridique);

  const matchingEtablissements = matching_etablissements.map(
    (matchingEtablissement) =>
      mapToEtablissement(matchingEtablissement, nature_juridique)
  );

  // case no open etablisssment
  let etatAdministratif = etatFromEtatAdministratifInsee(
    etat_administratif,
    siren
  );
  if (estActif({ etatAdministratif }) && nombre_etablissements_ouverts === 0) {
    etatAdministratif = IETATADMINSTRATIF.ACTIF_ZERO_ETABLISSEMENT;
  }

  const etablissementsList = createEtablissementsList(
    etablissements.length > 0
      ? etablissements.map((e) => mapToEtablissement(e, nature_juridique))
      : [etablissementSiege],
    pageEtablissements,
    result.nombre_etablissements,
    result.nombre_etablissements_ouverts
  );

  const estEntrepreneurIndividuel =
    isEntrepreneurIndividuelFromNatureJuridique(nature_juridique);
  const estPersonneMorale =
    isPersonneMoraleFromNatureJuridique(nature_juridique);

  const isAtLeastEmployeur =
    caractere_employeur === "O" ||
    siege?.caractere_employeur === "O" ||
    etablissements.some((e) => e.caractere_employeur === "O");

  const trancheEffectif = mapToTrancheEffectif(
    tranche_effectif_salarie,
    isAtLeastEmployeur ? "O" : caractere_employeur
  );

  return {
    ...createDefaultUniteLegale(siren),
    siege: etablissementSiege,
    matchingEtablissements,
    nombreEtablissements: result.nombre_etablissements || 1,
    nombreEtablissementsOuverts: result.nombre_etablissements_ouverts || 0,
    etablissements: etablissementsList,
    etatAdministratif,
    statutDiffusion: statuDiffusionFromStatutDiffusionInsee(
      statut_diffusion || "O",
      siren
    ),
    nomComplet,
    libelleNatureJuridique: libelleFromCategoriesJuridiques(nature_juridique),
    categorieEntreprise: categorie_entreprise,
    anneeCategorieEntreprise: annee_categorie_entreprise,
    trancheEffectif,
    anneeTrancheEffectif: annee_tranche_effectif_salarie,
    chemin: result.admin?.slug || result.siren,
    aAccesEspaceAgent: !!result.admin?.a_acces_espace_agent,
    natureJuridique: nature_juridique || "",
    libelleActivitePrincipale: libelleFromCodeNAFWithoutNomenclature(
      result.activite_principale,
      false
    ),
    libelleActivitePrincipaleNaf25: libelleFromCodeNAFWithoutNomenclature(
      result.activite_principale_naf25
    ),
    activitePrincipale: result.activite_principale,
    oppositionDiffusionCommerciale: opposition_diffusion_commerciale,
    dirigeants: aggregateDirigeants(dirigeants),
    complements: {
      estBio: est_bio,
      estEss: est_ess,
      estAdministration: est_administration,
      estEntrepreneurIndividuel,
      estPersonneMorale,
      estEntrepreneurSpectacle: est_entrepreneur_spectacle,
      statutEntrepreneurSpectacle: statut_entrepreneur_spectacle,
      estFiness: est_finess,
      egaproRenseignee: egapro_renseignee,
      estRge: est_rge,
      estOrganismeFormation: est_organisme_formation,
      estSocieteMission: est_societe_mission,
      estQualiopi: est_qualiopi,
      estAssociation: est_association,
      estUai: est_uai,
      estAchatsResponsables: est_achats_responsables,
      estEntrepriseInclusive: est_siae,
      typeEntrepriseInclusive: type_siae,
      estPatrimoineVivant: est_patrimoine_vivant,
      estAlimConfiance: est_alim_confiance,
      bilanGesRenseigne: bilan_ges_renseigne,
      idFinessJuridiques: liste_finess_juridique,
      aAideMinimis: a_aide_minimis,
      aAideADEME: a_aide_ademe,
      estAvocat: est_avocat,
      numeroRnf: numero_rnf,
      nomsDomaine: noms_de_domaine,
    },
    immatriculation: mapToImmatriculation(immatriculation),
    association: {
      idAssociation: identifiant_association,
      data: null,
    },
    colter,
    dateCreation: parseDateCreationInsee(date_creation),
    dateDerniereMiseAJour: date_mise_a_jour || "",
    dateMiseAJourInsee: date_mise_a_jour_insee || "",
    dateMiseAJourInpi: date_mise_a_jour_rne || "",
    dateFermeture: date_fermeture ?? "",
    listeIdcc: (liste_idcc || []).map((idcc) => ({ idcc, title: "" })),
    tva,
    bodacc: bodacc
      ? {
          radiation: bodacc.radiation
            ? {
                estRadie: bodacc.radiation.est_radie,
                idAnnonce: bodacc.radiation.id_annonce,
                date: bodacc.radiation.date,
              }
            : null,
          procedureCollective: bodacc.procedure_collective
            ? {
                statut: bodacc.procedure_collective.statut,
                idAnnonce: bodacc.procedure_collective.id_annonce,
                date: bodacc.procedure_collective.date,
              }
            : null,
        }
      : null,
    sirenConserve:
      result.siren_conserve && isSiren(result.siren_conserve)
        ? result.siren_conserve
        : null,
  };
};

export default clientSearchRechercheEntreprise;
