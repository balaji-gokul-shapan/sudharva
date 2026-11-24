import axios from "axios";
import {
  getUpstreamHttpsAgent,
  isTlsCertificateError,
} from "@/lib/upstreamHttps";

const FORWARDED_HEADERS = ["accept", "authorization", "content-type"];
const FIXED_ROUTE_CONFIG = {
  "auth/otp/request": {
    errorMessage: "Could not reach OTP service.",
    logLabel: "OTP",
    trailingSlash: true,
  },
  "auth/otp/verify": {
    errorMessage: "Could not reach OTP verify service.",
    logLabel: "OTP verify",
    trailingSlash: false,
    transformPayload: normalizeOtpVerifyPayload,
  },
  "forgot_password/otp/request": {
    errorMessage: "Could not reach forgot-password OTP service.",
    logLabel: "Forgot-password OTP",
    trailingSlash: true,
  },
  "forgot_password/otp/verify": {
    errorMessage: "Could not reach forgot-password OTP verify service.",
    logLabel: "Forgot-password OTP verify",
    trailingSlash: true,
  },
  "forgot_password/reset": {
    errorMessage: "Could not reach forgot-password reset service.",
    logLabel: "Forgot-password reset",
    trailingSlash: true,
  },
  "institute/validate": {
    errorMessage: "Could not reach organisation validation service.",
    logLabel: "Organisation validation",
    trailingSlash: true,
  },
  "institute/questions": {
    errorMessage: "Could not reach organisation questionnaire service.",
    logLabel: "Organisation questionnaire",
    trailingSlash: true,
    preserveQuery: true,
  },
  "institute/verify-answers": {
    errorMessage: "Could not reach questionnaire answer verification service.",
    logLabel: "Questionnaire answer verification",
    trailingSlash: true,
  },
  contact: {
    errorMessage: "Could not reach the contact service.",
    logLabel: "Contact",
    trailingSlash: true,
  },
};

function normalizeOtpVerifyPayload(payload) {
  const otp = String(payload?.otp ?? "")
    .replace(/\D/g, "")
    .slice(0, 6);
  const email =
    payload?.email == null ? null : String(payload.email).trim() || null;
  const mobile_number =
    payload?.mobile_number == null
      ? null
      : String(payload.mobile_number).trim() || null;
  const user_credentials = String(
    payload?.user_credentials ?? email ?? mobile_number ?? "",
  ).trim();

  return { otp, email, mobile_number, user_credentials };
}

function getApiBaseUrl(path) {
  const isPincodeRequest = path[0] === "pincode";
  const envName = isPincodeRequest ? "PINCODE_API_BASE_URL" : "API_BASE_URL";
  const rawUrl = process.env[envName];

  if (!rawUrl) {
    throw new Error(`${envName} is not configured on the server.`);
  }

  const baseUrl = new URL(rawUrl);
  if (!["http:", "https:"].includes(baseUrl.protocol)) {
    throw new Error(`${envName} must use HTTP or HTTPS.`);
  }

  return { baseUrl, envName };
}

function getApiPrefix(baseUrl) {
  if (process.env.NEXT_APP_API_PREFIX !== undefined) {
    const prefix = process.env.NEXT_APP_API_PREFIX.trim().replace(/^\/+|\/+$/g, "");
    return prefix ? `/${prefix}` : "";
  }

  const normalizedPathname = baseUrl.pathname.replace(/\/+$/, "");
  return /\/api$/i.test(normalizedPathname) ? "" : "/api";
}

