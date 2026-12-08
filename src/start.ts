import { createStart } from "@tanstack/react-start";
import { rejectUnexpectedResponseMiddleware } from "#/server-functions/unexpected-response-middleware";

export const startInstance = createStart(() => ({
  functionMiddleware: [rejectUnexpectedResponseMiddleware],
}));
