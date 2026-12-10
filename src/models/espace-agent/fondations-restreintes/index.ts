import { clientApiEntrepriseFondationsRestreintes } from "#/clients/api-entreprise/fondations-restreintes/index.server";
import { UseCase } from "#/models/use-cases";
import { verifyIdRnf } from "#/utils/helpers/fondations";
import { handleApiEntrepriseError } from "../utils";
import type { IFondationsRestreintes } from "./types";

/**
 * The Ministère de l'Intérieur opens some RNF blocks to specific use cases only
 * @see https://entreprise.api.gouv.fr/catalogue/siaf/fondations
 */
const beneficiairesEffectifsUseCases: UseCase[] = [
  UseCase.marches,
  UseCase.fraude,
];
const donneesControleUseCases: UseCase[] = [UseCase.fraude];

export const restrictFondationsRestreintesToUseCase = (
  fondation: IFondationsRestreintes,
  useCase: UseCase
): IFondationsRestreintes => {
  const canSeeDonneesControle = donneesControleUseCases.includes(useCase);

  return {
    ...fondation,
    beneficiairesEffectifs: beneficiairesEffectifsUseCases.includes(useCase)
      ? fondation.beneficiairesEffectifs
      : null,
    situationFinanciere: {
      ...fondation.situationFinanciere,
      anneesAppelGenerositePublique: canSeeDonneesControle
        ? fondation.situationFinanciere.anneesAppelGenerositePublique
        : null,
      anneesFinancementsEtrangers: canSeeDonneesControle
        ? fondation.situationFinanciere.anneesFinancementsEtrangers
        : null,
    },
  };
};

export const getFondationsRestreintes = async (
  maybeIdRnf: string,
  { useCase }: { useCase: UseCase }
) => {
  const idRnf = verifyIdRnf(maybeIdRnf);
  return clientApiEntrepriseFondationsRestreintes(idRnf, null, useCase)
    .then((fondation) =>
      restrictFondationsRestreintesToUseCase(fondation, useCase)
    )
    .catch((error) =>
      handleApiEntrepriseError(error, {
        idRnf,
        apiResource: "FondationsRestreintes",
      })
    );
};
