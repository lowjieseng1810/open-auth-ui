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

export const DEMO_USER = "demo";
export const DEMO_PASSWORD = "demopass123";
export const SESSION_KEY = "open-auth-ui-demo-session";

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
  if (!payload.email.includes("@") || !payload.email.includes(".")) {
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
      await wait(450);
      const id = payload.identifier.trim().toLowerCase();
      if (id === "fail@example.com") {
        throw new Error("Demo error: that account was rejected.");
      }
      if (id !== DEMO_USER && id !== "demo@example.com") {
        throw new Error("Demo error: unknown account. Use demo / demopass123.");
      }
      if (payload.password !== DEMO_PASSWORD) {
        throw new Error("Demo error: password does not match the demo account.");
      }
      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ user: DEMO_USER, at: Date.now(), demo: true })
      );
    },
    async register(payload) {
      await wait(450);
      if (payload.email.trim().toLowerCase() === "taken@example.com") {
        throw new Error("Demo error: that email is already registered.");
      }
      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ user: payload.username.trim(), at: Date.now(), demo: true, registered: true })
      );
    },
  };
}

export function readDemoSession(): { user: string; registered?: boolean } | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as { user: string; registered?: boolean };
  } catch {
    return null;
  }
}

export function clearDemoSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
