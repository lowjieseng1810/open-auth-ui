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

export type DemoAccount = {
  username: string;
  email: string;
  salt: string;
  passwordHash: string;
  createdAt: number;
};

export const DEMO_USER = "demo";
export const DEMO_PASSWORD = "demopass123";
export const SESSION_KEY = "open-auth-ui-demo-session";
export const ACCOUNTS_KEY = "open-auth-ui-demo-accounts";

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
  if (!/^[a-zA-Z0-9._-]+$/.test(payload.username.trim())) {
    return "Username may use letters, numbers, dots, underscores, and hyphens.";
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

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function randomSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function loadAccounts(): DemoAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as DemoAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAccounts(accounts: DemoAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function findAccount(identifier: string, accounts: DemoAccount[]): DemoAccount | undefined {
  const id = identifier.trim().toLowerCase();
  return accounts.find(
    (account) => account.username.toLowerCase() === id || account.email.toLowerCase() === id
  );
}

async function ensureSeedAccount(accounts: DemoAccount[]): Promise<DemoAccount[]> {
  if (findAccount(DEMO_USER, accounts) || findAccount("demo@example.com", accounts)) {
    return accounts;
  }
  const salt = "olk-demo-seed-v1";
  const seeded: DemoAccount = {
    username: DEMO_USER,
    email: "demo@example.com",
    salt,
    passwordHash: await hashPassword(DEMO_PASSWORD, salt),
    createdAt: 0,
  };
  const next = [...accounts, seeded];
  saveAccounts(next);
  return next;
}

function writeSession(user: string, registered = false): void {
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ user, at: Date.now(), demo: true, registered })
  );
}

/** Demo-only adapter. Not production authentication. */
export function createDemoAdapter(): AuthAdapter {
  return {
    async login(payload) {
      await wait(280);
      const id = payload.identifier.trim().toLowerCase();
      if (id === "fail@example.com") {
        throw new Error("Demo error: that account was rejected.");
      }
      const accounts = await ensureSeedAccount(loadAccounts());
      const account = findAccount(payload.identifier, accounts);
      if (!account) {
        throw new Error("Demo error: unknown account. Register first, or use demo / demopass123.");
      }
      const hashed = await hashPassword(payload.password, account.salt);
      if (hashed !== account.passwordHash) {
        throw new Error("Demo error: password does not match that demo account.");
      }
      writeSession(account.username);
    },
    async register(payload) {
      await wait(280);
      const email = payload.email.trim().toLowerCase();
      const username = payload.username.trim();
      if (email === "taken@example.com") {
        throw new Error("Demo error: that email is already registered.");
      }
      const accounts = await ensureSeedAccount(loadAccounts());
      if (findAccount(username, accounts) || findAccount(email, accounts)) {
        throw new Error("Demo error: that username or email is already registered.");
      }
      const salt = randomSalt();
      const account: DemoAccount = {
        username,
        email,
        salt,
        passwordHash: await hashPassword(payload.password, salt),
        createdAt: Date.now(),
      };
      saveAccounts([...accounts, account]);
      writeSession(username, true);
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
