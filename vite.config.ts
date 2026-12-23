import "dotenv/config";
import { sentryTanstackStart } from "@sentry/tanstackstart-react/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

/**
 * Server function ids are the bare function name, so that they stay readable
 * and stable across deploys. TanStack Start silently suffixes a duplicate name
 * with `_1`, and which function gets the suffix depends on the build order: a
 * client from a previous deploy could then call the wrong server function.
 * Fail the build instead.
 */
const serverFnFilenames = new Map<string, string>();

const generateServerFnId = ({
  filename,
  functionName,
}: {
  filename: string;
  functionName: string;
}) => {
  const id = functionName.replace("_createServerFn_handler", "");
  const knownFilename = serverFnFilenames.get(id);
  if (knownFilename && knownFilename !== filename) {
    throw new Error(
      `Duplicate server function name "${id}" in ${knownFilename} and ${filename}. Server function names must be unique.`
    );
  }
  serverFnFilenames.set(id, filename);
  return id;
};

const config = defineConfig({
  server: {
    headers: {
      // Vite lets browsers cache pre-bundled dependencies for a year. Modules
      // left over from a previous dependency cache then break the client with
      // "504 (Outdated Optimize Dep)".
      "Cache-Control": "no-store",
    },
  },
  css: {
    lightningcss: {
      errorRecovery: true,
    },
  },
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    tanstackStart({
      serverFns: {
        generateFunctionId: generateServerFnId,
      },
    }),
    viteReact(),
    nitro(),
    sentryTanstackStart({
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      sentryUrl: process.env.SENTRY_URL,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      telemetry: false,
      release: {
        create: true,
        finalize: true,
        name: process.env.SOURCE_VERSION,
        setCommits: {
          ignoreMissing: true,
          auto: true,
        },
      },
    }),
  ],
});

export default config;
