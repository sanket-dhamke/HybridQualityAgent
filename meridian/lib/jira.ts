import { customerById, openCases } from "@/lib/data"
import { adfToPlain, classifyNote, isTextAttachment, plainToAdf } from "@/lib/jira-text"

const CASE_ID = /^[A-Z]{2,4}-\d{3,6}$/
const PROJECT_KEY = /^[A-Z][A-Z0-9]{1,9}$/
const SITE = /^https:\/\/[a-z0-9-]+\.atlassian\.net$/

export type JiraConfig = {
  baseUrl: string
  email: string
  token: string
  projectKey: string
}

export type JiraLink = {
  caseId: string
  key: string
  url: string
  status: string
  summary: string
  assignee: string | null
  reporter: string | null
  done: boolean
}

export type JiraComment = {
  id: string
  author: string
  created: string
  body: string
}

export type JiraFile = {
  id: string
  name: string
  mime: string
  size: number
  preview: string | null
}

export type JiraCaseLive = {
  connected: true
  linked: boolean
  key: string | null
  url: string | null
  status: string | null
  assignee: string | null
  reporter: string | null
  summary: string | null
  comments: JiraComment[]
  files: JiraFile[]
  knowledge: string[]
  telemetry: string[]
}

type JiraIssue = {
  key: string
  fields?: {
    summary?: string
    status?: { name?: string; statusCategory?: { key?: string; name?: string } }
    assignee?: { displayName?: string } | null
    reporter?: { displayName?: string } | null
    labels?: string[]
    description?: unknown
    comment?: { comments?: JiraCommentRaw[] }
    attachment?: JiraAttachmentRaw[]
  }
}

type JiraCommentRaw = {
  id?: string
  created?: string
  body?: unknown
  author?: { displayName?: string }
}

type JiraAttachmentRaw = {
  id?: string
  filename?: string
  mimeType?: string
  size?: number
  content?: string
}

export class JiraError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function jiraConfig(): JiraConfig | null {
  const baseUrl = process.env.JIRA_BASE_URL?.trim().replace(/\/$/, "") ?? ""
  const email = process.env.JIRA_EMAIL?.trim() ?? ""
  const token = process.env.JIRA_API_TOKEN?.trim() ?? ""
  const projectKey = (process.env.JIRA_PROJECT_KEY?.trim() || "MER").toUpperCase()
  if (!baseUrl || !email || !token) return null
  if (!SITE.test(baseUrl)) {
    throw new JiraError(400, "JIRA_BASE_URL must be a Jira Cloud site, like https://your-team.atlassian.net.")
  }
  if (!PROJECT_KEY.test(projectKey)) {
    throw new JiraError(400, "JIRA_PROJECT_KEY must be a short uppercase project key, such as MER.")
  }
  return { baseUrl, email, token, projectKey }
}

function authHeader(config: JiraConfig): string {
  return `Basic ${Buffer.from(`${config.email}:${config.token}`).toString("base64")}`
}

async function jiraFetch(config: JiraConfig, path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set("Authorization", authHeader(config))
  headers.set("Accept", "application/json")
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }
  const response = await fetch(`${config.baseUrl}${path}`, { ...init, headers, cache: "no-store" })
  return response
}

async function readError(response: Response): Promise<string> {
  const text = await response.text()
  if (response.status === 401 || response.status === 403) {
    return "Jira refused the email or API token."
  }
  const compact = text.replace(/\s+/g, " ").slice(0, 180)
  return compact || `Jira returned ${response.status}.`
}

async function myself(config: JiraConfig): Promise<{ accountId: string; displayName: string }> {
  const response = await jiraFetch(config, "/rest/api/3/myself")
  if (!response.ok) throw new JiraError(response.status, await readError(response))
  const body = (await response.json()) as { accountId?: string; displayName?: string }
  if (!body.accountId) throw new JiraError(502, "Jira did not return an account id.")
  return { accountId: body.accountId, displayName: body.displayName ?? config.email }
}

