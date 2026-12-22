/** Test-only Salesforce stand-in on localhost. Nothing in the app imports it. */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

export const FAKE_HOST = "example.my.salesforce.com";
export const FAKE_KEY = "3MVG9.EXAMPLE_consumer_key_for_tests_only_0000";
export const FAKE_SECRET = "EXAMPLE0SECRET0FOR0TESTS0ONLY0000000000000000000000000000000000";

type Reply = { status: number; body?: unknown; html?: string; headers?: Record<string, string> };
type FakeCase = { id: string; number: string; fields: Record<string, string>; comments: string[]; files: number };

export type FakeSalesforce = {
  origin: string;
  cases: Map<string, FakeCase>;
  requests: { host: string; method: string; path: string; status: number }[];
  tokensIssued: number;
  /** Fixed answer for the token endpoint. */
  tokenReply: Reply | null;
  /** Fixed answer for every REST call. */
  restReply: Reply | null;
  /** Each access token stops working after this many REST calls. */
  callsPerToken: number;
  instanceUrl: string;
  createable: boolean;
  reset(): void;
  close(): Promise<void>;
};

async function readBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
}

export async function startFakeSalesforce(port = 0): Promise<FakeSalesforce> {
  const calls = new Map<string, number>();
  let nextId = 0;

  const fake = {
    cases: new Map(),
    requests: [],
    reset() {
      calls.clear();
      nextId = 0;
      Object.assign(fake, {
        tokensIssued: 0,
        tokenReply: null,
        restReply: null,
        callsPerToken: Infinity,
        instanceUrl: `https://${FAKE_HOST}`,
        createable: true,
      });
      fake.cases.clear();
      fake.requests.length = 0;
    },
  } as unknown as FakeSalesforce;
  fake.reset();

  function token(request: IncomingMessage, body: string): Reply {
    if (fake.tokenReply) return fake.tokenReply;
    const form = new URLSearchParams(body);
    if (request.method !== "POST" || form.get("grant_type") !== "client_credentials") {
      return { status: 400, body: { error: "unsupported_grant_type", error_description: "grant type not supported" } };
    }
    if (form.get("client_id") !== FAKE_KEY) {
      return { status: 400, body: { error: "invalid_client_id", error_description: "client identifier invalid" } };
    }
    if (form.get("client_secret") !== FAKE_SECRET) {
      return { status: 400, body: { error: "invalid_client", error_description: "invalid client credentials" } };
    }
    fake.tokensIssued += 1;
    const accessToken = `00DEXAMPLE!access.${fake.tokensIssued}.EXAMPLE0ACCESS0TOKEN0EXAMPLE`;
    calls.set(accessToken, 0);
    return {
      status: 200,
      body: { access_token: accessToken, instance_url: fake.instanceUrl, token_type: "Bearer", scope: "api" },
    };
  }

  function rest(request: IncomingMessage, url: URL, body: string): Reply {
    const accessToken = (request.headers.authorization || "").replace(/^Bearer /, "");
    const used = calls.get(accessToken);
    if (used === undefined || used >= fake.callsPerToken) {
      return { status: 401, body: [{ errorCode: "INVALID_SESSION_ID", message: "Session expired or invalid" }] };
    }
    calls.set(accessToken, used + 1);
    if (fake.restReply) return fake.restReply;

    const path = url.pathname.replace("/services/data/v59.0", "");
    const payload = body ? (JSON.parse(body) as Record<string, string>) : {};
    if (path === "/sobjects/Case" && request.method === "GET") {
      return { status: 200, body: { objectDescribe: { name: "Case", createable: fake.createable }, recentItems: [] } };
    }
    if (path === "/sobjects/Case" && request.method === "POST") {
      nextId += 1;
      const id = `500EXAMPLE${String(nextId).padStart(8, "0")}`;
      const number = String(1000 + nextId).padStart(8, "0");
      fake.cases.set(id, { id, number, fields: payload, comments: [], files: 0 });
      return { status: 201, body: { id, success: true, errors: [] } };
    }
    if (path === "/sobjects/CaseComment") {
      fake.cases.get(payload.ParentId)?.comments.push(payload.CommentBody);
      return { status: 201, body: { id: "00aEXAMPLE", success: true } };
    }
    if (path === "/sobjects/ContentVersion") {
      const item = fake.cases.get(payload.FirstPublishLocationId);
      if (item) item.files += 1;
      return { status: 201, body: { id: "068EXAMPLE", success: true } };
    }
    if (path === "/query") {
      const id = /ParentId = '(\w+)'/.exec(url.searchParams.get("q") || "")?.[1] || "";
      return { status: 200, body: { records: (fake.cases.get(id)?.comments || []).map((CommentBody) => ({ CommentBody })) } };
    }
    const item = fake.cases.get(/^\/sobjects\/Case\/(\w+)$/.exec(path)?.[1] || "");
    if (!item) return { status: 404, body: [{ errorCode: "NOT_FOUND", message: "The requested resource does not exist" }] };
    if (request.method === "DELETE") {
      fake.cases.delete(item.id);
      return { status: 204 };
    }
    if (request.method === "PATCH") {
      Object.assign(item.fields, payload);
      return { status: 204 };
    }
    return { status: 200, body: { Id: item.id, CaseNumber: item.number, ...item.fields } };
  }

  async function handle(request: IncomingMessage, response: ServerResponse) {
    const url = new URL(request.url || "/", "http://localhost");
    const body = await readBody(request);
    const reply = url.pathname === "/services/oauth2/token" ? token(request, body) : rest(request, url, body);
    fake.requests.push({
      host: String(request.headers["x-fake-host"] || ""),
      method: request.method || "",
      path: url.pathname,
      status: reply.status,
    });
    response.writeHead(reply.status, {
      "content-type": reply.html === undefined ? "application/json" : "text/html",
      ...reply.headers,
    });
    response.end(reply.html ?? (reply.body === undefined ? undefined : JSON.stringify(reply.body)));
  }

  const server = createServer((request, response) => void handle(request, response));
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  fake.origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  fake.close = () => new Promise((resolve) => server.close(() => resolve()));
  return fake;
}

/** Sends *.my.salesforce.com traffic to the fake server and refuses every other host. */
export function routeFetchToFake(origin: string): () => void {
  const realFetch = globalThis.fetch;
  globalThis.fetch = (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (url.protocol !== "https:" || !url.hostname.endsWith(".my.salesforce.com")) {
      throw new Error(`Test blocked a request to ${url.hostname}`);
    }
    const headers = new Headers(init?.headers);
    headers.set("x-fake-host", url.hostname);
    return realFetch(origin + url.pathname + url.search, { ...init, headers });
  };
  return () => {
    globalThis.fetch = realFetch;
  };
}