function normalizeJwtToken(value = "") {
  const raw = String(value || "").trim();
  if (!raw) return "";

  const withoutBearer = raw.replace(/^Bearer\s+/i, "").trim();
  const withoutQuotes = withoutBearer.replace(/^['"]|['"]$/g, "").trim();

  let decoded = withoutQuotes;
  try {
    decoded = decodeURIComponent(withoutQuotes);
  } catch {
    decoded = withoutQuotes;
  }

  const token = decoded.trim();
  if (!token || ["undefined", "null", "[object Object]"].includes(token)) {
    return "";
  }
  if (/\s/.test(token)) return "";

  return token;
}

function getUpstreamUrl(request, path, routeConfig) {
  const { baseUrl, envName } = getApiBaseUrl(path);
  const upstreamUrl = new URL(baseUrl);
  const basePath = upstreamUrl.pathname.replace(/\/+$/, "");
  const authBasePath = /^\/api\/auth$/i.test(basePath);
  const usesAuthBasePath =
    authBasePath && path[0] === "auth" && path[1] === "otp";
  const pathForBase = usesAuthBasePath ? path.slice(1) : path;
  const apiPrefix = usesAuthBasePath ? "" : getApiPrefix(baseUrl);
  const method = request.method.toUpperCase();
  const localPath = new URL(request.url);
  const trailingSlash =
    routeConfig?.trailingSlash ??
    (localPath.pathname.endsWith("/") ||
      (path[0] === "coupons" && !["GET", "HEAD"].includes(method)));
  const encodedPath = pathForBase
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  upstreamUrl.pathname = `${basePath}${apiPrefix}/${encodedPath}${
    trailingSlash ? "/" : ""
  }`;
  upstreamUrl.search = routeConfig && !routeConfig.preserveQuery
    ? ""
    : localPath.search;

  return { upstreamUrl, envName };
}

async function forwardRequest(request, path, { dynamic }) {
  const routeKey = path.join("/");
  const routeConfig = FIXED_ROUTE_CONFIG[routeKey];

  if (
    path.length === 0 ||
    path.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    return Response.json({ error: "Invalid API path." }, { status: 400 });
  }

  let resolvedUpstreamUrl;
  let envName;
  try {
    const result = getUpstreamUrl(request, path, routeConfig);
    resolvedUpstreamUrl = result.upstreamUrl.toString();
    envName = result.envName;
  } catch (error) {
    return Response.json(
      { error: error.message || "API URL is not configured on the server." },
      { status: 500 },
    );
  }

  const method = request.method.toUpperCase();
  const headers = new Headers();
  if (dynamic) {
    for (const name of FORWARDED_HEADERS) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }

    const isMastersRequest = path[0] === "masters";
    const isRefreshRequest =
      path.join("/") === "auth/runner/token/refresh";
    const cookieToken = normalizeJwtToken(
      request.cookies.get("auth_access_token")?.value,
    );

    if (isMastersRequest || isRefreshRequest) {
      headers.delete("authorization");
    } else if (!normalizeJwtToken(headers.get("authorization")) && cookieToken) {
      headers.set("authorization", `Bearer ${cookieToken}`);
    } else {
      const token = normalizeJwtToken(headers.get("authorization"));
      if (token) headers.set("authorization", `Bearer ${token}`);
    }
  } else {
    headers.set("Content-Type", "application/json");
    headers.set("Accept", "application/json");
    headers.set("ngrok-skip-browser-warning", "true");
  }

  const hasBody = !["GET", "HEAD"].includes(method);
  let requestBody;
  if (hasBody) {
    if (routeConfig) {
      let payload;
      try {
        payload = await request.json();
      } catch {
        return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
      }
      requestBody = routeConfig.transformPayload
        ? routeConfig.transformPayload(payload)
        : payload;
    } else {
      requestBody = await request.arrayBuffer();
    }
  }

  const label = routeConfig?.logLabel || "API proxy";
  if (process.env.NODE_ENV !== "production") {
    console.log(
      "[api-proxy]",
      envName,
      method,
      new URL(request.url).pathname,
      "->",
      resolvedUpstreamUrl,
    );
  }

  let upstreamResponse;
  try {
    upstreamResponse = await axios.request({
      url: resolvedUpstreamUrl,
      method,
      headers: Object.fromEntries(headers.entries()),
      data: requestBody,
      responseType: dynamic ? "arraybuffer" : "text",
      validateStatus: () => true,
      ...(dynamic && {
        maxRedirects: ["GET", "HEAD"].includes(method) ? 5 : 0,
      }),
      httpsAgent: getUpstreamHttpsAgent(resolvedUpstreamUrl),
    });
  } catch (error) {
    const cause = error?.cause;
    const tlsError = isTlsCertificateError(error);
    const errorMessage =
      routeConfig?.errorMessage || "Could not reach the configured API server.";

    console.error(`${label} upstream request failed`, {
      url: resolvedUpstreamUrl,
      message: error?.message,
      code: cause?.code,
      cause: cause?.message,
      tlsError,
      insecureDevSslEnabled:
        process.env.NODE_ENV !== "production" &&
        process.env.ALLOW_INSECURE_DEV_SSL === "true",
    });

    return Response.json(
      {
        error: errorMessage,
        ...(process.env.NODE_ENV !== "production" && {
          env: envName,
          url: resolvedUpstreamUrl,
          details:
            cause?.code ||
            cause?.message ||
            error?.code ||
            error?.message,
          ...(tlsError && {
            hint:
              "TLS certificate validation failed. Install the upstream root CA, or set ALLOW_INSECURE_DEV_SSL=true for local development only.",
          }),
        }),
      },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  const forwardedResponseHeaders = dynamic
    ? ["content-type", "content-disposition", "cache-control", "etag", "location"]
    : ["content-type"];

  for (const name of forwardedResponseHeaders) {
    const value = upstreamResponse.headers?.[name];
    if (value) responseHeaders.set(name, value);
  }

  if (dynamic && upstreamResponse.headers?.["set-cookie"]) {
    responseHeaders.append("set-cookie", upstreamResponse.headers["set-cookie"]);
  }

  if (process.env.NODE_ENV !== "production") {
    console.log(
      "[api-proxy]",
      method,
      resolvedUpstreamUrl,
      "status",
      upstreamResponse.status,
    );
  }

  const bodyAllowed =
    method !== "HEAD" && ![204, 205, 304].includes(upstreamResponse.status);
  const responseBody = !bodyAllowed
    ? null
    : dynamic
      ? new Uint8Array(upstreamResponse.data)
      : typeof upstreamResponse.data === "string"
        ? upstreamResponse.data
        : JSON.stringify(upstreamResponse.data ?? {});

  return new Response(responseBody, {
    status: upstreamResponse.status,
    headers: responseHeaders,
  });
}

export async function proxyDynamicApiRequest(request, { params }) {
  const { path = [] } = await params;
  return forwardRequest(request, path, { dynamic: true });
}

export function proxyFixedApiRequest(request, path) {
  return forwardRequest(request, path, { dynamic: false });
}
