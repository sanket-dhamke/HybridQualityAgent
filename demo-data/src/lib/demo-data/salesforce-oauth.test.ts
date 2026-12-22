import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { FAKE_HOST, FAKE_KEY, FAKE_SECRET, routeFetchToFake, startFakeSalesforce, type FakeSalesforce } from "./fake-salesforce";
import {
  normalizeSalesforceHost,
  parseSalesforceInput,
  requestSalesforceToken,
  safeDetail,
} from "./salesforce-oauth";
import { runWithSalesforceCreds, verifySalesforceLive } from "./salesforce-live";

const creds = { loginHost: FAKE_HOST, clientId: FAKE_KEY, clientSecret: FAKE_SECRET };
let fake: FakeSalesforce;
let restoreFetch: () => void;

before(async () => {
  fake = await startFakeSalesforce();
  restoreFetch = routeFetchToFake(fake.origin);
});
beforeEach(() => fake.reset());
after(async () => {
  restoreFetch();
  await fake.close();
});

const verify = (input = creds) => runWithSalesforceCreds(input, verifySalesforceLive);

test("only Salesforce My Domain hosts are accepted", () => {
  const accepted: Record<string, string> = {
    "example.my.salesforce.com": "example.my.salesforce.com",
    " HTTPS://Example.My.Salesforce.com/home?x=1#y ": "example.my.salesforce.com",
    "example-dev-ed.develop.my.salesforce.com": "example-dev-ed.develop.my.salesforce.com",
    "example--qa.sandbox.my.salesforce.com": "example--qa.sandbox.my.salesforce.com",
    "example.trailblaze.my.salesforce.com": "example.trailblaze.my.salesforce.com",
    "https://example.lightning.force.com/lightning/page/home": "example.my.salesforce.com",
    "example-dev-ed.develop.lightning.force.com": "example-dev-ed.develop.my.salesforce.com",
    "example--qa.sandbox.lightning.force.com": "example--qa.sandbox.my.salesforce.com",
    "https://example.my.salesforce-setup.com/lightning/setup": "example.my.salesforce.com",
  };
  for (const [raw, host] of Object.entries(accepted)) assert.equal(normalizeSalesforceHost(raw), host, raw);

  for (const raw of [
    "",
    "login.salesforce.com",
    "test.salesforce.com",
    "salesforce.com",
    "my.salesforce.com",
    "evil.example.com",
    "example.my.salesforce.com.evil.example",
    "evil.example/example.my.salesforce.com",
    "evil.example#.my.salesforce.com",
    "evil.example\\.my.salesforce.com",
    "user@example.my.salesforce.com",
    "example.my.salesforce.com@evil.example",
    "example.my.salesforce.com:8443",
    "a.b.my.salesforce.com",
    "foo.bar.lightning.force.com",
    "127.0.0.1",
  ]) {
    assert.equal(normalizeSalesforceHost(raw), "", raw);
  }
});

test("the form names what is missing and cleans pasted keys", () => {
  assert.deepEqual(parseSalesforceInput(null), {
    error: "Missing: My Domain host, Consumer Key, Consumer Secret.",
  });
  assert.deepEqual(
    parseSalesforceInput({ username: "u", password: "p", token: "t", loginHost: FAKE_HOST }),
    { error: "Missing: Consumer Key, Consumer Secret." },
  );
  assert.deepEqual(
    parseSalesforceInput({ loginHost: FAKE_HOST, clientId: ` ${FAKE_KEY}\n`, clientSecret: `${FAKE_SECRET}\u200b` }),
    creds,
  );
  const generic = parseSalesforceInput({ ...creds, loginHost: "https://login.salesforce.com" });
  assert.match("error" in generic ? generic.error : "", /does not work on login\.salesforce\.com/);
  const other = parseSalesforceInput({ ...creds, loginHost: "evil.example.com" });
  assert.match("error" in other ? other.error : "", /not a Salesforce My Domain host/);
});

test("connect passes only after a token and a Case check", async () => {
  assert.deepEqual(await verify(), { ok: true, loginHost: FAKE_HOST });
  assert.deepEqual(
    fake.requests.map((item) => [item.host, item.method, item.path]),
    [
      [FAKE_HOST, "POST", "/services/oauth2/token"],
      [FAKE_HOST, "GET", "/services/data/v59.0/sobjects/Case"],
    ],
  );
});

test("a wrong key and a wrong secret get different next steps", async () => {
  const key = await verify({ ...creds, clientId: "wrong" });
  assert.match(key.error || "", /invalid_client_id.*Consumer Key/);
  const secret = await verify({ ...creds, clientSecret: "wrong" });
  assert.match(secret.error || "", /error invalid_client .*Consumer Secret/);
});

