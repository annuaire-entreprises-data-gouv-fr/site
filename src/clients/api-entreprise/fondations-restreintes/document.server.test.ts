import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HttpNotFound } from "#/clients/exceptions";
import { UseCase } from "#/models/use-cases";
import { httpGet } from "#/utils/network";
import clientAPIEntreprise from "../client.server";
import {
  clientApiEntrepriseFondationDocument,
  extractDocumentUrl,
} from "./document.server";

vi.mock(import("#/utils/network"), () => ({
  httpGet: vi.fn(),
}));
vi.mock(import("../client.server"), () => ({
  default: vi.fn(),
}));

const mockHttpGet = vi.mocked(httpGet);
const mockClientAPIEntreprise = vi.mocked(clientAPIEntreprise);

const PROXY_URL =
  "https://entreprise.api.gouv.fr/proxy/siaf/fondations/download/abc";
const DOCUMENT_URL = "https://storage.entreprise.api.gouv.fr/siade/statuts.pdf";
const encode = (text: string) =>
  new TextEncoder().encode(text).buffer as ArrayBuffer;
const pdf = encode("%PDF-1.7 content");

const documents = [
  {
    id: "doc-1",
    nom_original: "Statuts 2024.pdf",
    type_mime: "application/pdf",
    url: PROXY_URL,
  },
];

beforeEach(() => {
  vi.stubEnv("API_ENTREPRISE_URL", "https://entreprise.api.gouv.fr");
  vi.stubEnv("API_ENTREPRISE_TOKEN", "token");
  mockClientAPIEntreprise.mockImplementation(
    async (_route, mapToDomainObject) =>
      (mapToDomainObject as (r: unknown) => unknown)({ data: { documents } })
  );
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("extractDocumentUrl", () => {
  it("reads document_url at the root or under data", () => {
    expect(extractDocumentUrl({ document_url: DOCUMENT_URL })).toBe(
      DOCUMENT_URL
    );
    expect(extractDocumentUrl({ data: { document_url: DOCUMENT_URL } })).toBe(
      DOCUMENT_URL
    );
    expect(extractDocumentUrl({ data: {} })).toBeNull();
    expect(extractDocumentUrl(null)).toBeNull();
  });
});

describe("clientApiEntrepriseFondationDocument", () => {
  it("re-fetches the fondation with the agent use case", async () => {
    mockHttpGet.mockResolvedValueOnce(pdf);
    await clientApiEntrepriseFondationDocument(
      "075-FRUP-00194-01",
      "doc-1",
      UseCase.marches
    );
    expect(mockClientAPIEntreprise).toHaveBeenCalledWith(
      "/v3/ministere_interieur/siaf/fondations/075-FRUP-00194-01",
      expect.any(Function),
      { scope: null, useCase: UseCase.marches }
    );
  });

  it("follows the document_url returned by the token-bound link", async () => {
    mockHttpGet
      .mockResolvedValueOnce(
        encode(JSON.stringify({ data: { document_url: DOCUMENT_URL } }))
      )
      .mockResolvedValueOnce(pdf);

    const file = await clientApiEntrepriseFondationDocument(
      "075-FRUP-00194-01",
      "doc-1",
      UseCase.fraude
    );

    expect(file).toEqual({
      content: pdf,
      nomOriginal: "Statuts 2024.pdf",
      typeMime: "application/pdf",
    });
    expect(mockHttpGet).toHaveBeenNthCalledWith(
      1,
      PROXY_URL,
      expect.objectContaining({
        headers: { Authorization: "Bearer token" },
        responseType: "arraybuffer",
      })
    );
    expect(mockHttpGet).toHaveBeenNthCalledWith(
      2,
      DOCUMENT_URL,
      expect.objectContaining({ headers: undefined })
    );
  });

  it("returns the file directly when the link serves it (staging)", async () => {
    documents[0].url = "https://raw.githubusercontent.com/example.pdf";
    mockHttpGet.mockResolvedValueOnce(pdf);

    const file = await clientApiEntrepriseFondationDocument(
      "075-FRUP-00194-01",
      "doc-1",
      UseCase.fraude
    );

    expect(file.content).toBe(pdf);
    expect(mockHttpGet).toHaveBeenCalledTimes(1);
    // the token is never sent outside API Entreprise
    expect(mockHttpGet).toHaveBeenCalledWith(
      "https://raw.githubusercontent.com/example.pdf",
      expect.objectContaining({ headers: undefined })
    );
    documents[0].url = PROXY_URL;
  });

  it("throws a 404 when the document is not served for this token", async () => {
    await expect(
      clientApiEntrepriseFondationDocument(
        "075-FRUP-00194-01",
        "unknown",
        UseCase.autre
      )
    ).rejects.toBeInstanceOf(HttpNotFound);
    expect(mockHttpGet).not.toHaveBeenCalled();
  });
});
