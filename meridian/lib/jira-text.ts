type AdfNode = {
  type?: string
  text?: string
  content?: AdfNode[]
}

export function plainToAdf(text: string) {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
  const paragraphs = blocks.length > 0 ? blocks : [text.trim() || " "]
  return {
    type: "doc",
    version: 1,
    content: paragraphs.map((paragraph) => ({
      type: "paragraph",
      content: [{ type: "text", text: paragraph.slice(0, 3200) }],
    })),
  }
}

export function adfToPlain(node: unknown): string {
  if (!node || typeof node !== "object") return ""
  const current = node as AdfNode
  if (typeof current.text === "string") return current.text
  const children = Array.isArray(current.content) ? current.content.map(adfToPlain) : []
  const joiner = current.type === "paragraph" || current.type === "heading" ? "" : "\n"
  const text = children.join(joiner).trim()
  if (current.type === "paragraph" || current.type === "heading") return text
  return text
}

export function classifyNote(text: string): { knowledge: string[]; telemetry: string[] } {
  const knowledge: string[] = []
  const telemetry: string[] = []
  for (const line of text.split("\n")) {
    const trimmed = line.trim()
    const knowledgeMatch = /^(?:knowledge|kb)\s*:\s*(.+)$/i.exec(trimmed)
    const telemetryMatch = /^telemetry\s*:\s*(.+)$/i.exec(trimmed)
    if (knowledgeMatch) knowledge.push(knowledgeMatch[1].trim())
    if (telemetryMatch) telemetry.push(telemetryMatch[1].trim())
  }
  return { knowledge, telemetry }
}

export function isTextAttachment(name: string, mime: string | null): boolean {
  const lower = name.toLowerCase()
  if (/\.(log|txt|json|csv|md)$/.test(lower)) return true
  return mime != null && (mime.startsWith("text/") || mime === "application/json")
}