async function searchIssues(config: JiraConfig, jql: string): Promise<JiraIssue[]> {
  const response = await jiraFetch(config, "/rest/api/3/search/jql", {
    method: "POST",
    body: JSON.stringify({
      jql,
      maxResults: 50,
      fields: ["summary", "status", "labels", "assignee", "reporter"],
    }),
  })
  if (!response.ok) throw new JiraError(response.status, await readError(response))
  const body = (await response.json()) as { issues?: JiraIssue[] }
  return body.issues ?? []
}

function caseIdFromLabels(labels: string[] | undefined): string | null {
  return labels?.find((label) => CASE_ID.test(label)) ?? null
}

async function getIssue(config: JiraConfig, key: string): Promise<JiraIssue> {
  const response = await jiraFetch(
    config,
    `/rest/api/3/issue/${key}?fields=summary,status,assignee,reporter,labels,description,comment,attachment`,
  )
  if (!response.ok) throw new JiraError(response.status, await readError(response))
  return (await response.json()) as JiraIssue
}

function personName(person: { displayName?: string } | null | undefined): string | null {
  const name = person?.displayName?.trim()
  return name ? name : null
}

function issueUrl(config: JiraConfig, key: string): string {
  return `${config.baseUrl}/browse/${key}`
}

function issueIsDone(issue: JiraIssue): boolean {
  const category = issue.fields?.status?.statusCategory?.key?.toLowerCase()
  if (category) return category === "done"
  const name = issue.fields?.status?.name?.toLowerCase() ?? ""
  return name.includes("done") || name.includes("closed") || name.includes("resolved")
}

function toLink(config: JiraConfig, issue: JiraIssue, caseId?: string): JiraLink {
  return {
    caseId: caseId ?? caseIdFromLabels(issue.fields?.labels) ?? issue.key,
    key: issue.key,
    url: issueUrl(config, issue.key),
    status: issue.fields?.status?.name ?? "Unknown",
    summary: issue.fields?.summary?.trim() || issue.key,
    assignee: personName(issue.fields?.assignee),
    reporter: personName(issue.fields?.reporter),
    done: issueIsDone(issue),
  }
}

export async function jiraStatus(): Promise<
  | { connected: false; reason: string }
  | {
      connected: true
      site: string
      account: string
      projectKey: string
      issues: JiraLink[]
    }
> {
  const config = jiraConfig()
  if (!config) {
    return {
      connected: false,
      reason: "Add the Jira site, Atlassian email, and API token to connect a free Jira Cloud site.",
    }
  }
  const account = await myself(config)
  await resolveSiteProject(config)
  let issues: JiraIssue[] = []
  try {
    issues = await searchIssues(
      config,
      `project = ${config.projectKey} ORDER BY statusCategory ASC, updated DESC`,
    )
  } catch (error) {
    if (error instanceof JiraError && error.status === 400) issues = []
    else throw error
  }
  const links = issues.map((issue) => toLink(config, issue))
  return {
    connected: true,
    site: config.baseUrl,
    account: account.displayName,
    projectKey: config.projectKey,
    issues: [...links.filter((issue) => !issue.done), ...links.filter((issue) => issue.done)],
  }
}

async function resolveSiteProject(config: JiraConfig): Promise<void> {
  const direct = await jiraFetch(config, `/rest/api/3/project/${config.projectKey}`)
  if (direct.ok) return
  const search = await jiraFetch(config, "/rest/api/3/project/search?maxResults=50")
  if (!search.ok) return
  const body = (await search.json()) as { values?: Array<{ key?: string; name?: string }> }
  const named = body.values?.find((project) => project.name?.toLowerCase() === "meridian")
  if (named?.key) config.projectKey = named.key
}

