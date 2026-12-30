import type { IDirigeant } from "../interface";
import { aggregateDirigeants } from ".";

const personnePhysique = {
  type_dirigeant: "personne physique",
  nom: "Le Moine",
  prenoms: "Élodie Anne",
  annee_de_naissance: "1978",
  date_de_naissance: "1978-04",
  nationalite: "Française",
  qualite: "Présidente",
} as IDirigeant;

const personneMorale = {
  type_dirigeant: "personne morale",
  siren: "784824153",
  denomination: "HOLDING TEMOIN",
  sigle: "HT",
  qualite: "Administrateur",
} as IDirigeant;

describe("aggregateDirigeants", () => {
  it("lists every role of a person, with their resignation", () => {
    expect(
      aggregateDirigeants([
        personnePhysique,
        personneMorale,
        {
          ...personnePhysique,
          qualite: "Directrice",
          date_demission: "2024-03-04",
        },
      ])
    ).toEqual([
      {
        sexe: null,
        nom: "LE MOINE",
        prenom: "Élodie",
        prenoms: "Élodie, Anne",
        nationalite: "Française",
        dateNaissancePartial: "1978-04",
        roles: [
          {
            label: "PRESIDENTE",
            dateDemission: null,
            estDemissionnaire: false,
          },
          {
            label: "DIRECTRICE",
            dateDemission: "2024-03-04",
            estDemissionnaire: true,
          },
        ],
      },
      {
        siren: "784824153",
        denomination: "HOLDING TEMOIN (HT)",
        natureJuridique: null,
        roles: [
          {
            label: "ADMINISTRATEUR",
            dateDemission: null,
            estDemissionnaire: false,
          },
        ],
      },
    ]);
  });

  it("does not aggregate persons with a different birthdate", () => {
    expect(
      aggregateDirigeants([
        personnePhysique,
        { ...personnePhysique, date_de_naissance: "1983-09" },
      ])
    ).toHaveLength(2);
  });

  it.each(["[PROTÉGÉ]", "[NON-DIFFUSIBLE]"])(
    "does not aggregate persons masked with %s",
    (mask) => {
      const masked = {
        ...personnePhysique,
        nom: mask,
        prenoms: mask,
        date_de_naissance: mask,
        nationalite: mask,
      };

      expect(
        aggregateDirigeants([masked, { ...masked, qualite: "Directrice" }])
      ).toHaveLength(2);
    }
  );

  it("aggregates companies by siren, or by denomination without siren", () => {
    // the API returns null when a company has no siren
    const withoutSiren = {
      ...personneMorale,
      siren: null,
      sigle: null,
    } as unknown as IDirigeant;

    expect(
      aggregateDirigeants([
        personneMorale,
        { ...personneMorale, qualite: "Président" },
        { ...withoutSiren, denomination: "L'ETAT" },
        { ...withoutSiren, denomination: "CALIDA HOLDING AG" },
        { ...withoutSiren, denomination: "L'ETAT", qualite: "Président" },
      ])
    ).toMatchObject([
      { siren: "784824153", roles: [{}, {}] },
      { siren: "", denomination: "L'ETAT", roles: [{}, {}] },
      { siren: "", denomination: "CALIDA HOLDING AG", roles: [{}] },
    ]);
  });
});
