const RESERVED_ALIASES = new Set([
  "api",
  "auth",
  "login",
  "register",
  "logout",
  "dashboard",
  "analytics",
  "admin",
  "health",
]);

/**
 * Validates and normalizes a URL.
 * Returns { valid: true, normalizedUrl } or { valid: false, error }.
 */
export const validateUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { valid: false, error: "URL is required." };
  }

  let candidate = rawUrl.trim();
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { valid: false, error: "Only HTTP and HTTPS protocols are allowed." };
    }

    // Prevent infinite redirect loops by blocking our own domain
    if (process.env.BASE_URL) {
      const baseHost = new URL(process.env.BASE_URL).hostname;
      if (parsed.hostname === baseHost) {
        return { valid: false, error: "Cannot shorten a URL from this domain." };
      }
    }

    return { valid: true, normalizedUrl: parsed.toString() };
  } catch {
    return { valid: false, error: "Please provide a valid URL." };
  }
};

/**
 * Validates a user-supplied custom alias.
 */
export const validateCustomAlias = (alias) => {
  if (typeof alias !== "string") {
    return { valid: false, error: "Custom alias must be a string." };
  }

  const trimmed = alias.trim();
  if (!/^[a-zA-Z0-9_-]{3,20}$/.test(trimmed)) {
    return {
      valid: false,
      error: "Custom alias must be 3-20 characters (letters, numbers, - or _).",
    };
  }

  if (RESERVED_ALIASES.has(trimmed.toLowerCase())) {
    return { valid: false, error: "This alias is reserved. Please choose another." };
  }

  return { valid: true, alias: trimmed };
};
