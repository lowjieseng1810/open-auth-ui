import "./styles/shell.css";
import "./styles/login.css";
import "./styles/register.css";
import { createDemoAdapter, validateLogin, validateRegister } from "./lib/auth";

const adapter = createDemoAdapter();
const root = document.getElementById("app")!;

function googleIcon(): string {
  return `<span class="google-login-icon-wrap" aria-hidden="true">
    <svg class="google-login-icon" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.92h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.41z"></path>
      <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.62-2.36l-3.24-2.54c-.9.6-2.05.96-3.38.96-2.61 0-4.82-1.76-5.61-4.13H3.04v2.62A10 10 0 0 0 12 22z"></path>
      <path fill="#FBBC05" d="M6.39 13.93A6.02 6.02 0 0 1 6.08 12c0-.67.11-1.32.31-1.93V7.45H3.04A10 10 0 0 0 2 12c0 1.61.39 3.14 1.04 4.55l3.35-2.62z"></path>
      <path fill="#EA4335" d="M12 5.94c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.96 2.95 14.7 2 12 2a10 10 0 0 0-8.96 5.45l3.35 2.62C7.18 7.7 9.39 5.94 12 5.94z"></path>
    </svg>
  </span>`;
}

function render(): void {
  const register = window.location.hash.includes("register");
  root.innerHTML = register ? registerMarkup() : loginMarkup();
  bind(register);
}

function loginMarkup(): string {
  return `
    <div class="login-page">
      <div class="login-panel">
        <span class="login-brand">Open Auth UI</span>
        <h2>Login</h2>
        <p class="auth-note">Frontend demo only. Demo accept: any user except fail@example.com, password 8+ chars.</p>
        <div id="auth-alert" class="alert" hidden></div>
        <form id="login-form">
          <div class="mb-3">
            <label for="username" class="form-label">Username or email</label>
            <input type="text" id="username" name="username" class="form-control" autocomplete="username" maxlength="254" required />
          </div>
          <div class="mb-3">
            <label for="loginPassword" class="form-label">Password</label>
            <div class="password-field-wrap">
              <input type="password" id="loginPassword" name="password" class="form-control" autocomplete="current-password" maxlength="128" required />
              <button type="button" class="show-password-button" id="showPasswordButton" aria-label="Show password">Show</button>
            </div>
          </div>
          <div class="forgot-password-row"><a href="#forgot">Forgot password?</a></div>
          <button type="submit" class="btn btn-login" id="submit-btn">Login</button>
        </form>
        <div class="login-divider" aria-hidden="true"><span>OR</span></div>
        <button type="button" class="google-login-button" id="google-btn">${googleIcon()}<span class="google-login-text">Continue with Google</span></button>
        <p class="login-register-text">Don't have an account? <a href="#/register">Register here</a>.</p>
      </div>
    </div>
  `;
}

function registerMarkup(): string {
  return `
    <div class="register-page">
      <div class="register-panel">
        <span class="register-brand">Open Auth UI</span>
        <h2>Register</h2>
        <p class="auth-note">Frontend demo only. taken@example.com simulates a backend conflict.</p>
        <div id="auth-alert" class="alert" hidden></div>
        <form class="register-form" id="registerForm">
          <div class="mb-3">
            <label for="username" class="form-label">Username</label>
            <input type="text" id="username" name="username" class="form-control" minlength="3" maxlength="30" autocomplete="username" required />
          </div>
          <div class="mb-3">
            <label for="email" class="form-label">Email</label>
            <input type="email" id="email" name="email" class="form-control" maxlength="254" autocomplete="email" required />
            <div class="form-text register-help">Used for password recovery in a real app.</div>
          </div>
          <div class="mb-3">
            <label for="password" class="form-label">Password</label>
            <input type="password" id="password" name="password" class="form-control" minlength="8" maxlength="128" autocomplete="new-password" required />
            <div class="form-text register-help">Use at least 8 characters.</div>
          </div>
          <div class="mb-3">
            <label for="confirm_password" class="form-label">Confirm Password</label>
            <input type="password" id="confirm_password" name="confirm_password" class="form-control" minlength="8" maxlength="128" autocomplete="new-password" required />
            <div id="passwordMismatch" class="register-mismatch" style="display:none;">Passwords do not match.</div>
          </div>
          <div class="form-check register-check mb-3">
            <input type="checkbox" class="form-check-input" id="showPasswords" />
            <label class="form-check-label" for="showPasswords">Show passwords</label>
          </div>
          <button type="submit" class="btn btn-register" id="submit-btn">Register</button>
        </form>
        <p class="register-login-text">Already have an account? <a href="#/login">Login here</a>.</p>
      </div>
    </div>
  `;
}

