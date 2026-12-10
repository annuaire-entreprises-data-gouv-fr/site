import { describe, expect, it } from "vitest";
import { UseCase } from "#/models/use-cases";
import { restrictFondationsRestreintesToUseCase } from ".";
import type { IFondationsRestreintes } from "./types";

const fondation: IFondationsRestreintes = {
  dirigeants: [{ nom: "DUPONT", prenom: "Marie" }],
  beneficiairesEffectifs: [
    { nom: "DUPONT", prenom: "Marie", dateNaissance: "1975-04-12" },
  ],
  filiation: [],
  situationFinanciere: {
    anneesSubventionsPubliques: [2024],
    anneesAppelGenerositePublique: [2024],
    anneesFinancementsEtrangers: [2023],
  },
  documents: [],
};

describe("restrictFondationsRestreintesToUseCase", () => {
  it("keeps every block for fraud detection", () => {
    expect(
      restrictFondationsRestreintesToUseCase(fondation, UseCase.fraude)
    ).toEqual(fondation);
  });

  it("keeps beneficiaires effectifs but not control data for public procurement", () => {
    const result = restrictFondationsRestreintesToUseCase(
      fondation,
      UseCase.marches
    );
    expect(result.beneficiairesEffectifs).toEqual(
      fondation.beneficiairesEffectifs
    );
    expect(result.situationFinanciere).toEqual({
      anneesSubventionsPubliques: [2024],
      anneesAppelGenerositePublique: null,
      anneesFinancementsEtrangers: null,
    });
  });

  it.each([
    UseCase.aidesPubliques,
    UseCase.subventionsFonctionnementAssociation,
    UseCase.autre,
  ])("only keeps the base data for %s", (useCase) => {
    const result = restrictFondationsRestreintesToUseCase(fondation, useCase);
    expect(result.beneficiairesEffectifs).toBeNull();
    expect(result.dirigeants).toEqual(fondation.dirigeants);
    expect(result.situationFinanciere.anneesSubventionsPubliques).toEqual([
      2024,
    ]);
    expect(result.situationFinanciere.anneesAppelGenerositePublique).toBeNull();
    expect(result.situationFinanciere.anneesFinancementsEtrangers).toBeNull();
  });
});
