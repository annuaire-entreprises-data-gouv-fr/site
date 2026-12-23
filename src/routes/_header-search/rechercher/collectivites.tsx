import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { BannerManager } from "#/components/banner/banner-manager";
import { NPSBanner } from "#/components/banner/nps";
import Footer from "#/components/footer";
import SocialNetworks from "#/components/social-network";
import { meta } from "#/utils/seo";
import { HeaderSearchError } from "../-error";
import {
  searchDefaultParams,
  searchLoaderDeps,
  searchQueryParamsSchema,
} from "../-loader";

export const Route = createFileRoute(
  "/_header-search/rechercher/collectivites"
)({
  validateSearch: searchQueryParamsSchema,
  search: {
    middlewares: [stripSearchParams(searchDefaultParams)],
  },
  loaderDeps: searchLoaderDeps,
  head: () => {
    const canonical =
      "https://annuaire-entreprises.data.gouv.fr/rechercher/collectivites";
    return {
      meta: meta({
        title: "Résultats de recherche - Collectivités",
        alternates: {
          canonical,
        },
        robots: "noindex",
      }),
      links: [
        {
          rel: "canonical",
          href: canonical,
        },
      ],
    };
  },
  // beforeLoad: async (ctx) => {
  //   const searchTerm = ctx.search.terme;

  //   beforeLoadCollectivitesCheckTerme(searchTerm);
  // },
  // On client-side navigations, search results are deferred: the page (and
  // its header) renders at once and the results are displayed when ready.
  // Server-side rendering waits for them so that the page works without JS.
  // loader: async ({ deps }) => {
  //   const search = searchCollectivitesFn({ data: deps });
  //   return { search: typeof window === "undefined" ? await search : search };
  // },
  component: RouteComponent,
  errorComponent: HeaderSearchError,
});

function RouteComponent() {
  return (
    <>
      <NPSBanner />
      <BannerManager />
      <main>TODO</main>
      <SocialNetworks />
      <Footer />
    </>
  );
}
