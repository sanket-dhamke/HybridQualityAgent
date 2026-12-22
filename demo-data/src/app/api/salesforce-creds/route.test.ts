import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { FAKE_HOST, FAKE_KEY, FAKE_SECRET, routeFetchToFake, startFakeSalesforce, type FakeSalesforce } from "@/lib/demo-data/fake-salesforce";

// Production mode without DATABASE_URL gives an in-memory database with the real migrations.
Object.assign(process.env, { NODE_ENV: "production", ADMIN_PASSWORD: "example-admin" });
delete process.env.DATABASE_URL;
delete process.env.CURSOR_APP_ID;

let sql: typeof import("@/lib/db").sql;
let login: typeof import("@/app/api/login/route").POST;
let salesforce: typeof import("@/app/api/salesforce-creds/route");
let getJira: typeof import("@/app/api/jira-creds/route").GET;
let chat: typeof import("@/app/api/chat/route").POST;

const form = { loginHost: FAKE_HOST, clientId: FAKE_KEY, clientSecret: FAKE_SECRET };
const written: string[] = [];
const consoleMethods = ["log", "info", "warn", "error", "debug"] as const;
const realConsole = { ...console };
let fake: FakeSalesforce;
let restoreFetch: () => void;
let cookie = "";

function request(path: string, method: string, body?: unknown, as = cookie): Request {
  return new Request(`http://localhost${path}`, {
    method,
    headers: { cookie: as, "sec-fetch-site": "same-origin", "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function read(response: Response) {
  const text = await response.text();
  for (const secret of [FAKE_KEY, FAKE_SECRET, "EXAMPLE0ACCESS0TOKEN"]) {
    assert.ok(!text.includes(secret), "a response contained a credential");
  }
  return { status: response.status, body: JSON.parse(text) };
}

const connect = async (body: unknown = form) =>
  read(await salesforce.POST(request("/api/salesforce-creds", "POST", body)));
const say = async (question: string) => {
  await sql("delete from chat_rate");
  return read(await chat(request("/api/chat", "POST", { question })));
};

async function signIn(): Promise<string> {
  const response = await login(
    request("/api/login", "POST", { username: "admin", password: "example-admin" }, ""),
  );
  assert.equal(response.status, 200);
  return response.headers.getSetCookie().map((item) => item.split(";")[0]).join("; ");
}

before(async () => {
  // Loaded here because the database module reads the environment when it is imported.
  ({ sql } = await import("@/lib/db"));
  ({ POST: login } = await import("@/app/api/login/route"));
  salesforce = await import("@/app/api/salesforce-creds/route");
  ({ GET: getJira } = await import("@/app/api/jira-creds/route"));
  ({ POST: chat } = await import("@/app/api/chat/route"));
  fake = await startFakeSalesforce();
  restoreFetch = routeFetchToFake(fake.origin);
  for (const name of consoleMethods) {
    console[name] = (...args: unknown[]) => void written.push(args.map(String).join(" "));
  }
});
beforeEach(async () => {
  fake.reset();
  await sql("delete from chat_rate");
  cookie = await signIn();
});
after(async () => {
  Object.assign(console, realConsole);
  restoreFetch();
  await fake.close();
});

test("the form needs the admin sign-in", async () => {
  for (const method of ["GET", "POST", "DELETE"] as const) {
    const response = await salesforce[method](
      request("/api/salesforce-creds", method, method === "POST" ? form : undefined, ""),
    );
    assert.equal(response.status, 401);
  }
  assert.equal(fake.requests.length, 0);
});

test("connect seals the key and secret for this visitor only", async () => {
  assert.deepEqual(await connect(), { status: 200, body: { configured: true, loginHost: FAKE_HOST } });
  const visitor = /lc_visitor=(\w+)/.exec(cookie)?.[1];
  const rows = await sql<Record<string, string>>(
    "select * from visitor_salesforce_oauth where visitor_id = $1",
    [visitor],
  );
  assert.match(rows[0].client_id, /^v1:/);
  assert.match(rows[0].client_secret, /^v1:/);
  assert.ok(!JSON.stringify(rows).includes(FAKE_KEY) && !JSON.stringify(rows).includes(FAKE_SECRET));

  const mine = await read(await salesforce.GET(request("/api/salesforce-creds", "GET")));
  assert.deepEqual(mine.body, { configured: true, loginHost: FAKE_HOST });
  const otherVisitor = await signIn();
  const theirs = await read(await salesforce.GET(request("/api/salesforce-creds", "GET", undefined, otherVisitor)));
  assert.deepEqual(theirs.body, { configured: false, loginHost: "" });

  await salesforce.DELETE(request("/api/salesforce-creds", "DELETE"));
  const cleared = await read(await salesforce.GET(request("/api/salesforce-creds", "GET")));
  assert.equal(cleared.body.configured, false);
});

test("a failed connect saves nothing, shows the mapped host and keeps dummy tickets", async () => {
  const failed = await connect({
    ...form,
    loginHost: "https://example.lightning.force.com/lightning/page/home",
    clientSecret: "wrong",
  });
  assert.equal(failed.status, 400);
  assert.equal(failed.body.loginHost, FAKE_HOST);
  assert.match(failed.body.error, /invalid_client/);

  const status = await read(await salesforce.GET(request("/api/salesforce-creds", "GET")));
  assert.equal(status.body.configured, false);
  const dummy = await say("Load Salesforce 3");
  assert.equal(dummy.body.metrics.verdict, "PASS");
  assert.equal(dummy.body.metrics.live_salesforce, false);
  assert.match(dummy.body.answer, /salesforce-fixture/);
  assert.equal(fake.cases.size, 0);
});

test("a failed retry keeps the connection that already works", async () => {
  await connect();
  assert.equal((await connect({ ...form, clientSecret: "wrong" })).status, 400);
  const status = await read(await salesforce.GET(request("/api/salesforce-creds", "GET")));
  assert.equal(status.body.configured, true);
});

test("Load creates Cases once and Reset deletes them, with tokens expiring mid-use", async () => {
  await connect();
  fake.tokensIssued = 0;
  fake.callsPerToken = 2;
  const first = await say("Load Salesforce 3");
  assert.equal(first.body.metrics.verdict, "PASS", first.body.answer);
  assert.equal(first.body.metrics.created, 3);
  assert.equal(first.body.metrics.live_salesforce, true);
  assert.equal(fake.cases.size, 3);
  assert.ok(fake.tokensIssued > 2, "the token was renewed during the load");
  assert.ok(fake.requests.some((item) => item.status === 401));
  for (const item of fake.cases.values()) {
    assert.equal(item.comments.length, 1);
    assert.match(item.comments[0], /MERIDIAN-PATH/);
    assert.ok(item.fields.Subject);
  }

  const again = await say("Load Salesforce 3");
  assert.equal(again.body.metrics.created, 0);
  assert.equal(again.body.metrics.skipped, 3);
  assert.equal(fake.cases.size, 3);

  await say("Reset the meridian env");
  assert.equal(fake.cases.size, 0);
});

test("a refused Case read does not create duplicate Cases", async () => {
  await connect();
  await say("Load Salesforce 3");
  fake.restReply = { status: 403, body: [{ errorCode: "REQUEST_LIMIT_EXCEEDED", message: "limit" }] };
  const refused = await say("Load Salesforce 3");
  assert.equal(refused.body.metrics.verdict, "FAIL");
  assert.match(refused.body.answer, /REQUEST_LIMIT_EXCEEDED/);
  fake.restReply = null;
  const again = await say("Load Salesforce 3");
  assert.equal(again.body.metrics.skipped, 3);
  assert.equal(fake.cases.size, 3);
});

test("credentials revoked after connect give the OAuth reason in chat", async () => {
  await connect();
  fake.tokenReply = {
    status: 400,
    body: { error: "invalid_grant", error_description: "no client credentials user enabled" },
  };
  const connectChip = await say("Connect");
  assert.match(connectChip.body.answer, /invalid_grant.*run-as user/);
  const load = await say("Load Salesforce 3");
  assert.match(load.body.answer, /invalid_grant.*run-as user/);
  assert.equal(fake.cases.size, 0);
});

test("the Connect chip reports live Salesforce, and Jira stays independent", async () => {
  await connect();
  const chip = await say("Connect");
  assert.equal(chip.body.metrics.live_salesforce, true);
  assert.equal(chip.body.metrics.live_jira, false);
  assert.match(chip.body.answer, /salesforce: live on example\.my\.salesforce\.com/);
  const jira = await read(await getJira(request("/api/jira-creds", "GET")));
  assert.equal(jira.body.configured, false);
  const load = await say("Load Jira 3");
  assert.equal(load.body.metrics.verdict, "PASS");
  assert.match(load.body.answer, /jira-fixture/);
});

test("nothing was logged with a credential in it", () => {
  const output = written.join("\n");
  for (const secret of [FAKE_KEY, FAKE_SECRET, "EXAMPLE0ACCESS0TOKEN"]) assert.ok(!output.includes(secret));
});

test("the migration discards old SOAP credentials and keeps Jira and Case rows", async () => {
  const db = new PGlite();
  for (const name of ["005_visitor_jira", "008_visitor_salesforce"]) {
    await db.exec(await readFile(`migrations/${name}.sql`, "utf8"));
  }
  await db.exec(`
    insert into visitor_salesforce (visitor_id, username, password, token) values ('v', 'u', 'v1:old', 'v1:old');
    insert into visitor_salesforce_cases (visitor_id, demo_index, case_id) values ('v', 1, '500');
    insert into visitor_jira (visitor_id, site, email, token, project_key) values ('v', 's', 'e', 't', 'MER');
  `);
  await db.exec(await readFile("migrations/009_visitor_salesforce_oauth.sql", "utf8"));
  const count = async (table: string) =>
    (await db.query<{ n: number }>(`select count(*)::int as n from ${table}`)).rows[0].n;
  assert.equal(await count("visitor_salesforce"), 0);
  assert.equal(await count("visitor_salesforce_oauth"), 0);
  assert.equal(await count("visitor_salesforce_cases"), 1);
  assert.equal(await count("visitor_jira"), 1);
  await db.close();
});
