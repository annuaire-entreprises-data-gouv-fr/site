import { createMiddleware } from "@tanstack/react-start";
import { Exception } from "#/models/exceptions";

export const UNEXPECTED_SERVER_FN_RESPONSE_ERROR =
  "UnexpectedServerFnResponseError";

export class UnexpectedServerFnResponseError extends Exception {
  constructor(response: Response) {
    const contentType = response.headers.get("content-type") ?? "unknown";
    super({
      name: UNEXPECTED_SERVER_FN_RESPONSE_ERROR,
      message: `Server function call returned a ${response.status} ${contentType} response that was not sent by the server function`,
      context: {
        responseStatus: String(response.status),
        responseContentType: contentType,
        responseUrl: response.url,
      },
    });
  }
}

export const isUnexpectedServerFnResponseError = (error: unknown) =>
  error instanceof Error && error.name === UNEXPECTED_SERVER_FN_RESPONSE_ERROR;

/**
 * When a server function call gets a successful response that was not
 * serialized by TanStack Start (e.g. an HTML page from the WAF bot
 * protection), the Start client resolves the call with the raw Response
 * instead of throwing. Callers would then use a Response as data, crash
 * further down, and possibly cache it. Our server functions never return a raw
 * Response, so reject the call instead.
 */
export const rejectUnexpectedResponseMiddleware = createMiddleware({
  type: "function",
}).client(async ({ next }) => {
  const result = await next();
  // The typings do not expose it, but the client result holds the value the
  // server function call resolved with
  const data = (result as typeof result & { result?: unknown }).result;

  if (data instanceof Response) {
    throw new UnexpectedServerFnResponseError(data);
  }

  return result;
});
