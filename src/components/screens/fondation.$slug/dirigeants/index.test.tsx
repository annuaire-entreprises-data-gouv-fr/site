import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { PropsWithChildren, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { IAgentInfo } from "#/models/authentication/agent";
import { ApplicationRights } from "#/models/authentication/user/rights";
import type { IFondation } from "#/models/core/fondations.types";
import { UseCase } from "#/models/use-cases";
import { getAgentFondationsRestreintesSchema } from "#/server-functions/agent/data-fetching/schemas";
import DirigeantsFondationSection from ".";
import { DirigeantsFondationContent } from "./content";

const { fetchData } = vi.hoisted(() => ({ fetchData: vi.fn() }));
vi.mock("#/hooks/fetch/use-server-fn-data", () => ({
  useServerFnData: fetchData,
}));
vi.mock("#/server-functions/agent/data-fetching", () => ({
  getAgentFondationsRestreintesFn: "fondations",
}));
vi.mock("#/components/section", () => ({
  Section: ({ title, children }: PropsWithChildren<{ title: string }>) => (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  ),
}));
vi.mock("#/components/section/data-section/client", () => ({
  AsyncDataSectionClient: ({
    data,
    children,
  }: {
    data: unknown;
    children: (data: unknown) => ReactNode;
  }) => children(data),
}));
vi.mock("#/components/link", () => ({
  Link: ({ children }: PropsWithChildren) => <span>{children}</span>,
}));

const fondation: IFondation = {
  id: "075-FRUP-00194-01",
  title: "Fondation exemple",
  foundationType: "FRUP",
  creationDate: "1928-08-12",
  postalCode: "75007",
  address: null,
  department: null,
  generalInterestDomain: null,
  hasInternationalActivity: null,
  siren: null,
  siret: null,
  socialObject: null,
  state: null,
  stateEffectiveAt: null,
};
const user: IAgentInfo = {
  scopes: ["agent"],
  email: "agent@example.fr",
  domain: "example.fr",
  familyName: "Agent",
  firstName: "Test",
  fullName: "Test Agent",
  groupsScopes: {},
  idpId: "test",
  isSuperAgent: false,
  proConnectSub: "test",
  siret: "13002526500013",
  userType: "agent",
};

beforeEach(() => {
  fetchData.mockReset();
  fetchData.mockReturnValue({ dirigeants: [], beneficiairesEffectifs: null });
});
afterEach(cleanup);

describe("foundation dirigeants access", () => {
  it("does not fetch for unauthenticated visitors", () => {
    render(<DirigeantsFondationSection fondation={fondation} user={null} />);
    expect(screen.getByText(/réservées aux agents publics/)).toBeTruthy();
    expect(fetchData).not.toHaveBeenCalled();
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it.each([
    ["Marchés publics", UseCase.marches],
    ["Lutte contre la fraude", UseCase.fraude],
    ["Aides publiques (aux entreprises)", UseCase.aidesPubliques],
    [
      "Aides publiques (aux associations)",
      UseCase.subventionsFonctionnementAssociation,
    ],
    ["Autre cas d’usage", UseCase.autre],
  ])("fetches by RNF only after selecting %s", (label, useCase) => {
    render(<DirigeantsFondationSection fondation={fondation} user={user} />);
    expect(fetchData).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("radio", { name: label }));
    expect(fetchData).toHaveBeenCalledWith(
      "fondations",
      { idRnf: fondation.id, useCase },
      ApplicationRights.isAgent,
      { staleTime: 300_000, gcTime: 1_800_000 }
    );
    expect(screen.getByText(/Aucun dirigeant/)).toBeTruthy();
  });

  it("rejects missing use cases and invalid identifiers", () => {
    expect(
      getAgentFondationsRestreintesSchema.safeParse({ idRnf: fondation.id })
        .success
    ).toBe(false);
    expect(
      getAgentFondationsRestreintesSchema.safeParse({
        idRnf: "../fondations",
        useCase: UseCase.autre,
      }).success
    ).toBe(false);
    for (const useCase of Object.values(UseCase)) {
      expect(
        getAgentFondationsRestreintesSchema.safeParse({
          idRnf: fondation.id,
          useCase,
        }).success
      ).toBe(true);
    }
  });
});

describe("foundation dirigeants content", () => {
  it("shows the full identity of beneficiaires effectifs while preserving false values", () => {
    render(
      <DirigeantsFondationContent
        beneficiairesEffectifs={[
          {
            prenom: "Marie",
            nom: "Dupont",
            fonction: "Présidente",
            fondateur: false,
            dateEntreeFonction: "2024-01-15",
            dateSortieFonction: "2025-12-31",
            dateNaissance: "1975-04-12",
            nationalite: "Française",
            adresseDomiciliation: {
              adresseComplete: "28 Rue Saint-Dominique 75007 Paris",
              pays: "France",
            },
          },
        ]}
        dirigeants={[{ prenom: "Paul", nom: "Martin" }]}
      />
    );
    expect(screen.getByRole("heading", { name: "Marie DUPONT" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Paul MARTIN" })).toBeNull();
    expect(screen.getByText(/anciens dirigeants/)).toBeTruthy();
    expect(screen.getByText("Présidente")).toBeTruthy();
    expect(screen.getByText("Non")).toBeTruthy();
    expect(
      screen.getByText("28 Rue Saint-Dominique 75007 Paris, France")
    ).toBeTruthy();
    expect(screen.getByText("Date de sortie de fonction")).toBeTruthy();
    expect(screen.queryByText("Profession")).toBeNull();
  });

  it("falls back to current dirigeants when beneficiaires effectifs are not available", () => {
    render(
      <DirigeantsFondationContent
        beneficiairesEffectifs={null}
        dirigeants={[
          {
            prenom: "Paul",
            nom: "Martin",
            fonction: "Trésorier",
            qualite: "Membre du conseil d'administration",
          },
        ]}
      />
    );
    expect(screen.getByRole("heading", { name: "Paul MARTIN" })).toBeTruthy();
    expect(screen.getByText(/1 dirigeant en fonction/)).toBeTruthy();
    expect(screen.getByText("Trésorier")).toBeTruthy();
    expect(screen.queryByText("Date de naissance")).toBeNull();
  });

  it("shows an empty state when the beneficiaires effectifs list is empty", () => {
    render(
      <DirigeantsFondationContent
        beneficiairesEffectifs={[]}
        dirigeants={[{ nom: "Martin" }]}
      />
    );
    expect(screen.getByText(/Aucun dirigeant/)).toBeTruthy();
  });

  it("handles an entirely missing identity without rendering empty details", () => {
    render(
      <DirigeantsFondationContent
        beneficiairesEffectifs={null}
        dirigeants={[{}]}
      />
    );
    expect(
      screen.getByRole("heading", { name: "Identité non renseignée" })
    ).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });
});
