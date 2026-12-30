import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultUniteLegale } from "#/models/core/types";
import type { Siren, Siret } from "#/utils/helpers";
import { getUniteLegaleFromSlug } from "./unite-legale";

const { rechercheEntreprise, insee } = vi.hoisted(() => ({
  rechercheEntreprise: vi.fn(),
  insee: vi.fn(),
}));
vi.mock("#/clients/recherche-entreprise/siren", () => ({
  clientUniteLegaleRechercheEntreprise: rechercheEntreprise,
}));
vi.mock("#/clients/sirene-insee/siren", () => ({
  clientUniteLegaleInsee: insee,
}));
vi.mock("#/models/protected-siren", () => ({
  getProtectedSiren: () => null,
  isProtectedSiren: () => false,
}));
vi.mock("#/utils/server-side-helper/get-session", () => ({
  default: () => null,
}));

const siren = "880878145" as Siren;
const siret = "88087814500015" as Siret;

const createEntrepreneurIndividuel = (siegeSiret: Siret, aOpco: boolean) => {
  const uniteLegale = createDefaultUniteLegale(siren);
  uniteLegale.dateMiseAJourInsee = "2026-01-01";
  uniteLegale.complements.estEntrepreneurIndividuel = true;
  uniteLegale.siege.siret = siegeSiret;
  uniteLegale.siege.complements.aOpco = aOpco;
  return uniteLegale;
};

describe("getUniteLegaleFromSlug when both Insee and Recherche answer", () => {
  beforeEach(() => {
    vi.stubEnv("INSEE_ENABLED", "enabled");
    insee.mockResolvedValue(createEntrepreneurIndividuel(siret, false));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("keeps the OPCO flag of the siège", async () => {
    rechercheEntreprise.mockResolvedValue(
      createEntrepreneurIndividuel(siret, true)
    );

    const { siege } = await getUniteLegaleFromSlug(siren, { isBot: false });

    expect(insee).toHaveBeenCalled();
    expect(siege.complements.aOpco).toBe(true);
  });

  it("ignores the OPCO flag of a different siège", async () => {
    rechercheEntreprise.mockResolvedValue(
      createEntrepreneurIndividuel("88087814500023" as Siret, true)
    );

    const { siege } = await getUniteLegaleFromSlug(siren, { isBot: false });

    expect(siege.siret).toBe(siret);
    expect(siege.complements.aOpco).toBe(false);
  });
});
