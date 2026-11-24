import { NextResponse } from "next/server";

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const decodeCookieToken = (value = "") => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const isJwtExpired = (token) => {
  try {
    const encodedPayload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const paddedPayload = encodedPayload.padEnd(
      Math.ceil(encodedPayload.length / 4) * 4,
      "=",
    );
    const payload = JSON.parse(atob(paddedPayload));
    return typeof payload.exp === "number" && payload.exp <= Date.now() / 1000;
  } catch {
    return false;
  }
};

const extractTokens = (payload = {}) => {
  const source = payload?.data ?? payload;
  const tokenContainer = source?.tokens || source?.token_data || source?.auth || {};

  return {
    accessToken:
      source?.access ||
      source?.access_token ||
      source?.accessToken ||
      tokenContainer?.access ||
      tokenContainer?.access_token ||
      tokenContainer?.accessToken ||
      "",
    refreshToken:
      source?.refresh ||
      source?.refresh_token ||
      source?.refreshToken ||
      tokenContainer?.refresh ||
      tokenContainer?.refresh_token ||
      tokenContainer?.refreshToken ||
      "",
  };
};

const replaceRequestCookie = (cookieHeader, name, value) => {
  const encodedValue = encodeURIComponent(value);
  const entries = String(cookieHeader || "")
    .split(";")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .filter((entry) => entry.split("=", 1)[0] !== name);

  entries.push(`${name}=${encodedValue}`);
  return entries.join("; ");
};

export async function proxy(request) {
  const accessToken = decodeCookieToken(
    request.cookies.get("auth_access_token")?.value || "",
  );
  const refreshToken = decodeCookieToken(
    request.cookies.get("auth_refresh_token")?.value || "",
  );

  if (!accessToken && !refreshToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (accessToken && !isJwtExpired(accessToken)) {
    return NextResponse.next();
  }

  if (!refreshToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const refreshResponse = await fetch(
      new URL("/api/auth/runner/token/refresh", request.url),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: refreshToken }),
        cache: "no-store",
      },
    );

    if (!refreshResponse.ok) {
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("auth_access_token");
      response.cookies.delete("auth_refresh_token");
      return response;
    }

    const tokens = extractTokens(await refreshResponse.json());
    if (!tokens.accessToken) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const nextRefreshToken = tokens.refreshToken || refreshToken;
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(
      "cookie",
      replaceRequestCookie(
        replaceRequestCookie(
          requestHeaders.get("cookie"),
          "auth_access_token",
          tokens.accessToken,
        ),
        "auth_refresh_token",
        nextRefreshToken,
      ),
    );

    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.cookies.set("auth_access_token", tokens.accessToken, {
      path: "/",
      maxAge: COOKIE_MAX_AGE_SECONDS,
      sameSite: "lax",
    });
    response.cookies.set("auth_refresh_token", nextRefreshToken, {
      path: "/",
      maxAge: COOKIE_MAX_AGE_SECONDS,
      sameSite: "lax",
    });
    return response;
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/users", "/users/:path*"],
};
