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
import { estNonDiffusibleStrict } from "#/models/core/diffusion";
import {
  type IUniteLegale,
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
import type { ReactNode } from "react";
import { clientGeo } from "#/clients/api-geo";
import { BannerManager } from "#/components/banner/banner-manager";
import { NPSBanner } from "#/components/banner/nps";
import Footer from "#/components/footer";
import { Header } from "#/components/header/header";
import { Question } from "#/components/question";
import SocialNetworks from "#/components/social-network";
import { TitleCollectivite } from "#/components/title-collectivite-section";
import { BackToTop } from "#/components-ui/back-to-top";
import {
  useCachedUniteLegale,
  useSeedUniteLegaleQueryCache,
} from "#/hooks/use-unite-legale-query-cache";
import { getFeatureFlagFn } from "#/server-functions/public/feature-flags";
import { collectiviteTheme } from "#/utils/get-unite-legale-theme";
import { getCodeInseeToUse } from "#/utils/helpers/collectivites";
import { HeaderDefaultError } from "../_header-default/-error";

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

export const Route = createFileRoute("/collectivite/$slug")({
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
  errorComponent: ({ error }) => (
    <>
      <BannerManager />
      <CollectiviteHeader />
      <main className="fr-container">
        <HeaderDefaultError error={error} />
      </main>
      <SocialNetworks />
      <Question />
      <Footer />
      <BackToTop />
    </>
  ),
  notFoundComponent: () => (
    <>
      <BannerManager />
      <CollectiviteHeader />
      <main className="fr-container">
        <NotFound withWrapper={false} />
      </main>
      <SocialNetworks />
      <Question />
      <Footer />
      <BackToTop />
    </>
  ),
});

function RoutePendingComponent() {
  const { slug } = Route.useParams();
  const siren = extractSirenOrSiretSlugFromUrl(slug);

  // Usually coming from the entreprise page: keep its title and tabs
  const cachedUniteLegale = useCachedUniteLegale(siren);

  return (
    <CollectiviteLayout uniteLegale={cachedUniteLegale ?? null}>
      {cachedUniteLegale ? (
        <TitleCollectivite uniteLegale={cachedUniteLegale} />
      ) : (
        <EntrepriseTitleSkeleton />
      )}
      <EntrepriseSectionsSkeleton />
    </CollectiviteLayout>
  );
}

function RouteComponent() {
  const { uniteLegale } = Route.useLoaderData();

  useSeedUniteLegaleQueryCache(uniteLegale);

  return (
    <CollectiviteLayout uniteLegale={uniteLegale}>
      <TitleCollectivite uniteLegale={uniteLegale} />
      {estNonDiffusibleStrict(uniteLegale) ? (
        <NonDiffusibleStrictSection />
      ) : (
        <Outlet />
      )}
    </CollectiviteLayout>
  );
}

function CollectiviteLayout({
  children,
  uniteLegale: _,
}: {
  children: ReactNode;
  uniteLegale: IUniteLegale | null;
}) {
  return (
    <>
      <NPSBanner />
      <BannerManager />
      <CollectiviteHeader />
      <main className="fr-container" style={collectiviteTheme}>
        <div className="content-container">{children}</div>
      </main>
      <SocialNetworks />
      <Question />
      <Footer />
      <BackToTop />
    </>
  );
}

function CollectiviteHeader() {
  return (
    <Header
      searchPath="/rechercher/collectivites"
      searchPlaceholder="Chercher une collectivité"
      useAgentBanner={true}
      useAgentCTA={true}
      useSearchBar={true}
    />
  );
}
