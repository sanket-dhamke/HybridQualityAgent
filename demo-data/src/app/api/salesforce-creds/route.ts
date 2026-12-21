import { allowSameOriginWrite } from "@/lib/csrf";
import { requestIsSignedIn } from "@/lib/desk-session";
import { runWithSalesforceCreds, verifySalesforceLive } from "@/lib/demo-data/salesforce-live";
import {
  clearVisitorSalesforce,
  loadVisitorSalesforceRow,
  parseSalesforceInput,
  publicSalesforceStatus,
  saveVisitorSalesforce,
} from "@/lib/demo-data/salesforce-session";
import { explainSalesforceLoginHost, parseSalesforceHostError } from "@/lib/demo-data/salesforce-soap";
import { jsonForVisitor, runWithVisitor, visitorFromRequest } from "@/lib/visitor";

export const dynamic = "force-dynamic";

function deny(visitor: ReturnType<typeof visitorFromRequest>) {
  return jsonForVisitor(visitor, { error: "Sign in to connect Salesforce." }, { status: 401 });
}

export async function GET(request: Request) {
  const visitor = visitorFromRequest(request);
  if (!(await requestIsSignedIn(request))) return deny(visitor);
  const creds = await runWithVisitor(visitor.id, () => loadVisitorSalesforceRow());
  return jsonForVisitor(visitor, publicSalesforceStatus(creds));
}

export async function DELETE(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  const visitor = visitorFromRequest(request);
  if (!(await requestIsSignedIn(request))) return deny(visitor);
  await runWithVisitor(visitor.id, () => clearVisitorSalesforce());
  return jsonForVisitor(visitor, publicSalesforceStatus(null));
}

export async function POST(request: Request) {
  if (!allowSameOriginWrite(request)) {
    return Response.json({ error: "Cross-site writes are blocked." }, { status: 403 });
  }
  const visitor = visitorFromRequest(request);
  if (!(await requestIsSignedIn(request))) return deny(visitor);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonForVisitor(visitor, { error: "Send JSON credentials." }, { status: 400 });
  }
  const posted = (body || {}) as Record<string, string>;
  const parsed = parseSalesforceInput(posted);
  if (!parsed) {
    return jsonForVisitor(
      visitor,
      {
        error:
          parseSalesforceHostError(String(posted.loginHost || "")) ||
          "Need a Salesforce username, password, and login host (login.salesforce.com, test.salesforce.com, or a pasted My Domain host).",
      },
      { status: 400 },
    );
  }
  const checked = await runWithVisitor(visitor.id, () =>
    runWithSalesforceCreds(parsed, async () => {
      const verify = await verifySalesforceLive();
      if (!verify.ok) {
        return {
          error:
            `${verify.error || "Salesforce did not accept those credentials. Password not shown."}${explainSalesforceLoginHost(String(posted.loginHost || ""), parsed.loginHost)}`,
          loginHost: parsed.loginHost,
        };
      }
      await saveVisitorSalesforce(parsed);
      return {
        ...publicSalesforceStatus(parsed),
        account: verify.account,
      };
    }),
  );
  if ("error" in checked) {
    return jsonForVisitor(visitor, checked, { status: 400 });
  }
  return jsonForVisitor(visitor, checked);
}
