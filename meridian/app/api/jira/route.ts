import { JiraError, jiraStatus, seedHeliosQueue } from "@/lib/jira"

export const dynamic = "force-dynamic"

function failure(error: unknown) {
  if (error instanceof JiraError) {
    return Response.json({ error: error.message }, { status: error.status })
  }
  return Response.json({ error: "Jira could not be reached." }, { status: 502 })
}

export async function GET() {
  try {
    return Response.json(await jiraStatus())
  } catch (error) {
    return failure(error)
  }
}

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site")
  if (site != null && site !== "same-origin" && site !== "none") {
    return Response.json({ error: "This action has to come from the desk." }, { status: 403 })
  }
  try {
    return Response.json(await seedHeliosQueue())
  } catch (error) {
    return failure(error)
  }
}
