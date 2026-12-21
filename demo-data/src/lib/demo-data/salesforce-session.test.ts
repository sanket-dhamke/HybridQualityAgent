import assert from "node:assert/strict";
import { test } from "node:test";
import {
  explainSalesforceLoginHost,
  normalizeSalesforceLoginHost,
  parseSalesforceHostError,
  parseSalesforceInput,
  parseSoapLogin,
  salesforceLoginHostLooksLikeLightning,
  SF_LOGIN_PRODUCTION,
  SF_LOGIN_SANDBOX,
  soapLoginPasswords,
} from "./salesforce-soap.ts";

test("login host allows production, sandbox, or a pasted My Domain", () => {
  assert.equal(normalizeSalesforceLoginHost(""), SF_LOGIN_PRODUCTION);
  assert.equal(normalizeSalesforceLoginHost("production"), SF_LOGIN_PRODUCTION);
  assert.equal(normalizeSalesforceLoginHost("https://login.salesforce.com/"), SF_LOGIN_PRODUCTION);
  assert.equal(normalizeSalesforceLoginHost("sandbox"), SF_LOGIN_SANDBOX);
  assert.equal(normalizeSalesforceLoginHost("test.salesforce.com"), SF_LOGIN_SANDBOX);
  assert.equal(
    normalizeSalesforceLoginHost("https://example.my.salesforce.com/lightning/r/Case/view"),
    "example.my.salesforce.com",
  );
  assert.equal(
    normalizeSalesforceLoginHost("example.lightning.force.com"),
    "example.my.salesforce.com",
  );
  assert.equal(
    normalizeSalesforceLoginHost("example--qa.sandbox.my.salesforce.com"),
    "example--qa.sandbox.my.salesforce.com",
  );
  assert.equal(
    normalizeSalesforceLoginHost("example--qa.sandbox.lightning.force.com"),
    "example--qa.sandbox.my.salesforce.com",
  );
  assert.equal(normalizeSalesforceLoginHost("evil.example.com"), "");
  assert.equal(normalizeSalesforceLoginHost("login.salesforce.com.evil.example"), "");
  assert.equal(
    normalizeSalesforceLoginHost("https://example.lightning.force.com/lightning/page/home"),
    "example.my.salesforce.com",
  );
  assert.equal(normalizeSalesforceLoginHost("foo.bar.lightning.force.com"), "");
  assert.equal(salesforceLoginHostLooksLikeLightning("example.lightning.force.com"), true);
  assert.equal(salesforceLoginHostLooksLikeLightning("example.my.salesforce.com"), false);
  assert.match(
    String(parseSalesforceHostError("foo.bar.lightning.force.com")),
    /Lightning UI host/,
  );
  assert.equal(parseSalesforceHostError("example.lightning.force.com"), null);
  assert.match(
    explainSalesforceLoginHost("example.lightning.force.com", "example.my.salesforce.com"),
    /example\.my\.salesforce\.com/,
  );
  assert.equal(explainSalesforceLoginHost("example.my.salesforce.com", "example.my.salesforce.com"), "");
});

test("salesforce form requires username and password and never invents them", () => {
  assert.equal(parseSalesforceInput({}), null);
  assert.equal(parseSalesforceInput({ username: "user@example.com" }), null);
  assert.equal(parseSalesforceInput({ username: "user@example.com", password: "" }), null);
  const parsed = parseSalesforceInput({
    username: "user@example.com",
    password: "example-pass",
    token: "example-token",
    loginHost: "login.salesforce.com",
  });
  assert.ok(parsed);
  assert.equal(parsed?.username, "user@example.com");
  assert.equal(parsed?.loginHost, SF_LOGIN_PRODUCTION);
  assert.equal(
    parseSalesforceInput({
      username: "user@example.com",
      password: "example-pass",
      loginHost: "not-a-salesforce-host",
    }),
    null,
  );
});

test("soap login parser reads session and instance and maps faults without echoing secrets", () => {
  const xml = [
    '<?xml version="1.0"?>',
    '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">',
    "<soapenv:Body><loginResponse><result>",
    "<sessionId>SESSION</sessionId>",
    "<serverUrl>https://example.my.salesforce.com/services/Soap/u/59.0/00Dxx</serverUrl>",
    "<userFullName>Demo User</userFullName>",
    "</result></loginResponse></soapenv:Body></soapenv:Envelope>",
  ].join("");
  const parsed = parseSoapLogin(xml);
  assert.ok(!("error" in parsed));
  if ("error" in parsed) return;
  assert.equal(parsed.sessionId, "SESSION");
  assert.equal(parsed.instanceUrl, "https://example.my.salesforce.com");
  assert.equal(parsed.account, "Demo User");

  const unknown = parseSoapLogin(
    "<Envelope><Body><Fault><faultstring>Invalid password</faultstring></Fault></Body></Envelope>",
  );
  assert.ok("error" in unknown);
  if (!("error" in unknown)) return;
  assert.match(unknown.error, /did not accept/);
  assert.doesNotMatch(unknown.error, /Invalid password/);

  const invalid = parseSoapLogin(
    "<Envelope><Body><Fault><exceptionCode>INVALID_LOGIN</exceptionCode><exceptionMessage>secret-password</exceptionMessage></Fault></Body></Envelope>",
  );
  assert.ok("error" in invalid);
  if (!("error" in invalid)) return;
  assert.match(invalid.error, /INVALID_LOGIN/);
  assert.match(invalid.error, /Invalid Password/);
  assert.doesNotMatch(invalid.error, /secret-password/);

  const token = parseSoapLogin(
    "<Envelope><Body><Fault><exceptionCode>LOGIN_MUST_USE_SECURITY_TOKEN</exceptionCode></Fault></Body></Envelope>",
  );
  assert.ok("error" in token);
  if (!("error" in token)) return;
  assert.match(token.error, /security token/);

  const html = parseSoapLogin("<!doctype html><html><body>Lightning</body></html>");
  assert.ok("error" in html);
  if (!("error" in html)) return;
  assert.match(html.error, /not answer Salesforce SOAP login/);
  assert.match(html.error, /lightning\.force\.com/);

  const lockedWording = parseSoapLogin(
    "<Envelope><Body><Fault><exceptionCode>INVALID_LOGIN</exceptionCode><faultstring>INVALID_LOGIN: Invalid username, password, security token; or user locked out.</faultstring></Fault></Body></Envelope>",
  );
  assert.ok("error" in lockedWording);
  if (!("error" in lockedWording)) return;
  assert.match(lockedWording.error, /INVALID_LOGIN/);
  assert.doesNotMatch(lockedWording.error, /expired or locked/);
  assert.doesNotMatch(lockedWording.error, /user locked out/);
});

test("soap login sends password plus token and does not retry password-only", () => {
  assert.deepEqual(soapLoginPasswords("secret", "tok"), ["secrettok"]);
  assert.deepEqual(soapLoginPasswords("secret", ""), ["secret"]);
  assert.deepEqual(soapLoginPasswords("secrettok", "tok"), ["secrettoktok", "secrettok"]);
});
