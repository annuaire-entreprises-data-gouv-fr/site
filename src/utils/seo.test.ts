import { describe, expect, it } from "vitest";
import { meta } from "./seo";

describe("meta", () => {
  // These browsers edit the page before hydration, which then fails
  it.each([
    ["Safari (iOS)", "format-detection", "telephone=no"],
    ["Chrome (iOS)", "chrome", "nointentdetection"],
  ])("stops %s from editing the text of the page", (_, name, content) => {
    expect(meta({})).toContainEqual({ name, content });
  });
});
