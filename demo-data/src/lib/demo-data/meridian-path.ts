export const PATH_MARK = "MERIDIAN-PATH";

export type PathDna = {
  test: RegExp;
  rootCause: string;
  why: string;
  engineer: string;
  role: string;
  group: string;
  steps: string[];
};

export const PATHS: PathDna[] = [
  {
    test: /etcd|control plane|wal|fsync/i,
    rootCause: "etcd disk watermark slowing wal fsync; NullPointerException in WalFsyncMonitor when the usage window is null",
    why: "The stack and wal fsync watermark match closed Helios work CS-4390. Runtime owns the member-disk path; intake would bounce this.",
    engineer: "Chris Adelowo",
    role: "Runtime specialist",
    group: "Control-plane support",
    steps: [
      "Attach the wal fsync chart and the disk watermark for member b.",
      "Confirm the volume is the cause and the client is not a retry storm.",
      "Hand the case to the runtime specialist with that packet attached.",
      "Expand the volume or move the member, then recheck API latency with the customer.",
    ],
  },
  {
    test: /handshake|tls|certificate|502/i,
    rootCause: "stale ingress leaf after certificate rotation",
    why: "Handshake timeout plus serial mismatch is the EDGE-TLS-014 signature. Edge gateway owns the served leaf; a generic 502 queue would miss the stale pod.",
    engineer: "Luis Ortega",
    role: "Support engineer",
    group: "Edge & gateway support",
    steps: [
      "Compare the served serial on every edge pod with the rotation record.",
      "Restart only the pods still presenting the previous leaf.",
      "Recheck handshake failures on the VIP before paging further.",
    ],
  },
  {
    test: /okta|scim|login|sso|cookie|session/i,
    rootCause: "Okta SCIM push left stale sessions in replay",
    why: "401 plus a dropped session cookie after a group push matches IDP-SESSION-22. Identity should revoke old sessions at L1 instead of reopening SCIM.",
    engineer: "Maya Chen",
    role: "Identity specialist",
    group: "Clinical workspace support",
    steps: [
      "Revoke sessions issued before the group push.",
      "Force one clean login and confirm the new roles.",
      "Keep the case at L1 unless SCIM itself is failing.",
    ],
  },
  {
    test: /private link|dns|servfail|ttl|404/i,
    rootCause: "Private Link DNS flap",
    why: "404 on the invoice PDF after SERVFAIL is EDGE-DNS-03, not a missing object. Edge DNS should compare resolver TTL with the zone.",
    engineer: "Elena Voss",
    role: "Edge certificates",
    group: "Edge & gateway support",
    steps: [
      "Capture SERVFAIL bursts and compare resolver TTL with the zone.",
      "Set the documented fix and recheck in-flight jobs.",
      "Keep L1 unless the zone itself is wrong.",
    ],
  },
  {
    test: /invoice|retry|meter|usage|nullpointer|500/i,
    rootCause: "metering retries counted as real usage; InvoiceMeterService NPE when meter is null",
    why: "The 500 stack at InvoiceMeterService.java:214 matches BILL-RETRY / CS-4412. Commerce should recompute usage before anyone issues a credit.",
    engineer: "Amira Hassan",
    role: "Commerce specialist",
    group: "Billing & usage support",
    steps: [
      "Separate metering retries from real usage.",
      "Recompute the preview and send the chart with the decision.",
      "Do not issue a credit until the spike is explained.",
    ],
  },
  {
    test: /evict|disruption|pool|schedul/i,
    rootCause: "node pressure eviction against a blocking budget",
    why: "Pending pods plus a disruption budget is K8S-EVICT-11. Runtime should cordon before anyone drains the pool.",
    engineer: "Priya Nair",
    role: "Senior support engineer",
    group: "Retail platform support",
    steps: [
      "Cordon the noisy node and wait for replacement pods.",
      "Confirm the disruption budget before anyone drains further.",
      "Hand to runtime if pods stay Pending.",
    ],
  },
  {
    test: /audit|siem|export/i,
    rootCause: "audit collector lag on a skewed partition",
    why: "A SIEM gap longer than a shift is AUDIT-PIPE-04. Data pipeline should rebalance the partition before compliance pages.",
    engineer: "Samir Iqbal",
    role: "Intake triage",
    group: "Retail platform support",
    steps: [
      "Check collector lag and rebalance the stuck partition.",
      "Confirm the September partition key is present.",
      "Escalate only if the gap crosses a shift.",
    ],
  },
  {
    test: /workspace|key rotation/i,
    rootCause: "workspace key rotation without a clean revoke",
    why: "Admin 401 during key rotation is IDP-KEYS-19, a documented self-serve path. Workspace admin should mint and revoke without an escalation.",
    engineer: "Owen Park",
    role: "SSO sessions",
    group: "Clinical workspace support",
    steps: [
      "Mint the next key, revoke the old one, confirm from security settings.",
      "Tell the requester to retry with the new key.",
      "Leave the case at L2.",
    ],
  },
];

const FALLBACK = PATHS[1];

export function pathAlreadyPosted(text: string): boolean {
  return text.includes(PATH_MARK);
}

export function pathFor(summary: string, index: number): PathDna {
  return PATHS.find((row) => row.test.test(summary)) ?? PATHS[(index - 1) % PATHS.length] ?? FALLBACK;
}

export function formatMeridianPath(item: {
  summary: string;
  index: number;
  key?: string;
  system?: string;
}): string {
  const dna = pathFor(item.summary, item.index);
  const steps = dna.steps.map((step, offset) => `${offset + 1}. ${step}`).join("\n");
  const system = item.system || "Jira";
  return [
    `${PATH_MARK} — recommended resolve path from Meridian`,
    "",
    `Stay in ${system}. Managers use the Meridian desk. This is the only Meridian comment on the ticket.`,
    "",
    `Ticket: ${item.key || `demo-${item.index}`}`,
    `RCA: ${dna.rootCause}`,
    `Why this path: ${dna.why}`,
    `Recommended support engineer: ${dna.engineer} (${dna.role}) · ${dna.group}`,
    "",
    "Steps",
    steps,
    "",
    "Do not close from this comment. Record the outcome on the desk when the ticket is done.",
  ].join("\n");
}
