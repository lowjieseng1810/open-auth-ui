import { describe, expect, it } from "vitest";
import { validateLogin, validateRegister } from "./auth";

describe("validateLogin", () => {
  it("rejects empty fields", () => {
    expect(validateLogin({ identifier: "", password: "" })).toBeTruthy();
  });

  it("accepts filled fields", () => {
    expect(validateLogin({ identifier: "ada", password: "password1" })).toBeNull();
  });
});

describe("validateRegister", () => {
  it("rejects mismatched passwords", () => {
    expect(
      validateRegister({
        username: "ada",
        email: "ada@example.com",
        password: "password1",
        confirmPassword: "password2",
      })
    ).toBe("Passwords do not match.");
  });

  it("rejects short usernames", () => {
    expect(
      validateRegister({
        username: "ad",
        email: "ada@example.com",
        password: "password1",
        confirmPassword: "password1",
      })
    ).toContain("Username");
  });
});
