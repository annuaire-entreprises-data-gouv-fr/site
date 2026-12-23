import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import z from "zod";
import type { IUniteLegale } from "#/models/core/types";
import { getProtectedSiren } from "#/models/protected-siren";
import { getRechercheEntrepriseSourcesLastModified } from "#/models/recherche-entreprise-modified";
import { extractSirenFromSiret } from "#/utils/helpers";
import isUserAgentABot from "#/utils/user-agent";
import { getFondationFromSlugWithErrorHandling } from "./fondation.server";
import { getUniteLegaleFromSlugFn } from "./unite-legale";

export const loadFondationLayout = createServerFn({ method: "POST" })
  .validator(
    z.object({
      slug: z.string(),
      page: z.number().default(1),
    })
  )
  .handler(async ({ data: { slug, page } }) => {
    const [fondation, sourcesLastModified] = await Promise.all([
      getFondationFromSlugWithErrorHandling(slug, page),
      getRechercheEntrepriseSourcesLastModified(),
    ]);

    let uniteLegale: IUniteLegale | null = null;

    if (fondation.siret) {
      const siren = extractSirenFromSiret(fondation.siret);

      uniteLegale = await getUniteLegaleFromSlugFn({
        data: {
          slug: siren,
          page,
        },
      }).catch(() => null);
    }

    const userAgent = getRequestHeader("user-agent") || "";
    const isBot = isUserAgentABot(userAgent);

    const protectedSiren = uniteLegale
      ? await getProtectedSiren(uniteLegale.siren)
      : null;
    return {
      isLegacyProtected: protectedSiren?.isLegacy ?? null,
      fondation,
      uniteLegale,
      isBot,
      sourcesLastModified,
    };
  });
export type IFondationLayoutData = Awaited<
  ReturnType<typeof loadFondationLayout>
>;
