import Link from "next/link";

const MERIDIAN = "https://meridian-4b89.apps.grok.bot/cases";

export default function OverlayPage() {
  return (
    <main className="shell">
      <p className="kicker">Feed only · not the desk</p>
      <h1>This is not the Meridian view</h1>
      <p className="lede">
        Dummy tickets created in{" "}
        <Link href="/">labeled-cases chat</Link> are a data feed. They belong on the GaussIQ desk
        as cases (the CS-4390 case-intelligence page), with each system’s logo — not on this page.
      </p>
      <p className="lede">
        Stay in this window and open{" "}
        <a href={MERIDIAN}>meridian-4b89.apps.grok.bot/cases</a>
        {" "}as a desk id with the Jira key attached, such as{" "}
        <a href={`${MERIDIAN}/JD-1280`}>/cases/JD-1280</a>
        {" "}· SCRUM-34. Dummy tickets are GaussIQ cases there, not a new tab.
      </p>
    </main>
  );
}
