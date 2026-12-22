// The email someone gave on /apply, so the Lab sign-up can fill it in. Kept in this tab's
// sessionStorage only: never in a URL, never sent anywhere, gone when the tab closes.
const KEY = "apl.apply.email";

export function rememberEmail(email: string): void {
  try {
    window.sessionStorage.setItem(KEY, email);
  } catch {
    // storage blocked: they type it again
  }
}

/** The email, or "" when there is none. */
export function givenEmail(): string {
  try {
    return window.sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
