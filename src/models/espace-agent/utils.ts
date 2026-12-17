import { HttpNotFound } from "#/clients/exceptions";
import { EAdministration } from "#/models/administrations/e-administration";
import { APINotRespondingFactory } from "#/models/api-not-responding";
import {
  FetchRessourceException,
  type IExceptionContext,
} from "#/models/exceptions";
import type {
  IDirigeants,
  IDirigeantsMergedIGInpi,
  IEtatCivil,
  IEtatCivilMergedIGInpi,
  IPersonneMorale,
  IPersonneMoraleMergedIGInpi,
  IRole,
} from "#/models/rne/types";
import { isPersonneMorale } from "#/utils/helpers/is-personne-morale";
import { logErrorInSentry } from "#/utils/sentry";

export function handleApiEntrepriseError(
  e: any,
  context: IExceptionContext & { apiResource: string }
) {
  if (e instanceof HttpNotFound) {
    return APINotRespondingFactory(EAdministration.DINUM, 404);
  }

  logErrorInSentry(
    new FetchRessourceException({
      cause: e,
      ressource: "APIEntreprise",
      context,
      administration: EAdministration.DINUM,
    })
  );
  return APINotRespondingFactory(EAdministration.DINUM, e.status || 500);
}

const createUniqueKey = (dirigeant: IEtatCivil | IPersonneMorale): string => {
  if ("siren" in dirigeant) {
    return `pm-${dirigeant.siren}`;
  }
  const prenoms = dirigeant.prenoms || "";
  const nom = dirigeant.nom || "";

  const hasNomDeNaissanceMatch = nom.match(/\(([^)]+)\)/);
  const nomDeNaissance = hasNomDeNaissanceMatch
    ? hasNomDeNaissanceMatch[1]
    : nom;

  const partialDate =
    dirigeant.dateNaissancePartial ||
    dirigeant.dateNaissance?.slice(0, 7) ||
    "";
  return `pf-${prenoms}-${nomDeNaissance}-${partialDate}`;
};

export const mergeDirigeants = ({
  rne: dirigeantsRNE,
  rcs: dirigeantsRCS,
}: {
  rne: IDirigeants;
  rcs: IDirigeants;
}): IDirigeantsMergedIGInpi => {
  const mergeRolesData: Record<string, Record<string, IRole>> = {};

  const dirigeantsRNEResult: (
    | IEtatCivilMergedIGInpi
    | IPersonneMoraleMergedIGInpi
  )[] = [];
  const dirigeantsRCSResult: (
    | IEtatCivilMergedIGInpi
    | IPersonneMoraleMergedIGInpi
  )[] = [];

  for (const dirigeant of dirigeantsRCS) {
    const currentDirigeantKey = createUniqueKey(dirigeant);
    const role = dirigeant.role || "";

    dirigeantsRCSResult.push({
      ...dirigeant,
      isInIg: true,
      isInInpi: false,
      roles: [],
    });

    if (!mergeRolesData[currentDirigeantKey]) {
      mergeRolesData[currentDirigeantKey] = {};
    }
    const foundCleanedRole = mergeRolesData[currentDirigeantKey][role];
    if (role !== "") {
      if (foundCleanedRole) {
        foundCleanedRole.isInIg = true;
      } else {
        mergeRolesData[currentDirigeantKey][role] = {
          label: role,
          isInInpi: false,
          isInIg: true,
        };
      }
    }
  }

  for (const dirigeant of dirigeantsRNE) {
    const currentDirigeantKey = createUniqueKey(dirigeant);
    const role = dirigeant.role || "";

    const foundDirigeant = dirigeantsRCSResult.find(
      (d) => createUniqueKey(d) === currentDirigeantKey
    );

    if (foundDirigeant) {
      foundDirigeant.isInInpi = true;
      if (!(isPersonneMorale(dirigeant) || isPersonneMorale(foundDirigeant))) {
        foundDirigeant.nom = dirigeant.nom;
      }
    } else {
      dirigeantsRNEResult.push({
        ...dirigeant,
        isInInpi: true,
        isInIg: false,
        roles: [],
      });
    }

    if (!mergeRolesData[currentDirigeantKey]) {
      mergeRolesData[currentDirigeantKey] = {};
    }
    const foundCleanedRole = mergeRolesData[currentDirigeantKey][role];
    if (role !== "") {
      if (foundCleanedRole) {
        foundCleanedRole.isInInpi = true;
      } else {
        mergeRolesData[currentDirigeantKey][role] = {
          label: role,
          isInInpi: true,
          isInIg: false,
        };
      }
    }
  }

  return [...dirigeantsRNEResult, ...dirigeantsRCSResult].map((dirigeant) => ({
    ...dirigeant,
    roles: Object.values(mergeRolesData[createUniqueKey(dirigeant)]),
  }));
};
