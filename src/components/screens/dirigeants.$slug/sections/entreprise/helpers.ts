import type { IEtatCivil, IPersonneMorale, IRole } from "#/models/rne/types";
import { isPersonneMorale } from "#/utils/helpers/is-personne-morale";

/**
 * A dirigeant is considered as démissionnaire when they resigned from every role
 */
export const isDemissionnaire = ({
  roles,
}: IEtatCivil | IPersonneMorale): boolean =>
  roles.length > 0 && roles.every((role) => role.estDemissionnaire);

/**
 * Commissaires aux comptes have no other role than titulaire or suppléant
 */
export const isCommissaireAuxComptes = ({
  roles,
}: IEtatCivil | IPersonneMorale): boolean =>
  roles.length > 0 &&
  roles.every(({ label }) => label.startsWith("COMMISSAIRE AUX COMPTES"));

/**
 * List ongoing roles first
 */
export const getRolesToDisplay = (roles: IRole[]): IRole[] => [
  ...roles.filter((role) => !role.estDemissionnaire),
  ...roles.filter((role) => role.estDemissionnaire),
];

/**
 * A role is a duplicate when an identical one is listed before it
 */
export const isDuplicatedRole = (
  role: IRole,
  index: number,
  roles: IRole[]
): boolean =>
  roles.findIndex(
    (other) =>
      other.label === role.label &&
      other.estDemissionnaire === role.estDemissionnaire &&
      other.dateDemission === role.dateDemission
  ) < index;

/**
 * Ongoing dirigeants first, then the ones whose identity is protected, then the
 * ones who resigned from every role
 */
const getDirigeantRank = (dirigeant: IEtatCivil | IPersonneMorale) => {
  if (isDemissionnaire(dirigeant)) {
    return 2;
  }
  return !isPersonneMorale(dirigeant) && dirigeant.isProtected ? 1 : 0;
};

export function sortDirigeants(
  a: IEtatCivil | IPersonneMorale,
  b: IEtatCivil | IPersonneMorale
): -1 | 1 | 0 {
  const rankA = getDirigeantRank(a);
  const rankB = getDirigeantRank(b);

  if (rankA !== rankB) {
    return rankA < rankB ? -1 : 1;
  }

  const roleA = getRolesToDisplay(a.roles)[0]?.label;
  const roleB = getRolesToDisplay(b.roles)[0]?.label;
  if (roleA === roleB) {
    if (isPersonneMorale(a) && isPersonneMorale(b)) {
      // same role, sort by denomination
      return a.denomination < b.denomination ? -1 : 1;
    }
    if (!(isPersonneMorale(a) || isPersonneMorale(b))) {
      // same role, sort by name
      if (a.nom === b.nom) {
        if (a.prenoms === b.prenoms) {
          return 0;
        }
        return a.prenoms < b.prenoms ? -1 : 1;
      }
      return a.nom < b.nom ? -1 : 1;
    }
  }
  if (roleA == null) {
    return 1;
  }
  if (roleB == null) {
    return -1;
  }
  if (roleA.match(/^[\d]+/) && roleB.match(/^[\d]+/)) {
    return Number.parseInt(roleA, 10) < Number.parseInt(roleB, 10) ? -1 : 1;
  }
  return roleA < roleB ? -1 : 1;
}
