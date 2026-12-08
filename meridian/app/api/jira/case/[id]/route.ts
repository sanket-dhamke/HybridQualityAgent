import { JiraError, jiraCase } from "@/lib/jira"

export const dynamic = "force-dynamic"

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params
    return Response.json(await jiraCase(id))
  } catch (error) {
    if (error instanceof JiraError) {
      return Response.json({ error: error.message }, { status: error.status })
    }
    return Response.json({ error: "Jira could not be reached." }, { status: 502 })
  }
}
