import { proxyFixedApiRequest } from "@/lib/server/apiProxy";

export function POST(request) {
  return proxyFixedApiRequest(request, ["auth", "otp", "request"]);
}
