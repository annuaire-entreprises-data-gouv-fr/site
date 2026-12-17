import routes from "#/clients/routes";
import type { IAgentScope } from "#/models/authentication/agent/scopes/constants";
import type {
  IDirigeantFondation,
  IFondationsRestreintes,
} from "#/models/espace-agent/fondations-restreintes/types";
import type { UseCase } from "#/models/use-cases";
import clientAPIEntreprise from "../client.server";
import type { IAPIEntrepriseFondationsRestreintes } from "./types";

/**
 * GET restricted foundation data from API Entreprise by SIREN, SIRET or RNF.
 */
export async function clientApiEntrepriseFondationsRestreintes(
  sirenOrSiretOrRnf: string,
  scope: IAgentScope | null,
  useCase?: UseCase
) {
  return await clientAPIEntreprise<
    IAPIEntrepriseFondationsRestreintes,
    IFondationsRestreintes
  >(
    routes.apiEntreprise.fondationsRestreintes(sirenOrSiretOrRnf),
    mapToDomainObject,
    { scope, useCase }
  );
}

const mapDirigeant = (
  dirigeant: NonNullable<
    IAPIEntrepriseFondationsRestreintes["data"]["beneficiaires_effectifs"]
  >[number]
): IDirigeantFondation => ({
  nom: dirigeant.nom,
  prenom: dirigeant.prenom,
  fonction: dirigeant.fonction,
  qualite: dirigeant.qualite,
  dateNaissance: dirigeant.date_naissance,
  nationalite: dirigeant.nationalite,
  paysResidence: dirigeant.pays_residence,
  profession: dirigeant.profession,
  dateEntreeFonction: dirigeant.date_entree_fonction,
  dateSortieFonction: dirigeant.date_sortie_fonction,
  fondateur: dirigeant.fondateur,
  adresseDomiciliation: dirigeant.adresse_domiciliation
    ? {
        adresseComplete: dirigeant.adresse_domiciliation.adresse_complete,
        pays: dirigeant.adresse_domiciliation.pays,
      }
    : undefined,
});

export const mapToDomainObject = ({
  data,
}: IAPIEntrepriseFondationsRestreintes): IFondationsRestreintes => ({
  dirigeants: data.dirigeants.map((dirigeant) => ({
    nom: dirigeant.nom,
    prenom: dirigeant.prenom,
    fonction: dirigeant.fonction,
    qualite: dirigeant.qualite,
  })),
  beneficiairesEffectifs:
    data.beneficiaires_effectifs && data.beneficiaires_effectifs.length > 0
      ? data.beneficiaires_effectifs.map(mapDirigeant).sort((a, b) => {
          if (a.dateSortieFonction && !b.dateSortieFonction) {
            return 1;
          }
          if (!a.dateSortieFonction && b.dateSortieFonction) {
            return -1;
          }
          return 0;
        })
      : null,
  filiation: data.filiation.map((lien) => ({
    typeOperation: lien.type_operation,
    identifiant: lien.identifiant,
  })),
  situationFinanciere: {
    anneesSubventionsPubliques:
      data.situation_financiere.annees_subventions_publiques,
    anneesAppelGenerositePublique:
      data.situation_financiere.annees_appel_generosite_publique ?? null,
    anneesFinancementsEtrangers:
      data.situation_financiere.annees_financements_etrangers ?? null,
  },
  documents: data.documents.map((document) => ({
    id: document.id,
    type: document.type,
    nomOriginal: document.nom_original,
    typeMime: document.type_mime,
    taille: document.taille,
    dateEffet: document.date_effet,
    dateDepot: document.date_depot,
    url: document.url,
  })),
});
