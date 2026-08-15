export type LoginPayload = {
  identifier: string;
  password: string;
};

export type RegisterPayload = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthAdapter = {
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
};

export function validateLogin(payload: LoginPayload): string | null {
  if (!payload.identifier.trim() || !payload.password) {
    return "Enter your username or email and password.";
  }
  return null;
}

export function validateRegister(payload: RegisterPayload): string | null {
  if (payload.username.trim().length < 3) {
    return "Username must be at least 3 characters.";
  }
  if (!payload.email.includes("@")) {
    return "Enter a valid email address.";
  }
  if (payload.password.length < 8) {
    return "Use at least 8 characters.";
  }
  if (payload.password !== payload.confirmPassword) {
    return "Passwords do not match.";
  }
  return null;
}

/** Demo-only adapter. Not production authentication. */
export function createDemoAdapter(): AuthAdapter {
  return {
    async login(payload) {
      await wait(400);
      if (payload.identifier === "fail@example.com") {
        throw new Error("Demo error: that account was rejected.");
      }
      if (payload.password.length < 8) {
        throw new Error("Demo error: password is too short.");
      }
    },
    async register(payload) {
      await wait(400);
      if (payload.email === "taken@example.com") {
        throw new Error("Demo error: that email is already registered.");
      }
    },
  };
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
