import { describe, expect, it } from "vitest";
import { redirectFor } from "./redirects";

const WWW = "https://www.winteriorsdecor.com";
const go = (path: string, headers: Record<string, string> = {}, method = "GET") =>
  redirectFor(new Request(`http://localhost:3000${path}`, { headers, method }))?.headers.get("location") ?? null;

describe("redirectFor", () => {
  it("sends only the apex host to www", () => {
    expect(go("/services?a=1&b=2", { host: "winteriorsdecor.com" })).toBe(`${WWW}/services?a=1&b=2`);
    expect(go("/", { host: "WinteriorsDecor.com:443" })).toBe(`${WWW}/`);
    expect(go("/", { host: "127.0.0.1:3000", "x-forwarded-host": "winteriorsdecor.com" })).toBe(`${WWW}/`);
    expect(go("/", { host: "www.winteriorsdecor.com" })).toBeNull();
    expect(go("/", { host: "localhost:3000" })).toBeNull();
    expect(go("/", { host: "evil-winteriorsdecor.com" })).toBeNull();
    expect(go("/", { host: "winteriorsdecor.com" }, "POST")).toBeNull();
  });

  it("moves old and duplicate URLs, keeping the query", () => {
    expect(go("/FITOUT-DUBAI/")).toBe("/services/turnkey-fit-outs");
    expect(go("/ContactUs?x=1")).toBe("/contact?x=1");
    expect(go("/Contact")).toBe("/contact");
    expect(go("/projects/casestudy/31")).toBe("/projects");
    expect(go("/blogs/blogdetail/how-to-create-timeless-interiors")).toBe("/blogs/how-to-create-timeless-interiors");
    expect(go("/blogs/blogdetail/31")).toBe("/blogs");
    expect(go("/blogs/blogs/blogdetail/31")).toBe("/blogs");
    expect(go("/Fitout-dubai", { host: "winteriorsdecor.com" })).toBe(`${WWW}/services/turnkey-fit-outs`);
  });

  it("leaves current pages and case-sensitive files alone", () => {
    for (const path of ["/", "/contact", "/about", "/blogs/how-to-create-timeless-interiors", "/projects/adio", "/drive-image/AbC", "/constructor", "/news/spam.html"]) {
      expect(go(path)).toBeNull();
    }
  });
});
