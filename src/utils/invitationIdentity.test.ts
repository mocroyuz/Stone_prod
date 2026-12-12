import { describe, expect, it } from "vitest";
import { invitationIdentity } from "./invitationIdentity";

describe("invitationIdentity", () => {
  it("keeps the first and last name of an existing Stone account", () => {
    expect(
      invitationIdentity({ name: "Marie Dupont", email: "marie.dupont@x.com", avatar: "https://cdn/x.png" })
    ).toEqual({ displayName: "Marie Dupont", email: "marie.dupont@x.com" });
  });

  it("does not present a name derived from the email as a real name", () => {
    expect(invitationIdentity({ name: "marie dupont", email: "marie.dupont@x.com" }).displayName).toBeNull();
    expect(invitationIdentity({ name: "jo smith", email: "jo_smith@x.com" }).displayName).toBeNull();
    expect(invitationIdentity({ name: "a b", email: "a-b@x.com" }).displayName).toBeNull();
  });

  it("does not present the raw email as a name", () => {
    expect(invitationIdentity({ name: "marie@x.com", email: "marie@x.com" }).displayName).toBeNull();
  });

  it("trusts the name when a profile photo proves the account exists", () => {
    expect(
      invitationIdentity({ name: "marie", email: "marie@x.com", avatar: "https://cdn/x.png" }).displayName
    ).toBe("marie");
  });

  it("keeps a real name that only differs from the email by capitalisation", () => {
    expect(invitationIdentity({ name: "Marie", email: "marie@x.com" }).displayName).toBe("Marie");
  });

  it("handles missing values", () => {
    expect(invitationIdentity({})).toEqual({ displayName: null, email: "" });
    expect(invitationIdentity({ name: null, email: " a@b.co " })).toEqual({ displayName: null, email: "a@b.co" });
  });
});
