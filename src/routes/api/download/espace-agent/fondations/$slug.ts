import { createFileRoute } from "@tanstack/react-router";
import z from "zod";
import { clientApiEntrepriseFondationDocument } from "#/clients/api-entreprise/fondations-restreintes/document.server";
import { HttpBadRequestError, HttpForbiddenError } from "#/clients/exceptions";
import { EAdministration } from "#/models/administrations/e-administration";
import {
  ApplicationRights,
  hasRights,
} from "#/models/authentication/user/rights";
import { FetchRessourceException } from "#/models/exceptions";
import { UseCase } from "#/models/use-cases";
import { defaultHeadersMiddleware } from "#/routes/api/-middlewares";
import { isIdRnf } from "#/utils/helpers/fondations";
import { logErrorInSentry } from "#/utils/sentry";
import { getCurrentSession } from "#/utils/session/index.server";

const downloadParamsSchema = z.object({
  idRnf: z.string().refine(isIdRnf),
  document: z.string().regex(/^[\w-]{1,100}$/),
  useCase: z.enum(Object.values(UseCase) as [UseCase, ...UseCase[]]),
});

const contentDisposition = (nomOriginal: string | null) => {
  const filename = nomOriginal || "document-fondation";
  const asciiFilename = filename
    .normalize("NFD")
    .replace(/[^\w.\- ]/g, "")
    .trim();
  return `attachment; filename="${asciiFilename || "document-fondation"}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
};

export const Route = createFileRoute(
  "/api/download/espace-agent/fondations/$slug"
)({
  server: {
    middleware: [
      defaultHeadersMiddleware({
        "X-Accel-Buffering": "no",
      }),
    ],
    handlers: {
      GET: async ({ request, params }) => {
        const { searchParams } = new URL(request.url);

        try {
          const session = await getCurrentSession();

          if (!hasRights(session.data, ApplicationRights.isAgent)) {
            throw new HttpForbiddenError("Unauthorized account");
          }

          const parsed = downloadParamsSchema.safeParse({
            idRnf: params.slug,
            document: searchParams.get("document"),
            useCase: searchParams.get("useCase"),
          });
          if (!parsed.success) {
            throw new HttpBadRequestError("Invalid fondation document request");
          }

          const { idRnf, document, useCase } = parsed.data;
          const file = await clientApiEntrepriseFondationDocument(
            idRnf,
            document,
            useCase
          );

          return new Response(file.content, {
            status: 200,
            headers: {
              "Content-Type": file.typeMime || "application/octet-stream",
              "Content-Disposition": contentDisposition(file.nomOriginal),
            },
          });
        } catch (e: any) {
          const message = "Failed to download fondation document";
          logErrorInSentry(
            new FetchRessourceException({
              cause: e,
              ressource: "FondationsDocuments",
              message,
              administration: EAdministration.SIAF,
              context: { idRnf: params.slug },
            })
          );
          return Response.json({ message }, { status: e.status || 500 });
        }
      },
    },
  },
});
