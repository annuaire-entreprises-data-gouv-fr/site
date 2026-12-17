import { HttpNotFound } from "#/clients/exceptions";
import routes from "#/clients/routes";
import constants from "#/models/constants";
import type { UseCase } from "#/models/use-cases";
import { httpGet } from "#/utils/network";
import clientAPIEntreprise from "../client.server";
import type { IAPIEntrepriseFondationsRestreintes } from "./types";

type IAPIEntrepriseFondationDocument =
  IAPIEntrepriseFondationsRestreintes["data"]["documents"][number];

export interface IFondationDocumentFile {
  content: ArrayBuffer;
  nomOriginal: string | null;
  typeMime: string | null;
}

const isJsonPayload = (content: ArrayBuffer) =>
  new TextDecoder().decode(content.slice(0, 1024)).trimStart().startsWith("{");

/**
 * Extracts document_url from the proxy JSON payload, whether it sits at the
 * root or under data.
 */
export const extractDocumentUrl = (payload: unknown): string | null => {
  if (!payload || typeof payload !== "object") {
    return null;
  }
  const { document_url, data } = payload as {
    document_url?: unknown;
    data?: { document_url?: unknown };
  };
  const documentUrl = document_url ?? data?.document_url;
  return typeof documentUrl === "string" ? documentUrl : null;
};

/**
 * Only send the API Entreprise token to API Entreprise itself
 * (staging links point directly to an example file hosted elsewhere).
 */
const isApiEntrepriseUrl = (url: string) => {
  try {
    return (
      new URL(url).origin ===
      new URL(process.env.API_ENTREPRISE_URL || "").origin
    );
  } catch {
    return false;
  }
};

const downloadFile = (url: string) =>
  httpGet<ArrayBuffer>(url, {
    headers: isApiEntrepriseUrl(url)
      ? { Authorization: `Bearer ${process.env.API_ENTREPRISE_TOKEN}` }
      : undefined,
    responseType: "arraybuffer",
    timeout: constants.timeout.XXXL,
  });

/**
 * Download a document of a fondation from API Entreprise.
 *
 * Each document carries a `url` valid 1 hour and bound to our token: it is
 * resolved here, server side, so the token never reaches the browser. The
 * fondation is fetched again to get a fresh link, with the agent use case.
 *
 * @see https://entreprise.api.gouv.fr/catalogue/siaf/fondations
 */
export async function clientApiEntrepriseFondationDocument(
  idRnf: string,
  documentId: string,
  useCase: UseCase
): Promise<IFondationDocumentFile> {
  const document = await clientAPIEntreprise<
    IAPIEntrepriseFondationsRestreintes,
    IAPIEntrepriseFondationDocument | undefined
  >(
    routes.apiEntreprise.fondationsRestreintes(idRnf),
    (response) => response.data.documents.find(({ id }) => id === documentId),
    { scope: null, useCase }
  );

  if (!document?.url) {
    throw new HttpNotFound("Fondation document not found");
  }

  let content = await downloadFile(document.url);

  // In production, the link returns a document_url (valid 24 hours) to download the file from
  if (isJsonPayload(content)) {
    const documentUrl = extractDocumentUrl(
      JSON.parse(new TextDecoder().decode(content))
    );
    if (!documentUrl) {
      throw new HttpNotFound("Missing document_url for fondation document");
    }
    content = await downloadFile(documentUrl);
  }

  return {
    content,
    nomOriginal: document.nom_original ?? null,
    typeMime: document.type_mime ?? null,
  };
}
