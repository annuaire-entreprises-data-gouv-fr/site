import { useQueryClient } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import type { PropsWithChildren, ReactNode } from "react";
import {
  EntrepriseSectionsSkeleton,
  EntrepriseTitleSkeleton,
} from "#/components/screens/entreprise.$slug/skeleton";
import { NotFound } from "#/components/screens/not-found";
import { TitleFondation } from "#/components/title-fondation-section";
import { useAuth } from "#/contexts/auth.context";
import { HeaderDefaultError } from "#/routes/fondation.$slug/-error";
import type { IFondationLayoutData } from "#/server-functions/public/fondation-layout";
import { FondationLayout } from "./layout";
import { fondationLayoutQueryKey } from "./query-key";

const fondationsRoute = getRouteApi("/fondation/$slug");

function FondationRouteStateComponent(
  props: PropsWithChildren<{ withTitle?: ReactNode | undefined }>
) {
  const { slug } = fondationsRoute.useParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Same fondation already loaded (e.g. other page): keep its title and tabs
  const cached = queryClient
    .getQueriesData<IFondationLayoutData>({
      queryKey: fondationLayoutQueryKey(user, slug),
    })
    .find(([, data]) => data)?.[1];

  if (cached) {
    return (
      <FondationLayout uniteLegale={cached.uniteLegale}>
        <TitleFondation
          fondationName={cached.fondation.title}
          fondationRNF={cached.fondation.id}
          uniteLegale={cached.uniteLegale}
        />
        {props.withTitle === undefined ? props.children : props.withTitle}
      </FondationLayout>
    );
  }

  return <FondationLayout uniteLegale={null}>{props.children}</FondationLayout>;
}

export function RouteErrorComponent(props: { error: unknown }) {
  return (
    <FondationRouteStateComponent>
      <HeaderDefaultError error={props.error} />
    </FondationRouteStateComponent>
  );
}
export function RoutePendingComponent() {
  return (
    <FondationRouteStateComponent withTitle={<EntrepriseSectionsSkeleton />}>
      <EntrepriseTitleSkeleton withDescription={false} />
      <EntrepriseSectionsSkeleton />
    </FondationRouteStateComponent>
  );
}
export function RouteNotFoundComponent() {
  return (
    <FondationRouteStateComponent withTitle={<EntrepriseSectionsSkeleton />}>
      <NotFound withWrapper={false} />
    </FondationRouteStateComponent>
  );
}