async function ensureProject(config: JiraConfig, leadAccountId: string): Promise<void> {
  await resolveSiteProject(config)
  const existing = await jiraFetch(config, `/rest/api/3/project/${config.projectKey}`)
  if (existing.ok) return
  if (existing.status !== 404) throw new JiraError(existing.status, await readError(existing))

  const templates = [
    {
      projectTypeKey: "software",
      projectTemplateKey: "com.pyxis.greenhopper.jira:gh-simplified-agility-kanban",
    },
    {
      projectTypeKey: "business",
      projectTemplateKey: "com.atlassian.jira-core-project-templates:jira-core-simplified-project-management",
    },
  ]
  let last = "Jira did not create the project."
  for (const template of templates) {
    const response = await jiraFetch(config, "/rest/api/3/project", {
      method: "POST",
      body: JSON.stringify({
        key: config.projectKey,
        name: "Meridian desk",
        description: "Support cases linked to the Meridian desk.",
        leadAccountId,
        assigneeType: "UNASSIGNED",
        ...template,
      }),
    })
    if (response.ok) return
    last = await readError(response)
  }
  throw new JiraError(502, last)
}

async function createIssue(config: JiraConfig, caseId: string): Promise<string> {
  const item = openCases.find((entry) => entry.id === caseId)
  if (!item) throw new JiraError(404, `${caseId} is not one of the Helios cases.`)
  const customer = customerById[item.customerId]
  const description = [
    item.body,
    "",
    `Customer: ${customer?.name ?? item.customerId}`,
    `Requester: ${item.requester}, ${item.requesterRole}`,
    `Product: ${item.product}`,
    `Severity: ${item.severity}`,
    `Queue: ${item.queue}`,
    item.errorCodes.length ? `Error codes: ${item.errorCodes.join(", ")}` : "",
    "",
    "Add a Jira comment that starts with Knowledge: or Telemetry:, or attach a .log file. Meridian reads it on the case.",
  ]
    .filter(Boolean)
    .join("\n")

  const types = ["Task", "Story", "Bug"]
  let last = "Jira did not create the issue."
  for (const issueType of types) {
    const response = await jiraFetch(config, "/rest/api/3/issue", {
      method: "POST",
      body: JSON.stringify({
        fields: {
          project: { key: config.projectKey },
          summary: `[${item.id}] ${item.title}`.slice(0, 250),
          description: plainToAdf(description),
          issuetype: { name: issueType },
          labels: ["meridian", item.id],
        },
      }),
    })
    if (response.ok) {
      const body = (await response.json()) as { key?: string }
      if (!body.key) throw new JiraError(502, "Jira created an issue without a key.")
      return body.key
    }
    last = await readError(response)
  }
  throw new JiraError(502, last)
}

async function addComment(config: JiraConfig, key: string, text: string): Promise<void> {
  const response = await jiraFetch(config, `/rest/api/3/issue/${key}/comment`, {
    method: "POST",
    body: JSON.stringify({ body: plainToAdf(text) }),
  })
  if (!response.ok) throw new JiraError(response.status, await readError(response))
}

async function addLog(config: JiraConfig, key: string, filename: string, contents: string): Promise<void> {
  const form = new FormData()
  form.append("file", new Blob([contents], { type: "text/plain" }), filename)
  const response = await jiraFetch(config, `/rest/api/3/issue/${key}/attachments`, {
    method: "POST",
    headers: { "X-Atlassian-Token": "no-check" },
    body: form,
  })
  if (!response.ok) throw new JiraError(response.status, await readError(response))
}

