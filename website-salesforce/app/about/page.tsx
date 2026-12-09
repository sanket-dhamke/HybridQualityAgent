import type { Metadata } from "next";
import Link from "next/link";
import { StoryArt } from "@/components/diagrams";

export const metadata: Metadata = { title: "About" };

const TEAM = [
  {
    name: "David Gai",
    role: "Chief Executive Officer",
    photo: "/team/david.jpg",
    href: "https://www.linkedin.com/in/davidlgai/",
    link: "David Gai on LinkedIn",
    bio: "Enterprise software executive who has scaled technology companies through multiple growth stages and led global organizations at BMC, JDA/Blue Yonder, and BEA Systems, where he was part of the executive team leading up to its acquisition by Oracle.",
  },
  {
    name: "Eric Anderson",
    role: "Chief of Product & Technology",
    photo: "/team/eric.jpg",
    href: "https://www.linkedin.com/in/ericanderson16/",
    link: "Eric Anderson on LinkedIn",
    bio: "Technology executive and IBM Master Inventor with 30+ years building enterprise platforms, AI systems, and SaaS architectures. He led platform innovation at IBM and BMC and holds more than 50 patents across AI, automation, and platform technologies.",
  },
  {
    name: "Mark Graham",
    role: "Chief Strategy & Operations Officer",
    photo: "/team/mark.jpg",
    href: "https://www.linkedin.com/in/markgraham-mba/",
    link: "Mark Graham on LinkedIn",
    bio: "Operations executive with deep experience transforming customer success, support, and product operations in complex enterprise software environments at Oracle, BMC, Anaplan, and DigiCert.",
  },
  {
    name: "Happy Luther",
    role: "Chief Revenue Officer",
    photo: "/team/happy.jpg",
    href: "https://www.linkedin.com/in/saasexecutive/",
    link: "Happy Luther on LinkedIn",
    bio: "Go-to-market and customer success leader who has built and scaled global organizations at LinkedIn, Salesforce, EMC, and BEA Systems. He has led Customer Success, Professional Services, and Support teams supporting hundreds of millions in recurring revenue.",
  },
  {
    name: "Brian Galvin",
    role: "Advisor",
    photo: "/team/brian.jpg",
    href: "https://www.linkedin.com/company/gaussiq/",
    link: "GaussIQ on LinkedIn",
    bio: "Senior finance and accounting executive who has helped enterprise software companies scale through growth and transformation. His experience includes Blue Yonder, CA Technologies, and multiple private equity-backed software businesses, where he guided operational scaling and successful exits.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="story">
        <h1>We’ve lived the problem. <span className="accent">Execution still breaks.</span></h1>
        <p className="lede">
          Across decades of building and scaling enterprise support, the same gap showed up everywhere. Organizations invested in tools, dashboards, knowledge bases, and AI. Work was still misrouted. Escalations piled up. Engineers searched instead of solved.
        </p>
        <p className="lede">
          We spent our careers in enterprise support. It was essential to customers and the business, and too often treated as a cost center. Every case holds evidence about products, customers, expertise, and what it takes to solve a problem. GaussIQ connects that evidence so organizations can decide the best way to resolve an issue before work begins.
        </p>
        <div className="hero-actions">
          <Link className="pill-green" href="#team">Meet the team</Link>
          <Link className="pill-line" href="/product" style={{ border: "1.5px solid #071a4a" }}>See the product</Link>
        </div>
        <div className="story-art">
          <StoryArt />
        </div>
      </section>

      <section className="band band-pale" id="mission">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>The intelligence layer enterprise support is missing.</h2>
          <div className="grid4">
            <article className="tile"><h3>Identify what matters</h3><p>Surface the work that changes the outcome.</p></article>
            <article className="tile"><h3>Align the right skills</h3><p>Match the case to demonstrated capability.</p></article>
            <article className="tile"><h3>Coordinate systems</h3><p>Bring the systems you already run into one decision.</p></article>
            <article className="tile"><h3>Improve every day</h3><p>Learn from the work that just finished.</p></article>
          </div>
        </div>
      </section>

      <section className="band" id="team">
        <div className="shell">
          <h2 className="band-title" style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}>Operators. Builders. Problem solvers.</h2>
          <div className="people">
            {TEAM.map((person) => (
              <article className="person" key={person.name}>
                <img src={person.photo} alt="" />
                <div>
                  <h3>{person.name}</h3>
                  <p className="role">{person.role}</p>
                  <p>{person.bio}</p>
                  <a href={person.href}>{person.link}</a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
