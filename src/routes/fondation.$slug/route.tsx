import { useQueryClient } from "@tanstack/react-query";
import {
  createFileRoute,
  Outlet,
  stripSearchParams,
} from "@tanstack/react-router";
import { useEffect } from "react";
import z from "zod";
import { TitleFondation } from "#/components/verticales/fondations/fondation.$slug/title";
import { FondationLayout } from "#/components/verticales/fondations/layout";
import { fondationLayoutQueryKey } from "#/components/verticales/fondations/query-key";
import { useAuth } from "#/contexts/auth.context";
import {
  UNITE_LEGALE_STALE_TIME,
  useSeedUniteLegaleQueryCache,
} from "#/hooks/use-unite-legale-query-cache";
import { loadFondationLayout } from "#/server-functions/public/fondation-layout";
import {
  RouteErrorComponent,
  RouteNotFoundComponent,
  RoutePendingComponent,
} from "../../components/verticales/fondations/route-states";

export const Route = createFileRoute("/fondation/$slug")({
  validateSearch: z.object({
    page: z.number().min(1).optional().default(1).catch(1),
    from: z
      .union([z.literal("entreprise"), z.literal("fondation")])
      .nullable()
      .default(null)
      .catch(null),
  }),
  search: {
    middlewares: [
      stripSearchParams({
        page: 1,
        from: null,
      }),
    ],
  },
  loaderDeps: ({ search }) => ({
    page: search.page,
  }),
  loader: async ({
    params,
    deps,
    context: { queryClient },
    parentMatchPromise,
  }) => {
    const { slug } = z.object({ slug: z.string() }).parse(params);

    // root loader is revalidated on every navigation: this is the current session
    const { loaderData } = await parentMatchPromise;

    // Cached so that coming back to the fondation (e.g. from one of its
    // entreprise tabs) does not block child routes, which wait for this loader
    return await queryClient.query({
      queryKey: fondationLayoutQueryKey(
        loaderData?.user ?? null,
        slug,
        deps.page
      ),
      queryFn: () =>
        loadFondationLayout({
          data: {
            slug,
            page: deps.page,
          },
        }),
      staleTime: UNITE_LEGALE_STALE_TIME,
    });
  },
  component: RouteComponent,
  pendingMs: 100,
  pendingMinMs: 300,
  pendingComponent: RoutePendingComponent,
  errorComponent: RouteErrorComponent,
  notFoundComponent: RouteNotFoundComponent,
});

function RouteComponent() {
  const loaderData = Route.useLoaderData();
  const { fondation, uniteLegale } = loaderData;
  const { page } = Route.useLoaderDeps();
  const { slug } = Route.useParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Loader data from SSR is not in the client query cache: seed it so that
  // coming back to this fondation does not refetch it
  useEffect(() => {
    const queryKey = fondationLayoutQueryKey(user, slug, page);
    if (!queryClient.getQueryData(queryKey)) {
      queryClient.setQueryData(queryKey, loaderData);
    }
  }, [queryClient, user, slug, page, loaderData]);

  // Fondation tabs link to the entreprise pages of its unité légale
  useSeedUniteLegaleQueryCache(uniteLegale, page);

  return (
    <FondationLayout uniteLegale={uniteLegale}>
      <TitleFondation
        fondationName={fondation.title}
        fondationRNF={fondation.id}
        uniteLegale={uniteLegale}
      />
      <Outlet />
    </FondationLayout>
  );
}