function setAlert(message: string, kind: "info" | "error"): void {
  const el = document.getElementById("auth-alert");
  if (!el) {
    return;
  }
  el.hidden = !message;
  el.textContent = message;
  el.className = kind === "error" ? "alert alert-error" : "alert alert-info";
}

function bind(isRegister: boolean): void {
  if (!isRegister) {
    const password = document.getElementById("loginPassword") as HTMLInputElement;
    const toggle = document.getElementById("showPasswordButton") as HTMLButtonElement;
    toggle.addEventListener("click", () => {
      const hidden = password.type === "password";
      password.type = hidden ? "text" : "password";
      toggle.textContent = hidden ? "Hide" : "Show";
      toggle.setAttribute("aria-label", hidden ? "Hide password" : "Show password");
    });
    document.getElementById("login-form")!.addEventListener("submit", async (event) => {
      event.preventDefault();
      const identifier = (document.getElementById("username") as HTMLInputElement).value;
      const value = password.value;
      const invalid = validateLogin({ identifier, password: value });
      if (invalid) {
        setAlert(invalid, "error");
        return;
      }
      await run(async () => adapter.login({ identifier, password: value }), "Signed in (demo). Wire this to your backend.");
    });
    document.getElementById("google-btn")!.addEventListener("click", () => {
      setAlert("Google button is UI only. Connect your own OAuth in the host app.", "info");
    });
    return;
  }

  const passwordInput = document.getElementById("password") as HTMLInputElement;
  const confirmPasswordInput = document.getElementById("confirm_password") as HTMLInputElement;
  const mismatch = document.getElementById("passwordMismatch") as HTMLElement;
  document.getElementById("showPasswords")!.addEventListener("change", (event) => {
    const type = (event.target as HTMLInputElement).checked ? "text" : "password";
    passwordInput.type = type;
    confirmPasswordInput.type = type;
  });
  confirmPasswordInput.addEventListener("input", () => {
    mismatch.style.display =
      confirmPasswordInput.value && confirmPasswordInput.value !== passwordInput.value ? "block" : "none";
  });
  document.getElementById("registerForm")!.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = {
      username: (document.getElementById("username") as HTMLInputElement).value,
      email: (document.getElementById("email") as HTMLInputElement).value,
      password: passwordInput.value,
      confirmPassword: confirmPasswordInput.value,
    };
    const invalid = validateRegister(payload);
    if (invalid) {
      if (invalid === "Passwords do not match.") {
        mismatch.style.display = "block";
        confirmPasswordInput.focus();
      }
      setAlert(invalid, "error");
      return;
    }
    mismatch.style.display = "none";
    await run(async () => adapter.register(payload), "Registered (demo). Wire this to your backend.");
  });
}

async function run(action: () => Promise<void>, success: string): Promise<void> {
  const button = document.getElementById("submit-btn") as HTMLButtonElement;
  button.disabled = true;
  button.textContent = "Working…";
  try {
    await action();
    setAlert(success, "info");
  } catch (error) {
    setAlert(error instanceof Error ? error.message : "Request failed.", "error");
  } finally {
    button.disabled = false;
    button.textContent = window.location.hash.includes("register") ? "Register" : "Login";
  }
}

window.addEventListener("hashchange", render);
render();
