import routes from "../../src/clients/routes";
import {
  expect,
  goto,
  lastCellByRowText,
  mockRoute,
  rowByText,
  test,
} from "../support/test";

const OPCO_LABEL = "Opérateur de compétences (OPCO)";

const mockOpco = (
  page: Parameters<typeof mockRoute>[0],
  opco: { OPCO_PROPRIETAIRE: string | null; OPCO_GESTION: string | null }
) =>
  mockRoute(page, `${routes.datagouv.opco}*`, {
    data: [{ __id: 1, SIRET: "48744469700428", IDCC: "2420", ...opco }],
  });

test.describe("Etablissement OPCO", () => {
  test("Should display the OPCO", async ({ page }) => {
    await mockOpco(page, {
      OPCO_PROPRIETAIRE: "CONSTRUCTYS",
      OPCO_GESTION: null,
    });
    await goto(page, "/etablissement/48744469700428");

    await expect(
      lastCellByRowText(page, "#etablissement", OPCO_LABEL)
    ).toHaveText("CONSTRUCTYS");
  });

  test("Should display the managing OPCO on the siège social", async ({
    page,
  }) => {
    await mockOpco(page, { OPCO_PROPRIETAIRE: "ATLAS", OPCO_GESTION: "AKTO" });
    await goto(page, "/entreprise/487444697");

    await expect(
      lastCellByRowText(page, "#etablissement", OPCO_LABEL)
    ).toHaveText("ATLAS (Opco de gestion : AKTO)");
  });

  test("Should tell when the OPCO is not found", async ({ page }) => {
    await mockOpco(page, { OPCO_PROPRIETAIRE: null, OPCO_GESTION: null });
    await goto(page, "/etablissement/48744469700428");

    await expect(
      lastCellByRowText(page, "#etablissement", OPCO_LABEL)
    ).toHaveText("Non renseigné");
  });

  test("Should not display the field without OPCO", async ({ page }) => {
    await goto(page, "/etablissement/88087814500015");

    await expect(rowByText(page, "#etablissement", "Clef NIC")).toBeVisible();
    await expect(rowByText(page, "#etablissement", OPCO_LABEL)).toHaveCount(0);
  });
});
