import routes from "#/clients/routes";
import type { IAgentScope } from "#/models/authentication/agent/scopes/constants";
import type { IDirigeants } from "#/models/rne/types";
import {
  formatFirstNames,
  formatLastName,
  formatRole,
  type Siren,
} from "#/utils/helpers";
import { isPersonneMorale } from "#/utils/helpers/is-personne-morale";
import clientAPIEntreprise, {
  type IAPIEntrepriseResponse,
} from "../client.server";
export type IAPIEntrepriseMandatairesRCS = IAPIEntrepriseResponse<
  IAPIEntrepriseResponse<
    | {
        type: "personne_physique";
        fonction: string; // "PRESIDENT",
        nom: string; // "GAUQUELIN",
        prenom: string; // "ARNAUD",
        date_naissance: string; // "1969-08-24",
        date_naissance_timestamp: number; // -11235600,
        lieu_naissance: string; // "FLERS",
        pays_naissance: string; // "FRANCE",
        code_pays_naissance: string; // "FR",
        nationalite: string; // "FRANCAISE",
        code_nationalite: string; // "FR"
      }
    | {
        type: "personne_morale"; // "personne_morale",
        numero_identification: string; // "784824153",
        fonction: string; // "COMMISSAIRE AUX COMPTES TITULAIRE",
        raison_sociale: string; // "MAZARS - SOCIETE ANONYME A DIRECTOIRE ET CONSEIL DE SURVEILLANCE",
        code_greffe: string; // "9201",
        libelle_greffe: string; // "NANTERRE"
      }
  >[]
>;

/**
 * GET documents from API Entreprise
 */
export const clientApiEntrepriseMandatairesRCS = async (
  siren: Siren,
  scope: IAgentScope | null
) =>
  await clientAPIEntreprise<IAPIEntrepriseMandatairesRCS, IDirigeants>(
    routes.apiEntreprise.mandatairesRCS(siren),
    mapToDomainObject,
    { scope }
  );

const mapToDomainObject = (
  response: IAPIEntrepriseMandatairesRCS
): IDirigeants => {
  const newDirigeants: IDirigeants = [];

  for (const { data: dirigeant } of response.data) {
    if (dirigeant.type === "personne_physique") {
      const { prenom, prenoms } = formatFirstNames(dirigeant.prenom, " ");
      const nom = formatLastName(dirigeant.nom);

      const existingDirigeant = newDirigeants.find(
        (item) =>
          !isPersonneMorale(item) &&
          item.prenoms === prenoms &&
          item.nom === nom &&
          item.dateNaissance === dirigeant.date_naissance
      );

      if (existingDirigeant) {
        existingDirigeant.roles.push({
          label: formatRole(dirigeant.fonction),
          estDemissionnaire: false,
          dateDemission: null,
        });
      } else {
        newDirigeants.push({
          sexe: null,
          nom: formatLastName(dirigeant.nom),
          prenom,
          prenoms,
          roles: [
            {
              label: formatRole(dirigeant.fonction),
              estDemissionnaire: false,
              dateDemission: null,
            },
          ],
          lieuNaissance: dirigeant.lieu_naissance,
          dateNaissance: dirigeant.date_naissance,
          dateNaissancePartial: dirigeant.date_naissance?.slice(0, 7),
        });
      }
    } else {
      const existingDirigeant = newDirigeants.find(
        (item) =>
          isPersonneMorale(item) &&
          item.siren === dirigeant.numero_identification &&
          // foreign companies and public bodies may have no siren
          (item.siren || item.denomination === dirigeant.raison_sociale)
      );

      if (existingDirigeant) {
        existingDirigeant.roles.push({
          label: formatRole(dirigeant.fonction),
          estDemissionnaire: false,
          dateDemission: null,
        });
      } else {
        newDirigeants.push({
          siren: dirigeant.numero_identification,
          denomination: dirigeant.raison_sociale,
          natureJuridique: null,
          roles: [
            {
              label: formatRole(dirigeant.fonction),
              estDemissionnaire: false,
              dateDemission: null,
            },
          ],
        });
      }
    }
  }

  return newDirigeants;
};
