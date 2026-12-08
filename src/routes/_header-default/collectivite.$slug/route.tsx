import {
  createFileRoute,
  notFound,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import z from "zod";
import { NonDiffusibleStrictSection } from "#/components/non-diffusible-section";
import {
  EntrepriseSectionsSkeleton,
  EntrepriseTitleSkeleton,
} from "#/components/screens/entreprise.$slug/skeleton";
import { NotFound } from "#/components/screens/not-found";
import Title from "#/components/title-section";
import { FICHE } from "#/components/title-section/tabs";
import { estNonDiffusibleStrict } from "#/models/core/diffusion";
import {
  isCollectiviteTerritoriale,
  isCollectiviteTerritorialeCommune,
} from "#/models/core/types";
import { getRechercheEntrepriseSourcesLastModified } from "#/models/recherche-entreprise-modified";
import { getUniteLegaleFromSlugFn } from "#/server-functions/public/unite-legale";
import {
  extractSirenOrSiretSlugFromUrl,
  isLikelyASiren,
  isLikelyASiret,
  uniteLegalePageDescription,
  uniteLegalePageTitle,
} from "#/utils/helpers";
import { meta } from "#/utils/seo";
import "maplibre-gl/dist/maplibre-gl.css";
import "carte-facile/carte-facile.css";
import { clientGeo } from "#/clients/api-geo";
import { CollectiviteSidenav } from "#/components/collectivite/sidenav";
import {
  useCachedUniteLegale,
  useSeedUniteLegaleQueryCache,
} from "#/hooks/use-unite-legale-query-cache";
import { getFeatureFlagFn } from "#/server-functions/public/feature-flags";
import {
  collectiviteTheme,
  getUniteLegaleTheme,
} from "#/utils/get-unite-legale-theme";
import { getCodeInseeToUse } from "#/utils/helpers/collectivites";
import { HeaderDefaultError } from "../-error";

const loadCollectivitePage = createServerFn({ method: "POST" })
  .validator(
    z.object({
      slug: z.string(),
    })
  )
  .handler(async ({ data: { slug } }) => {
    const [uniteLegale, sourcesLastModified] = await Promise.all([
      getUniteLegaleFromSlugFn({ data: { slug } }),
      getRechercheEntrepriseSourcesLastModified(),
    ]);

    if (
      !(
        isCollectiviteTerritoriale(uniteLegale) &&
        isCollectiviteTerritorialeCommune(uniteLegale)
      )
    ) {
      throw redirect({
        to: "/entreprise/$slug",
        params: { slug: uniteLegale.siren },
      });
    }

    const geoCommune = await clientGeo(
      getCodeInseeToUse(uniteLegale.colter.codeInsee)
    );

    return { uniteLegale, sourcesLastModified, geoCommune };
  });

export const Route = createFileRoute("/_header-default/collectivite/$slug")({
  beforeLoad: async ({ params }) => {
    const { slug } = params;
    const sirenOrSiretSlug = extractSirenOrSiretSlugFromUrl(slug);

    if (isLikelyASiret(sirenOrSiretSlug)) {
      throw redirect({
        to: "/etablissement/$slug",
        params: { slug: sirenOrSiretSlug },
      });
    }
    if (!isLikelyASiren(sirenOrSiretSlug)) {
      throw notFound();
    }

    const isCollectiviteTerritorialeEnabled = await getFeatureFlagFn({
      data: { featureFlag: "collectivite_territoriale_enabled" },
    });

    if (!isCollectiviteTerritorialeEnabled) {
      throw notFound();
    }
  },
  loader: async ({ params }) => {
    const result = await loadCollectivitePage({
      data: {
        slug: params.slug,
      },
    });

    return result;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return meta.notFound();
    }

    const { uniteLegale } = loaderData;

    const canonical = `https://annuaire-entreprises.data.gouv.fr/collectivite/${uniteLegale.siren}`;

    return {
      meta: meta({
        title: `Collectivité - ${uniteLegalePageTitle(uniteLegale)}`,
        description: uniteLegalePageDescription(uniteLegale),
        robots: "noindex",
        alternates: {
          canonical,
        },
      }),
      links: [
        {
          rel: "canonical",
          href: canonical,
        },
      ],
    };
  },
  component: RouteComponent,
  pendingMs: 100,
  pendingMinMs: 300,
  pendingComponent: RoutePendingComponent,
  errorComponent: HeaderDefaultError,
  notFoundComponent: () => <NotFound withWrapper={false} />,
});

function RoutePendingComponent() {
  const { slug } = Route.useParams();
  const siren = extractSirenOrSiretSlugFromUrl(slug);

  // Usually coming from the entreprise page: keep its title and tabs
  const cachedUniteLegale = useCachedUniteLegale(siren);

  return (
    <div className="content-container" style={collectiviteTheme}>
      {cachedUniteLegale ? (
        <Title ficheType={FICHE.COLLECTIVITE} uniteLegale={cachedUniteLegale} />
      ) : (
        <EntrepriseTitleSkeleton />
      )}
      <div className="fr-grid-row fr-grid-row--gutters fr-mt-4w">
        <div className="fr-col-12 fr-col-md-9">
          <EntrepriseSectionsSkeleton />
        </div>
        <div className="fr-col-12 fr-col-md-3">
          <CollectiviteSidenav slug={siren} />
        </div>
      </div>
    </div>
  );
}

function RouteComponent() {
  const { uniteLegale } = Route.useLoaderData();

  useSeedUniteLegaleQueryCache(uniteLegale);

  return (
    <div className="content-container" style={getUniteLegaleTheme(uniteLegale)}>
      <Title ficheType={FICHE.COLLECTIVITE} uniteLegale={uniteLegale} />
      {estNonDiffusibleStrict(uniteLegale) ? (
        <NonDiffusibleStrictSection />
      ) : (
        <div className="fr-grid-row fr-grid-row--gutters fr-mt-4w">
          <div className="fr-col-12 fr-col-md-9">
            <Outlet />
          </div>
          <div className="fr-col-12 fr-col-md-3">
            <CollectiviteSidenav slug={uniteLegale.siren} />
          </div>
        </div>
      )}
    </div>
  );
}
