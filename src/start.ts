import { createCsrfMiddleware, createStart } from "@tanstack/react-start";
import { rejectUnexpectedResponseMiddleware } from "#/server-functions/unexpected-response-middleware";

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  functionMiddleware: [rejectUnexpectedResponseMiddleware],
  requestMiddleware: [csrfMiddleware],
}));
