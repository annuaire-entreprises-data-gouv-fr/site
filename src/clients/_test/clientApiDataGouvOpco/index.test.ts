import { clientOpco } from "#/clients/api-data-gouv/opco";
import type { Siret } from "#/utils/helpers";
import { expectClientToMatchSnapshot } from "../expect-client-to-match-snapshot";

describe("clientOpco", () => {
  it("Should match snapshot", async () => {
    await expectClientToMatchSnapshot({
      client: clientOpco,
      args: ["48744469700428" as Siret],
      snapshotFile: "api-data-gouv-opco-48744469700428.json",
      __dirname: import.meta.dirname,
    });
  });
});
