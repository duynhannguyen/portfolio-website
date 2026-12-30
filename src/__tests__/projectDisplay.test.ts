import { describe, expect, it } from "vitest";
import {
  liveHost,
  toFileName,
  toIdentifier,
} from "../components/project/projectDisplay";

describe("projectDisplay helpers", () => {
  it("toFileName appends .tsx to the slug", () => {
    expect(toFileName("password-generator")).toBe("password-generator.tsx");
    expect(toFileName("gap-trang")).toBe("gap-trang.tsx");
  });

  it("toIdentifier builds a camelCase identifier from the slug", () => {
    expect(toIdentifier("issue-tracker")).toBe("issueTracker");
    expect(toIdentifier("password-generator")).toBe("passwordGenerator");
    expect(toIdentifier("gap-trang")).toBe("gapTrang");
  });

  it("liveHost returns the URL host or the input when it does not parse", () => {
    expect(liveHost("https://www.example.com/")).toBe("www.example.com");
    expect(liveHost("not a url")).toBe("not a url");
  });
});
