import { vi } from "vitest";
import type { Siren } from "#/utils/helpers";
import { clientAPIProxy } from "../client.server";
import { clientRNEImmatriculation } from ".";
import type { IRNEProxyResponse } from "./types";

vi.mock("../client.server", () => ({ clientAPIProxy: vi.fn() }));

const mockDirigeants = (dirigeants: IRNEProxyResponse["dirigeants"]) => {
  vi.mocked(clientAPIProxy).mockResolvedValue({ dirigeants, observations: [] });
};

const personnePhysique = {
  nom: "Le Moine",
  nomUsage: "",
  prenom: "Élodie, Anne",
  dateNaissancePartial: "1978-04",
  role: "Présidente",
  estDemissionnaire: false,
  dateDemission: null,
};

const personneMorale = {
  siren: "784824153",
  denomination: "HOLDING TEMOIN",
  natureJuridique: "SAS",
  role: "Administrateur",
  estDemissionnaire: false,
  dateDemission: null,
};

describe("clientRNEImmatriculation dirigeants", () => {
  it("lists every role of a person, with their resignation", async () => {
    mockDirigeants([
      personnePhysique,
      personneMorale,
      {
        ...personnePhysique,
        role: "Directrice",
        estDemissionnaire: true,
        dateDemission: "2024-03-04",
      },
    ]);

    const { dirigeants } = await clientRNEImmatriculation("552100554" as Siren);

    expect(dirigeants).toHaveLength(2);
    expect(dirigeants[0].roles).toEqual([
      { label: "PRESIDENTE", estDemissionnaire: false, dateDemission: null },
      {
        label: "DIRECTRICE",
        estDemissionnaire: true,
        dateDemission: "2024-03-04",
      },
    ]);
  });

  it("does not aggregate persons with a different birthdate", async () => {
    mockDirigeants([
      personnePhysique,
      { ...personnePhysique, dateNaissancePartial: "1983-09" },
    ]);

    const { dirigeants } = await clientRNEImmatriculation("552100554" as Siren);

    expect(dirigeants).toHaveLength(2);
  });

  it("aggregates companies by siren, or by denomination without siren", async () => {
    mockDirigeants([
      personneMorale,
      { ...personneMorale, role: "Président" },
      { ...personneMorale, siren: "", denomination: "L'ETAT" },
      { ...personneMorale, siren: "", denomination: "CAISSE DES DEPOTS" },
    ]);

    const { dirigeants } = await clientRNEImmatriculation("552100554" as Siren);

    expect(dirigeants).toMatchObject([
      { siren: "784824153", roles: [{}, {}] },
      { denomination: "L'ETAT", roles: [{}] },
      { denomination: "CAISSE DES DEPOTS", roles: [{}] },
    ]);
  });
});
