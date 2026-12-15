export function allowSameOriginWrite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = request.headers.get("origin");
  return Boolean(origin && origin !== "null");
}
