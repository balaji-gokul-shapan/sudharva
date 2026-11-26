import { proxyFixedApiRequest } from "@/lib/server/apiProxy";

export function POST(request) {
  return proxyFixedApiRequest(request, [
    "forgot_password",
    "otp",
    "request",
  ]);
}
