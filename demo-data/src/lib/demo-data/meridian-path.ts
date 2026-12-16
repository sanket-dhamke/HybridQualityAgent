export const PATH_MARK = "MERIDIAN-PATH";

const PATHS: Array<{
  test: RegExp;
  rootCause: string;
  steps: string[];
}> = [
  {
    test: /etcd|control plane|wal|fsync/i,
    rootCause: "etcd disk watermark slowing wal fsync",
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
    steps: [
      "Compare the served serial on every edge pod with the rotation record.",
      "Restart only the pods still presenting the previous leaf.",
      "Recheck handshake failures on the VIP before paging further.",
    ],
  },
  {
    test: /okta|scim|login|sso|cookie|session/i,
    rootCause: "Okta SCIM push left stale sessions in replay",
    steps: [
      "Revoke sessions issued before the group push.",
      "Force one clean login and confirm the new roles.",
      "Keep the case at L1 unless SCIM itself is failing.",
    ],
  },
  {
    test: /invoice|retry|meter|usage/i,
    rootCause: "metering retries counted as real usage",
    steps: [
      "Separate metering retries from real usage.",
      "Recompute the preview and send the chart with the decision.",
      "Do not issue a credit until the spike is explained.",
    ],
  },
  {
    test: /evict|disruption|pool|schedul/i,
    rootCause: "node pressure eviction against a blocking budget",
    steps: [
      "Cordon the noisy node and wait for replacement pods.",
      "Confirm the disruption budget before anyone drains further.",
      "Hand to runtime if pods stay Pending.",
    ],
  },
  {
    test: /audit|siem|export/i,
    rootCause: "audit collector lag on a skewed partition",
    steps: [
      "Check collector lag and rebalance the stuck partition.",
      "Confirm the September partition key is present.",
      "Escalate only if the gap crosses a shift.",
    ],
  },
  {
    test: /private link|dns|servfail|ttl/i,
    rootCause: "Private Link DNS flap",
    steps: [
      "Capture SERVFAIL bursts and compare resolver TTL with the zone.",
      "Set the documented fix and recheck in-flight jobs.",
      "Keep L1 unless the zone itself is wrong.",
    ],
  },
  {
    test: /workspace|key rotation|search index/i,
    rootCause: "workspace key rotation without a clean revoke",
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

export function formatMeridianPath(item: { summary: string; index: number; key?: string }): string {
  const dna = PATHS.find((row) => row.test.test(item.summary)) ?? PATHS[(item.index - 1) % PATHS.length] ?? FALLBACK;
  const steps = dna.steps.map((step, offset) => `${offset + 1}. ${step}`).join("\n");
  return [
    `${PATH_MARK} — what to do to resolve this case`,
    "",
    "Stay in Jira. Managers use the Meridian desk. This comment is the path for the engineer on the ticket.",
    "",
    `Ticket: ${item.key || `demo-${item.index}`}`,
    `Likely cause: ${dna.rootCause}`,
    "",
    "Steps",
    steps,
    "",
    "Do not close from this comment. Record the outcome on the desk when the ticket is done.",
  ].join("\n");
}