export async function seedHeliosQueue(): Promise<{ created: JiraLink[]; existing: JiraLink[] }> {
  const config = jiraConfig()
  if (!config) throw new JiraError(503, "Jira is not connected.")
  const account = await myself(config)
  await ensureProject(config, account.accountId)
  const created: JiraLink[] = []
  const existing: JiraLink[] = []

  for (const item of openCases) {
    const found = await searchIssues(
      config,
      `project = ${config.projectKey} AND labels = "${item.id}" ORDER BY created DESC`,
    )
    const already = found[0]
    if (already) {
      existing.push(toLink(config, already, item.id))
      continue
    }
    const key = await createIssue(config, item.id)
    if (item.id === "CS-4391") {
      await addComment(
        config,
        key,
        "Knowledge: KB-014 says to reload the stale leaf on the gateway pod and keep the work at L2.\n\nTelemetry: EDGE-TLS-014 handshake failures climbed after rotation rot-8841.",
      )
      await addLog(
        config,
        key,
        "edge-tls.log",
        "2026-11-22T06:12:00+05:30 gateway-b certificate leaf=previous handshake=fail code=EDGE-TLS-014\n2026-11-22T06:14:00+05:30 gateway-b 502 count=184\n",
      )
    }
    created.push({
      caseId: item.id,
      key,
      url: issueUrl(config, key),
      status: "To Do",
      summary: item.title,
      assignee: null,
      reporter: null,
      done: false,
    })
  }
  return { created, existing }
}

async function previewAttachment(config: JiraConfig, file: JiraAttachmentRaw): Promise<string | null> {
  const name = file.filename ?? ""
  const mime = file.mimeType ?? ""
  if (!file.content || !isTextAttachment(name, mime)) return null
  const contentUrl = new URL(file.content)
  if (contentUrl.origin !== config.baseUrl) return null
  const response = await jiraFetch(config, `${contentUrl.pathname}${contentUrl.search}`)
  if (!response.ok) return null
  const text = await response.text()
  return text.slice(0, 4000)
}

export async function jiraCase(caseId: string): Promise<JiraCaseLive | { connected: false; reason: string }> {
  if (!CASE_ID.test(caseId)) throw new JiraError(400, "That case id is not valid.")
  const config = jiraConfig()
  if (!config) {
    return {
      connected: false,
      reason: "Jira is not connected. The case on this page is still the sample desk.",
    }
  }
  await resolveSiteProject(config)
  const found = await searchIssues(
    config,
    `project = ${config.projectKey} AND labels = "${caseId}" ORDER BY created DESC`,
  )
  const match = found[0]
  if (!match) {
    return {
      connected: true,
      linked: false,
      key: null,
      url: null,
      status: null,
      assignee: null,
      reporter: null,
      summary: null,
      comments: [],
      files: [],
      knowledge: [],
      telemetry: [],
    }
  }
  const issue = await getIssue(config, match.key)

  const comments: JiraComment[] = []
  const knowledge: string[] = []
  const telemetry: string[] = []
  for (const comment of issue.fields?.comment?.comments ?? []) {
    const body = adfToPlain(comment.body)
    comments.push({
      id: comment.id ?? body.slice(0, 12),
      author: comment.author?.displayName ?? "Jira",
      created: comment.created ?? "",
      body,
    })
    const notes = classifyNote(body)
    knowledge.push(...notes.knowledge)
    telemetry.push(...notes.telemetry)
  }

  const description = adfToPlain(issue.fields?.description)
  const described = classifyNote(description)
  knowledge.push(...described.knowledge)
  telemetry.push(...described.telemetry)

  const files: JiraFile[] = []
  for (const file of issue.fields?.attachment ?? []) {
    const name = file.filename ?? "file"
    const preview = await previewAttachment(config, file)
    if (preview) {
      const notes = classifyNote(preview)
      knowledge.push(...notes.knowledge)
      telemetry.push(...notes.telemetry)
      if (notes.telemetry.length === 0 && isTextAttachment(name, file.mimeType ?? null)) {
        telemetry.push(preview)
      }
    }
    files.push({
      id: file.id ?? name,
      name,
      mime: file.mimeType ?? "application/octet-stream",
      size: file.size ?? 0,
      preview,
    })
  }

  return {
    connected: true,
    linked: true,
    key: issue.key,
    url: issueUrl(config, issue.key),
    status: issue.fields?.status?.name ?? "Unknown",
    assignee: personName(issue.fields?.assignee),
    reporter: personName(issue.fields?.reporter),
    summary: issue.fields?.summary ?? null,
    comments,
    files,
    knowledge,
    telemetry,
  }
}