const tokenErrors: [string, string, string, RegExp][] = [
  ["no run-as user", "invalid_grant", "no client credentials user enabled", /no run-as user.*Run As \(Username\)/],
  ["flow not enabled", "unsupported_grant_type", "grant type not supported", /flow is not enabled/],
  ["IP restricted", "invalid_grant", "ip restricted", /blocked this server's IP address.*IP Relaxation/],
  ["login hours", "invalid_grant", "IP restricted or invalid login hours", /Login Hours/],
  ["wrong domain", "invalid_grant", "request not supported on this domain", /Use the My Domain host/],
  ["API not enabled", "invalid_grant", "API is not enabled for this user", /API Enabled permission/],
  ["unknown grant problem", "invalid_grant", "authentication failure", /refused the run-as user or the flow/],
  ["inactive user", "inactive_user", "user is inactive", /run-as user is inactive/],
  ["inactive org", "inactive_org", "org is locked", /locked, closed or suspended/],
  ["not approved", "invalid_app_access", "not approved", /not approved for this app/],
  ["missing scope", "invalid_scope", "bad scope", /Manage user data via APIs/],
  ["throttled", "rate_limit_exceeded", "login rate exceeded", /Wait a few minutes/],
  ["unlisted code", "something_new", "", /Login History/],
];
for (const [name, error, error_description, expected] of tokenErrors) {
  test(`token error: ${name}`, async () => {
    fake.tokenReply = { status: 400, body: { error, error_description } };
    const result = await verify();
    assert.equal(result.ok, false);
    assert.ok(result.error?.startsWith(`Salesforce error ${error}`), result.error);
    assert.match(result.error || "", expected);
    assert.doesNotMatch(result.error || "", /password/i);
  });
}

const restErrors: [string, number, string, RegExp][] = [
  ["API off for the org", 403, "API_DISABLED_FOR_ORG", /not enabled for this org/],
  ["API off for the user", 403, "API_CURRENTLY_DISABLED", /API Enabled permission/],
  ["no Case access", 404, "NOT_FOUND", /access to Cases/],
  ["request limit", 403, "REQUEST_LIMIT_EXCEEDED", /API requests/],
];
for (const [name, status, errorCode, expected] of restErrors) {
  test(`REST error: ${name}`, async () => {
    fake.restReply = { status, body: [{ errorCode, message: "refused" }] };
    const result = await verify();
    assert.equal(result.ok, false);
    assert.ok(result.error?.includes(`Salesforce error ${errorCode}`), result.error);
    assert.match(result.error || "", expected);
  });
}

test("a run-as user who cannot create Cases does not connect", async () => {
  fake.createable = false;
  assert.match((await verify()).error || "", /cannot create Cases/);
});

test("a token refused twice stops with a next step instead of looping", async () => {
  fake.callsPerToken = 0;
  const result = await verify();
  assert.match(result.error || "", /INVALID_SESSION_ID.*scope/);
  assert.equal(fake.tokensIssued, 2);
});

test("redirects are refused for the token request and for REST calls", async () => {
  const redirect = { status: 307, headers: { location: "https://other.my.salesforce.com/services/oauth2/token" } };
  fake.tokenReply = redirect;
  assert.match((await verify()).error || "", /redirect to another address/);
  assert.equal(fake.requests.length, 1);

  fake.reset();
  fake.restReply = redirect;
  assert.match((await verify()).error || "", /redirect to another address/);
  assert.equal(fake.requests.length, 2);
});

test("a token for a host outside My Domain is not used", async () => {
  for (const instanceUrl of [
    "https://evil.example.com",
    "http://example.my.salesforce.com",
    "https://example.my.salesforce.com:8443",
    "https://example.my.salesforce.com.evil.example",
    "nonsense",
  ]) {
    fake.reset();
    fake.instanceUrl = instanceUrl;
    await assert.rejects(requestSalesforceToken(creds), /usable Salesforce access token/, instanceUrl);
    assert.equal(fake.requests.length, 1);
  }
});

test("a web page instead of an OAuth answer is reported as such", async () => {
  fake.tokenReply = { status: 200, html: "<html>Sign in</html>" };
  assert.match((await verify()).error || "", /usable Salesforce access token/);
  fake.tokenReply = { status: 503, html: "<html>Down</html>" };
  assert.match((await verify()).error || "", /HTTP 503 and no OAuth error code/);
});

test("credentials echoed by Salesforce never reach an error message", async () => {
  const description = `bad ${FAKE_KEY} ${FAKE_SECRET} ${encodeURIComponent(FAKE_SECRET + "+/=")}`;
  fake.tokenReply = { status: 400, body: { error: "invalid_client", error_description: description } };
  const result = await verify();
  assert.ok(result.error?.includes("invalid_client"));
  assert.ok(!result.error?.includes(FAKE_KEY) && !result.error?.includes(FAKE_SECRET));
  assert.equal(safeDetail("short abc", { ...creds, clientSecret: "abc" }), "short [hidden]");

  fake.tokenReply = { status: 400, body: { error: FAKE_SECRET } };
  assert.ok(!(await verify()).error?.includes(FAKE_SECRET));
});
