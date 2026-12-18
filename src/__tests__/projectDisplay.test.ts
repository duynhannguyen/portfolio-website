import { describe, expect, it } from "vitest";
import {
  liveHost,
  toFileName,
  toIdentifier,
} from "../components/project/projectDisplay";

describe("projectDisplay helpers", () => {
  it("toFileName appends .tsx to the slug", () => {
    expect(toFileName("password-generator")).toBe("password-generator.tsx");
    expect(toFileName("shopandgo")).toBe("shopandgo.tsx");
  });

  it("toIdentifier builds a camelCase identifier from the slug", () => {
    expect(toIdentifier("issue-tracker")).toBe("issueTracker");
    expect(toIdentifier("password-generator")).toBe("passwordGenerator");
    expect(toIdentifier("shopandgo")).toBe("shopandgo");
  });

  it("liveHost returns the URL host or the input when it does not parse", () => {
    expect(liveHost("https://www.shopandgo.online/")).toBe("www.shopandgo.online");
    expect(liveHost("not a url")).toBe("not a url");
  });
});
