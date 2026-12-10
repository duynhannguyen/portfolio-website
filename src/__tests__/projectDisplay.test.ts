import { describe, expect, it } from "vitest";
import {
  liveHost,
  toDisplayName,
  toFileName,
  toIdentifier,
} from "../components/project/projectDisplay";

describe("projectDisplay helpers", () => {
  it("toDisplayName drops one leading underscore", () => {
    expect(toDisplayName("_Password Generator")).toBe("Password Generator");
    expect(toDisplayName("Weather")).toBe("Weather");
    expect(toDisplayName("__Twice")).toBe("_Twice");
  });

  it("toFileName builds a kebab-case .tsx file name", () => {
    expect(toFileName("_Password Generator")).toBe("password-generator.tsx");
    expect(toFileName("_Shopandgo")).toBe("shopandgo.tsx");
  });

  it("toIdentifier builds a camelCase identifier", () => {
    expect(toIdentifier("_Issue-tracker")).toBe("issueTracker");
    expect(toIdentifier("_Password Generator")).toBe("passwordGenerator");
  });

  it("liveHost returns the URL host or the input when it does not parse", () => {
    expect(liveHost("https://www.shopandgo.online/")).toBe("www.shopandgo.online");
    expect(liveHost("not a url")).toBe("not a url");
  });
});
