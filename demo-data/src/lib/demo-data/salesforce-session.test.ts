import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizeSalesforceLoginHost,
  parseSalesforceInput,
  parseSoapLogin,
  SF_LOGIN_PRODUCTION,
  SF_LOGIN_SANDBOX,
} from "./salesforce-soap.ts";

test("login host only allows production or sandbox", () => {
  assert.equal(normalizeSalesforceLoginHost(""), SF_LOGIN_PRODUCTION);
  assert.equal(normalizeSalesforceLoginHost("production"), SF_LOGIN_PRODUCTION);
  assert.equal(normalizeSalesforceLoginHost("https://login.salesforce.com/"), SF_LOGIN_PRODUCTION);
  assert.equal(normalizeSalesforceLoginHost("sandbox"), SF_LOGIN_SANDBOX);
  assert.equal(normalizeSalesforceLoginHost("test.salesforce.com"), SF_LOGIN_SANDBOX);
  assert.equal(normalizeSalesforceLoginHost("evil.example.com"), "");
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
});

test("soap login parser reads session and instance and hides faults", () => {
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

  const fault = parseSoapLogin(
    "<Envelope><Body><Fault><faultstring>Invalid password</faultstring></Fault></Body></Envelope>",
  );
  assert.ok("error" in fault);
  if (!("error" in fault)) return;
  assert.match(fault.error, /did not accept/);
  assert.doesNotMatch(fault.error, /Invalid password/);
});
