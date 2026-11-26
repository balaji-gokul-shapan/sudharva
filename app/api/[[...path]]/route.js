import { proxyDynamicApiRequest } from "@/lib/server/apiProxy";

const proxyRequest = proxyDynamicApiRequest;

export const GET = proxyRequest;
export const HEAD = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
