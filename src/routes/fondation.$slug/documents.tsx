import { createFileRoute, notFound } from "@tanstack/react-router";
import { SummaryDocuments } from "#/components/screens/documents.$slug/summary-documents";
import DocumentsFondationSection from "#/components/screens/fondation.$slug/documents";
import { NotFound } from "#/components/screens/not-found";
import { useAuth } from "#/contexts/auth.context";
import {
  fondationPageDescription,
  fondationPageTitle,
} from "#/utils/helpers/formatting/fondation-label";
import { meta } from "#/utils/seo";
import { HeaderDefaultError } from "./-error";

export const Route = createFileRoute("/fondation/$slug/documents")({
  loader: async ({ parentMatchPromise }) => {
    const { loaderData } = await parentMatchPromise;

    if (!loaderData) {
      throw notFound();
    }

    return loaderData;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return meta.notFound();
    }

    const { fondation } = loaderData;
    const canonical = `https://annuaire-entreprises.data.gouv.fr/fondation/${fondation.id}/documents`;
    return {
      meta: meta({
        title: `Documents, Actes et statuts - ${fondationPageTitle(fondation)}`,
        description: fondationPageDescription(fondation),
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
  errorComponent: HeaderDefaultError,
  notFoundComponent: () => <NotFound withWrapper={false} />,
});

function RouteComponent() {
  const { fondation, uniteLegale } = Route.useLoaderData();
  const { user } = useAuth();

  return (
    <>
      <SummaryDocuments
        additionalSummaryItems={
          <li>
            <a href="#documents-rnf">Documents du RNF</a>
          </li>
        }
        showUniteLegaleDocuments={!!uniteLegale}
        user={user}
      />
      <DocumentsFondationSection
        fondation={fondation}
        key={fondation.id}
        user={user}
      />
    </>
  );
}
