import type { IDirigeants, IEtatCivil, IRole } from "#/models/rne/types";
import { mergeDirigeants } from "./utils";

const createRole = (label: string, dateDemission: string | null = null) => ({
  label,
  dateDemission,
  estDemissionnaire: !!dateDemission,
});

const expectedRole = (
  label: string,
  { isInIg, isInInpi }: Pick<IRole, "isInIg" | "isInInpi">,
  dateDemission: string | null = null
) => ({ ...createRole(label, dateDemission), isInIg, isInInpi });

describe("mergeDirigeants", () => {
  const dirigeant: IEtatCivil = {
    sexe: "M",
    nom: "DOE",
    prenom: "John",
    prenoms: "John",
    roles: [createRole("Président")],
    lieuNaissance: "Paris",
    dateNaissance: "1980-01-01",
  };

  it.each([
    {
      source: "RNE",
      rcs: [],
      rne: [dirigeant],
      isInIg: false,
      isInInpi: true,
    },
    {
      source: "RCS",
      rcs: [dirigeant],
      rne: [],
      isInIg: true,
      isInInpi: false,
    },
  ])(
    "marks the director and role as $source only",
    ({ rcs, rne, isInIg, isInInpi }) => {
      expect(mergeDirigeants({ rcs, rne })).toEqual([
        expect.objectContaining({
          isInIg,
          isInInpi,
          roles: [expectedRole("Président", { isInIg, isInInpi })],
        }),
      ]);
    }
  );

  it.each([
    { source: "RNE", isInIg: false, isInInpi: true },
    { source: "RCS", isInIg: true, isInInpi: false },
  ])(
    "same dirigeant, two roles, $source only",
    ({ source, isInIg, isInInpi }) => {
      const dirigeants: IDirigeants = [
        {
          ...dirigeant,
          roles: [createRole("Président"), createRole("Directeur Général")],
        },
      ];

      const merged = mergeDirigeants({
        rcs: source === "RCS" ? dirigeants : [],
        rne: source === "RNE" ? dirigeants : [],
      });

      expect(merged).toHaveLength(1);
      expect(merged[0]).toMatchObject({ isInIg, isInInpi });
      expect(merged[0].roles).toEqual([
        expectedRole("Président", { isInIg, isInInpi }),
        expectedRole("Directeur Général", { isInIg, isInInpi }),
      ]);
    }
  );

  it("same dirigeant, two roles, two sources", () => {
    const merged = mergeDirigeants({
      rcs: [dirigeant],
      rne: [{ ...dirigeant, roles: [createRole("Directeur Général")] }],
    });

    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({ isInIg: true, isInInpi: true });
    expect(merged[0].roles).toEqual([
      expectedRole("Président", { isInIg: true, isInInpi: false }),
      expectedRole("Directeur Général", { isInIg: false, isInInpi: true }),
    ]);
  });

  it("same dirigeant, same role, two sources", () => {
    const merged = mergeDirigeants({ rcs: [dirigeant], rne: [dirigeant] });

    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({ isInIg: true, isInInpi: true });
    expect(merged[0].roles).toEqual([
      expectedRole("Président", { isInIg: true, isInInpi: true }),
    ]);
  });

  it("same dirigeant but one with birth name, same role, two sources", () => {
    const merged = mergeDirigeants({
      rcs: [dirigeant],
      rne: [{ ...dirigeant, nom: "SMITH (DOE)" }],
    });

    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({
      nom: "SMITH (DOE)",
      isInIg: true,
      isInInpi: true,
    });
    expect(merged[0].roles).toEqual([
      expectedRole("Président", { isInIg: true, isInInpi: true }),
    ]);
  });

  it("two dirigeants (one company and one person), two sources", () => {
    const merged = mergeDirigeants({
      rcs: [
        {
          siren: "123456789",
          denomination: "Company A",
          natureJuridique: "SARL",
          roles: [createRole("Directeur Général")],
        },
      ],
      rne: [dirigeant],
    });

    expect(merged).toHaveLength(2);
    expect(merged).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          siren: "123456789",
          isInIg: true,
          isInInpi: false,
          roles: [
            expectedRole("Directeur Général", {
              isInIg: true,
              isInInpi: false,
            }),
          ],
        }),
        expect.objectContaining({
          nom: "DOE",
          prenoms: "John",
          isInIg: false,
          isInInpi: true,
          roles: [expectedRole("Président", { isInIg: false, isInInpi: true })],
        }),
      ])
    );
  });

  it("two dirigeants (two persons), two sources", () => {
    const merged = mergeDirigeants({
      rcs: [
        {
          sexe: "F",
          nom: "SMITH",
          prenom: "Jane",
          prenoms: "Jane",
          roles: [createRole("CTO")],
          lieuNaissance: "Lyon",
          dateNaissance: "1990-05-15",
        },
      ],
      rne: [{ ...dirigeant, roles: [createRole("CEO")] }],
    });

    expect(merged).toHaveLength(2);
    expect(merged).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          nom: "SMITH",
          prenom: "Jane",
          prenoms: "Jane",
          isInIg: true,
          isInInpi: false,
          roles: [expectedRole("CTO", { isInIg: true, isInInpi: false })],
        }),
        expect.objectContaining({
          nom: "DOE",
          prenom: "John",
          prenoms: "John",
          isInIg: false,
          isInInpi: true,
          roles: [expectedRole("CEO", { isInIg: false, isInInpi: true })],
        }),
      ])
    );
  });

  it("two companies without siren are not merged together", () => {
    const company = {
      siren: "",
      denomination: "L'ETAT",
      natureJuridique: null,
      roles: [createRole("Administrateur")],
    };

    const merged = mergeDirigeants({
      rcs: [company],
      rne: [company, { ...company, denomination: "CAISSE DES DEPOTS" }],
    });

    expect(merged).toMatchObject([
      { denomination: "L'ETAT", isInIg: true, isInInpi: true },
      { denomination: "CAISSE DES DEPOTS", isInIg: false, isInInpi: true },
    ]);
  });

  describe("démissionnaires", () => {
    it("completes the RCS role with the resignation known by the RNE", () => {
      const merged = mergeDirigeants({
        rcs: [dirigeant],
        rne: [{ ...dirigeant, roles: [createRole("Président", "2024-03-04")] }],
      });

      expect(merged[0].roles).toEqual([
        expectedRole(
          "Président",
          { isInIg: true, isInInpi: true },
          "2024-03-04"
        ),
      ]);
    });

    it.each([
      {
        order: "resigned role first",
        roles: [createRole("Président", "2020-01-01"), createRole("Président")],
      },
      {
        order: "ongoing role first",
        roles: [createRole("Président"), createRole("Président", "2020-01-01")],
      },
    ])("keeps the ongoing role after a reappointment ($order)", ({ roles }) => {
      const merged = mergeDirigeants({
        rcs: [dirigeant],
        rne: [{ ...dirigeant, roles }],
      });

      expect(merged[0].roles).toEqual([
        expectedRole("Président", { isInIg: true, isInInpi: true }),
      ]);
    });
  });
});
