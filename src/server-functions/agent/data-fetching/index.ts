import { createServerFn } from "@tanstack/react-start";
import { clientMinimis } from "#/clients/api-data-gouv/minimis";
import { HttpNotFound } from "#/clients/exceptions";
import { isAPINotResponding } from "#/models/api-not-responding";
import {
  ApplicationRights,
  hasRights,
} from "#/models/authentication/user/rights";
import { anonymiseDirigeants } from "#/models/core/diffusion";
import { getAssociationProtected } from "#/models/espace-agent/association-protected";
import { getBeneficiaires } from "#/models/espace-agent/beneficiaires";
import { getBilansProtected } from "#/models/espace-agent/bilans";
import { getOpqibi } from "#/models/espace-agent/certificats/opqibi";
import { getQualibat } from "#/models/espace-agent/certificats/qualibat";
import { getQualifelec } from "#/models/espace-agent/certificats/qualifelec";
import { getChiffreAffairesProtected } from "#/models/espace-agent/chiffre-affaires";
import {
  getConformiteFiscaleEntreprise,
  getConformiteSocialeEntreprise,
} from "#/models/espace-agent/conformite";
import { getLiassesFiscalesProtected } from "#/models/espace-agent/dgfip/liasses-fiscales";
import { getDirigeantsProtected } from "#/models/espace-agent/dirigeants-protected";
import { getEffectifsAnnuelsProtected } from "#/models/espace-agent/effectifs/annuels";
import { getEffectifsMensuelsProtected } from "#/models/espace-agent/effectifs/mensuels";
import { getExtraitKbis } from "#/models/espace-agent/extrait-kbis";
import { getFondationsRestreintes } from "#/models/espace-agent/fondations-restreintes";
import { getLiensCapitalistiquesProtected } from "#/models/espace-agent/liens-capitalistiques";
import { getDocumentsRNEProtected } from "#/models/espace-agent/rne-protected/documents";
import { getTravauxPublic } from "#/models/espace-agent/travaux-publics";
import { getProtectedSiren } from "#/models/protected-siren";
import { getSubventionsAssociationFromSlug } from "#/models/subventions/association";
import {
  agentFnMiddleware,
  withApplicationRight,
} from "#/server-functions/middlewares";
import { getUniteLegaleFromSirenFn } from "#/server-functions/public/unite-legale";
import { verifySiren } from "#/utils/helpers";
import getSession from "#/utils/server-side-helper/get-session";
import { withRateLimiting, withUseCase } from "../middlewares";
import {
  getAgentAidesMinimisSchema,
  getAgentAssociationProtectedSchema,
  getAgentBeneficiairesSchema,
  getAgentBilansProtectedSchema,
  getAgentChiffreAffairesProtectedSchema,
  getAgentConformiteFiscaleEntrepriseSchema,
  getAgentConformiteSocialeEntrepriseSchema,
  getAgentDirigeantsProtectedSchema,
  getAgentDocumentsRNEProtectedSchema,
  getAgentEffectifsAnnuelsProtectedSchema,
  getAgentEffectifsMensuelsProtectedSchema,
  getAgentExtraitKbisSchema,
  getAgentFondationsRestreintesSchema,
  getAgentLiassesFiscalesProtectedSchema,
  getAgentLiensCapitalistiquesProtectedSchema,
  getAgentOpqibiSchema,
  getAgentQualibatSchema,
  getAgentQualifelecSchema,
  getAgentTravauxPublicsSchema,
  getSubventionsAssociationSchema,
} from "./schemas";

export const getAgentFondationsRestreintesFn = createServerFn()
  .middleware([agentFnMiddleware, withRateLimiting, withUseCase])
  .validator(getAgentFondationsRestreintesSchema)
  .handler(
    async ({ data: { idRnf, useCase } }) =>
      await getFondationsRestreintes(idRnf, { useCase })
  );

export const getAgentBeneficiairesFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.beneficiaires),
    withRateLimiting,
    withUseCase,
  ])
  .validator(getAgentBeneficiairesSchema)
  .handler(async ({ data }) => {
    const { siren, useCase } = data;
    return await getBeneficiaires(siren, { useCase });
  });

export const getAgentConformiteSocialeEntrepriseFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.conformiteSociale),
    withRateLimiting,
    withUseCase,
  ])
  .validator(getAgentConformiteSocialeEntrepriseSchema)
  .handler(async ({ data }) => {
    const { siret, useCase } = data;
    return await getConformiteSocialeEntreprise(siret, { useCase });
  });

export const getAgentConformiteFiscaleEntrepriseFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.conformiteFiscale),
    withRateLimiting,
    withUseCase,
  ])
  .validator(getAgentConformiteFiscaleEntrepriseSchema)
  .handler(async ({ data }) => {
    const { siret, useCase } = data;
    return await getConformiteFiscaleEntreprise(siret, { useCase });
  });

export const getAgentBilansProtectedFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.bilansBDF),
    withRateLimiting,
    withUseCase,
  ])
  .validator(getAgentBilansProtectedSchema)
  .handler(async ({ data }) => {
    const { siren, useCase } = data;
    return await getBilansProtected(siren, { useCase });
  });

export const getAgentChiffreAffairesProtectedFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.chiffreAffaires),
    withRateLimiting,
    withUseCase,
  ])
  .validator(getAgentChiffreAffairesProtectedSchema)
  .handler(async ({ data }) => {
    const { siret, useCase } = data;
    return await getChiffreAffairesProtected(siret, { useCase });
  });

export const getAgentTravauxPublicsFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.travauxPublics),
    withRateLimiting,
    withUseCase,
  ])
  .validator(getAgentTravauxPublicsSchema)
  .handler(async ({ data }) => {
    const { siret, useCase } = data;
    return await getTravauxPublic(siret, { useCase });
  });

export const getAgentLiassesFiscalesProtectedFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.liassesFiscales),
    withRateLimiting,
    withUseCase,
  ])
  .validator(getAgentLiassesFiscalesProtectedSchema)
  .handler(async ({ data }) => {
    const { siren, year, useCase } = data;
    return await getLiassesFiscalesProtected(siren, { year, useCase });
  });

export const getAgentLiensCapitalistiquesProtectedFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.liensCapitalistiques),
    withRateLimiting,
    withUseCase,
  ])
  .validator(getAgentLiensCapitalistiquesProtectedSchema)
  .handler(async ({ data }) => {
    const { siren, year, useCase } = data;
    return await getLiensCapitalistiquesProtected(siren, { year, useCase });
  });

export const getAgentAidesMinimisFn = createServerFn()
  .middleware([agentFnMiddleware, withRateLimiting])
  .validator(getAgentAidesMinimisSchema)
  .handler(async ({ data }) => {
    const { siren, page } = data;
    return await clientMinimis(siren, page);
  });

/** Previous API routes */

export const getAgentOpqibiFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.protectedCertificats),
    withRateLimiting,
  ])
  .validator(getAgentOpqibiSchema)
  .handler(async ({ data }) => {
    const { siren } = data;
    return await getOpqibi(siren);
  });

export const getAgentQualibatFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.protectedCertificats),
    withRateLimiting,
  ])
  .validator(getAgentQualibatSchema)
  .handler(async ({ data }) => {
    const { siret } = data;
    return await getQualibat(siret);
  });

export const getAgentQualifelecFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.protectedCertificats),
    withRateLimiting,
  ])
  .validator(getAgentQualifelecSchema)
  .handler(async ({ data }) => {
    const { siret } = data;
    return await getQualifelec(siret);
  });

export const getAgentExtraitKbisFn = createServerFn()
  .middleware([agentFnMiddleware, withRateLimiting])
  .validator(getAgentExtraitKbisSchema)
  .handler(async ({ data }) => {
    const { siren } = data;
    return await getExtraitKbis(siren, null);
  });

export const getAgentDirigeantsProtectedFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.mandatairesRCS),
    withRateLimiting,
  ])
  .validator(getAgentDirigeantsProtectedSchema)
  .handler(async ({ data }) => {
    const { siren, isEI } = data;

    const verifiedSiren = verifySiren(siren);

    const [protectedSiren, session] = await Promise.all([
      getProtectedSiren(verifiedSiren),
      getSession(),
    ]);

    const [result, uniteLegale] = await Promise.all([
      getDirigeantsProtected(siren, {
        isEI,
        isUniteLegaleProtected: !!protectedSiren,
        canSeeIdentiteRestreinteDirigeants: hasRights(
          session,
          ApplicationRights.identiteRestreinteDirigeants
        ),
      }),
      getUniteLegaleFromSirenFn({ data: { siren: verifiedSiren } }),
    ]);

    if (isAPINotResponding(result)) {
      return result;
    }

    if (!uniteLegale) {
      throw new HttpNotFound("Unite legale not found");
    }

    return {
      ...result,
      data: anonymiseDirigeants(
        uniteLegale,
        session,
        result.data,
        protectedSiren
      ),
    };
  });

export const getAgentRneDocumentsFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.documentsRne),
    withRateLimiting,
  ])
  .validator(getAgentDocumentsRNEProtectedSchema)
  .handler(async ({ data }) => {
    const { siren } = data;
    return await getDocumentsRNEProtected(siren);
  });

export const getAgentAssociationProtectedFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.associationProtected),
  ])
  .validator(getAgentAssociationProtectedSchema)
  .handler(async ({ data }) => {
    const { siren } = data;
    return await getAssociationProtected(siren);
  });

export const getAgentEffectifsAnnuelsProtectedFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.effectifs),
    withRateLimiting,
  ])
  .validator(getAgentEffectifsAnnuelsProtectedSchema)
  .handler(async ({ data }) => {
    const { siren, useCase, natureEffectif, profondeur } = data;
    return await getEffectifsAnnuelsProtected(siren, {
      useCase,
      natureEffectif,
      profondeur,
    });
  });

export const getAgentEffectifsMensuelsProtectedFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.effectifs),
    withRateLimiting,
  ])
  .validator(getAgentEffectifsMensuelsProtectedSchema)
  .handler(async ({ data }) => {
    const { siret, year, useCase, natureEffectif } = data;
    return await getEffectifsMensuelsProtected(siret, {
      year,
      useCase,
      natureEffectif,
    });
  });

export const getSubventionsAssociationFn = createServerFn()
  .middleware([
    agentFnMiddleware,
    withApplicationRight(ApplicationRights.subventionsAssociation),
    withRateLimiting,
  ])
  .validator(getSubventionsAssociationSchema)
  .handler(async ({ data }) => {
    const { slug } = data;
    return await getSubventionsAssociationFromSlug(slug);
  });
