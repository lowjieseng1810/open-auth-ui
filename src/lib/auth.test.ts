/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from "vitest";
import {
  DEMO_PASSWORD,
  DEMO_USER,
  createDemoAdapter,
  validateLogin,
  validateRegister,
} from "./auth";

describe("validateLogin", () => {
  it("rejects empty fields", () => {
    expect(validateLogin({ identifier: "", password: "" })).toBeTruthy();
  });

  it("accepts filled fields", () => {
    expect(validateLogin({ identifier: DEMO_USER, password: DEMO_PASSWORD })).toBeNull();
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

  it("rejects invalid email", () => {
    expect(
      validateRegister({
        username: "ada",
        email: "not-an-email",
        password: "password1",
        confirmPassword: "password1",
      })
    ).toContain("email");
  });
});

describe("createDemoAdapter", () => {
  it("accepts the documented demo account", async () => {
    const adapter = createDemoAdapter();
    await expect(adapter.login({ identifier: DEMO_USER, password: DEMO_PASSWORD })).resolves.toBeUndefined();
  });

  it("rejects the documented failure account", async () => {
    const adapter = createDemoAdapter();
    await expect(
      adapter.login({ identifier: "fail@example.com", password: DEMO_PASSWORD })
    ).rejects.toThrow(/rejected/i);
  });

  it("rejects password mismatch on register", async () => {
    expect(
      validateRegister({
        username: "ada",
        email: "ada@example.com",
        password: "password1",
        confirmPassword: "password2",
      })
    ).toBeTruthy();
  });
});
