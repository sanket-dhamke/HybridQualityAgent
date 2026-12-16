import { requestIsSignedIn } from "@/lib/desk-session";
import { jsonForVisitor, visitorFromRequest } from "@/lib/visitor";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const visitor = visitorFromRequest(request);
  const signedIn = await requestIsSignedIn(request);
  return jsonForVisitor(visitor, { signedIn });
}
