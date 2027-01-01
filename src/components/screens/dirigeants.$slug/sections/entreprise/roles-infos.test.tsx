import { cleanup, render, screen } from "@testing-library/react";
import type { IEtatCivil, IRole } from "#/models/rne/types";
import { isCommissaireAuxComptes, sortDirigeants } from "./helpers";
import RolesInfos from "./roles-infos";

const createRole = (
  label: string,
  dateDemission: string | null = null,
  estDemissionnaire = !!dateDemission
): IRole => ({ label, dateDemission, estDemissionnaire });

const createDirigeant = (nom: string, roles: IRole[]): IEtatCivil => ({
  sexe: null,
  nom,
  prenom: "Jean",
  prenoms: "Jean",
  roles,
});

const getDisplayedRoles = () =>
  screen.getAllByRole("listitem").map((item) => item.textContent);

afterEach(cleanup);

describe("RolesInfos", () => {
  it("lists ongoing roles first, then the resigned ones with their date", () => {
    render(
      <RolesInfos
        roles={[
          createRole("DIRECTEUR", "2024-03-04"),
          createRole("TRESORIER", null, true),
          createRole("PRESIDENT"),
        ]}
      />
    );

    expect(getDisplayedRoles()).toEqual([
      "PRESIDENT",
      "DIRECTEUR Démissionnaire depuis le 4 mars 2024",
      "TRESORIER Démissionnaire",
    ]);
  });

  it("displays identical roles and flags the repeated ones", () => {
    render(
      <RolesInfos
        roles={[
          createRole("DIRECTEUR", "2024-03-04"),
          createRole("PRESIDENT"),
          createRole("DIRECTEUR", "2024-03-04"),
          createRole("PRESIDENT"),
          createRole("PRESIDENT"),
        ]}
      />
    );

    expect(getDisplayedRoles()).toEqual([
      "PRESIDENT",
      "PRESIDENT (doublon)",
      "PRESIDENT (doublon)",
      "DIRECTEUR Démissionnaire depuis le 4 mars 2024",
      "DIRECTEUR Démissionnaire depuis le 4 mars 2024 (doublon)",
    ]);
  });

  it("does not flag the same role with another resignation status or date", () => {
    render(
      <RolesInfos
        roles={[
          createRole("PRESIDENT"),
          createRole("PRESIDENT", "2024-03-04"),
          createRole("PRESIDENT", "2020-01-15"),
        ]}
      />
    );

    expect(getDisplayedRoles()).toEqual([
      "PRESIDENT",
      "PRESIDENT Démissionnaire depuis le 4 mars 2024",
      "PRESIDENT Démissionnaire depuis le 15 janvier 2020",
    ]);
  });

  it("displays a placeholder when the role is unknown", () => {
    render(<RolesInfos roles={[createRole("")]} />);

    expect(getDisplayedRoles()).toEqual(["Non renseigné"]);
  });
});

describe("sortDirigeants", () => {
  it("puts protected identities, then fully resigned dirigeants, last", () => {
    const dirigeants = [
      createDirigeant("DEMISSIONNAIRE", [
        createRole("ADMINISTRATEUR", "2024-03-04"),
      ]),
      {
        ...createDirigeant("PROTEGE", [createRole("ADMINISTRATEUR")]),
        isProtected: true,
      },
      createDirigeant("PRESIDENT", [createRole("PRESIDENT")]),
      createDirigeant("DIRECTEUR", [
        createRole("ADMINISTRATEUR", "2024-03-04"),
        createRole("DIRECTEUR"),
      ]),
    ];

    expect(dirigeants.sort(sortDirigeants).map(({ nom }) => nom)).toEqual([
      "DIRECTEUR",
      "PRESIDENT",
      "PROTEGE",
      "DEMISSIONNAIRE",
    ]);
  });
});

describe("isCommissaireAuxComptes", () => {
  it.each([
    [["COMMISSAIRE AUX COMPTES TITULAIRE"], true],
    [["COMMISSAIRE AUX COMPTES SUPPLEANT"], true],
    [
      [
        "COMMISSAIRE AUX COMPTES TITULAIRE",
        "COMMISSAIRE AUX COMPTES SUPPLEANT",
      ],
      true,
    ],
    [["COMMISSAIRE AUX COMPTES TITULAIRE", "ADMINISTRATEUR"], false],
    [["PRESIDENT"], false],
    [[], false],
  ])("%j is %s", (labels, expected) => {
    expect(
      isCommissaireAuxComptes(
        createDirigeant(
          "NOM",
          labels.map((label) => createRole(label))
        )
      )
    ).toBe(expected);
  });
});
