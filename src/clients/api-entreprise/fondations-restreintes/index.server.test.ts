import { describe, expect, it } from "vitest";
import { mapToDomainObject } from "./index.server";
import type { IAPIEntrepriseFondationsRestreintes } from "./types";

/** Built from the examples of https://entreprise.api.gouv.fr/catalogue/siaf/fondations */
const fullResponse: IAPIEntrepriseFondationsRestreintes = {
  data: {
    identifiants: {
      rnf: "075-FRUP-00194-01",
      siren: "784308934",
      siret_siege: "78430893400016",
    },
    identite: {
      service_instructeur: { code: "21", libelle: "Côte-d'Or" },
      type_fondation: "FRUP",
      nom: "MAISON DE LA CHIMIE",
      etat: "Active",
      date_effet_etat: "1928-08-12",
      date_creation: "1928-08-12",
      duree_determinee: false,
      date_terme: null,
      cloture_exercice: { mois: null, jour: null },
      adresse_siege: {
        adresse_complete: "28 Rue Saint-Dominique 75007 Paris",
        numero_voie: "28",
        libelle_voie: "Rue Saint-Dominique",
        code_insee: "75107",
        code_postal: "75007",
        commune: "Paris 7e Arrondissement",
        pays: "France",
      },
      courriel: "contact@fondation-exemple.fr",
      telephone: "+33123456789",
    },
    activites: {
      objet:
        "Contribuer à l'avancement de la science chimique et au développement de ses applications.",
      domaines_interet_general: ["Scientifique"],
      activite_internationale_prevue_par_statuts: null,
    },
    filiation: [
      { type_operation: "Transformation", identifiant: "W751000001" },
    ],
    dirigeants: [
      {
        nom: "DUPONT",
        prenom: "Marie",
        fonction: "Président",
        qualite: "Membre du conseil d'administration",
      },
    ],
    beneficiaires_effectifs: [
      {
        nom: "DUPONT",
        prenom: "Marie",
        fonction: "Président",
        qualite: "Membre du conseil d'administration",
        date_naissance: "1975-04-12",
        nationalite: "France",
        pays_residence: "France",
        profession: "Juriste",
        date_entree_fonction: "2018-06-23",
        date_sortie_fonction: null,
        fondateur: false,
        adresse_domiciliation: {
          adresse_complete: "20 Rue Exemple 75001 Paris",
          pays: "France",
        },
      },
      { nom: "MARTIN", prenom: "Paul", date_sortie_fonction: "2020-01-01" },
    ],
    situation_financiere: {
      annees_subventions_publiques: [2024, 2025],
      annees_appel_generosite_publique: [2024],
      annees_financements_etrangers: [],
    },
    documents: [
      {
        id: "7e7867b6-8fe0-11f1-a424-f28dce965a41",
        type: "Statuts",
        nom_original: "Statuts 2024.pdf",
        type_mime: "application/pdf",
        taille: 120_000,
        date_effet: "2024-03-12",
        date_depot: "2026-07-22",
        url: "https://entreprise.api.gouv.fr/proxy/siaf/fondations/download/token",
      },
    ],
  },
  links: {},
  meta: {},
};

describe("mapToDomainObject", () => {
  it("maps every block served with all scopes", () => {
    expect(mapToDomainObject(fullResponse)).toEqual({
      dirigeants: [
        {
          nom: "DUPONT",
          prenom: "Marie",
          fonction: "Président",
          qualite: "Membre du conseil d'administration",
        },
      ],
      beneficiairesEffectifs: [
        {
          nom: "DUPONT",
          prenom: "Marie",
          fonction: "Président",
          qualite: "Membre du conseil d'administration",
          dateNaissance: "1975-04-12",
          nationalite: "France",
          paysResidence: "France",
          profession: "Juriste",
          dateEntreeFonction: "2018-06-23",
          dateSortieFonction: null,
          fondateur: false,
          adresseDomiciliation: {
            adresseComplete: "20 Rue Exemple 75001 Paris",
            pays: "France",
          },
        },
        {
          nom: "MARTIN",
          prenom: "Paul",
          dateSortieFonction: "2020-01-01",
          adresseDomiciliation: undefined,
        },
      ],
      filiation: [
        { typeOperation: "Transformation", identifiant: "W751000001" },
      ],
      situationFinanciere: {
        anneesSubventionsPubliques: [2024, 2025],
        anneesAppelGenerositePublique: [2024],
        anneesFinancementsEtrangers: [],
      },
      documents: [
        {
          id: "7e7867b6-8fe0-11f1-a424-f28dce965a41",
          type: "Statuts",
          nomOriginal: "Statuts 2024.pdf",
          typeMime: "application/pdf",
          taille: 120_000,
          dateEffet: "2024-03-12",
          dateDepot: "2026-07-22",
        },
      ],
    });
  });

  it("does not expose the token-bound document download link", () => {
    const [document] = mapToDomainObject(fullResponse).documents;
    expect(document).not.toHaveProperty("url");
  });

  it("handles blocks absent when the token lacks the matching scope", () => {
    const {
      beneficiaires_effectifs: _beneficiairesEffectifs,
      ...dataWithoutBeneficiaires
    } = fullResponse.data;
    const result = mapToDomainObject({
      ...fullResponse,
      data: {
        ...dataWithoutBeneficiaires,
        situation_financiere: { annees_subventions_publiques: [] },
      },
    });

    expect(result.beneficiairesEffectifs).toBeNull();
    expect(result.dirigeants).toHaveLength(1);
    expect(result.situationFinanciere).toEqual({
      anneesSubventionsPubliques: [],
      anneesAppelGenerositePublique: null,
      anneesFinancementsEtrangers: null,
    });
  });
});
