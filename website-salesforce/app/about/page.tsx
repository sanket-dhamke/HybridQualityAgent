import type { Metadata } from "next";
import Link from "next/link";
import { FillPair } from "@/components/fill-pair";
import { AboutVisual } from "@/components/visuals";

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
      <section className="hero">
        <div className="shell">
          <FillPair
            copy={
              <>
                <p className="eyebrow">About GaussIQ</p>
                <h1>We’ve lived the problem.</h1>
                <p className="lede">Workflow improves. Execution still breaks.</p>
                <p className="hero-body">
                  Across decades of building and scaling enterprise support, the same gap showed up everywhere. GaussIQ exists to bring execution intelligence to every support decision.
                </p>
                <div className="hero-actions">
                  <Link className="btn btn-primary" href="#team">Meet the team</Link>
                  <Link className="btn btn-secondary" href="/product">See the product</Link>
                </div>
              </>
            }
            visual={<AboutVisual />}
          />
        </div>
      </section>

      <section className="section" id="why">
        <div className="shell">
          <p className="eyebrow">Why we exist</p>
          <h2>Organizations invested in tools. Execution still depends on judgment and rework.</h2>
          <div className="cards two">
            <article className="card">
              <h3>What teams already own</h3>
              <p>Tools, dashboards, knowledge bases, and AI. The information is still fragmented. Decisions stay inconsistent. Outcomes stay uncertain.</p>
            </article>
            <article className="card">
              <h3>What still happens</h3>
              <p>Work is misrouted. Escalations pile up. Engineers search instead of solve. GaussIQ connects signals and recommends the best way to resolve an issue before work begins.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-mist" id="mission">
        <div className="shell">
          <p className="eyebrow">Our mission</p>
          <h2>Build the execution intelligence layer the enterprise world is missing.</h2>
          <p className="intro">Better execution decisions lead to better outcomes for customers, teams, and the business.</p>
          <div className="cards four">
            <article className="card"><h3>Identify what matters</h3><p>Surface the work that changes the outcome.</p></article>
            <article className="card"><h3>Align the right skills</h3><p>Match the case to demonstrated capability.</p></article>
            <article className="card"><h3>Coordinate systems</h3><p>Bring the systems you already run into one decision.</p></article>
            <article className="card"><h3>Improve every day</h3><p>Learn from the work that just finished.</p></article>
          </div>
        </div>
      </section>

      <section className="section" id="story">
        <div className="shell">
          <p className="eyebrow">Founding story</p>
          <h2>Support created value. Too much of its intelligence went unused.</h2>
          <p className="intro">
            We spent our careers in enterprise support. It was essential to customers and the business, and too often treated as a cost center. Every case holds evidence about products, customers, expertise, and what it takes to solve a problem. That knowledge is scattered, and too much of it is lost to the next engineer.
          </p>
          <p className="intro">
            GaussIQ connects cases, knowledge, skills, and operational experience so organizations can decide the best way to resolve an issue. It makes people more effective, shows where AI agents and automation help, and gives leaders a clearer view of teams, operations, and investment. The ambition is larger than faster cases: unlock the intelligence already inside support.
          </p>
        </div>
      </section>

      <section className="section section-mist" id="team">
        <div className="shell">
          <p className="eyebrow">Our team</p>
          <h2>Operators. Builders. Problem solvers.</h2>
          <div className="team">
            {TEAM.map((person) => (
              <article className="person" key={person.name}>
                <img src={person.photo} alt={person.name} />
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

      <section className="section section-navy">
        <div className="shell">
          <p className="eyebrow">Our approach</p>
          <h2>A focused, senior team. One mission.</h2>
          <p className="intro">We work with a select group of design partners and early customers to co-create, learn fast, and deliver measurable impact.</p>
          <div className="hero-actions">
            <Link className="btn btn-light" href="/early-adoption">Early adoption</Link>
          </div>
        </div>
      </section>
    </>
  );
}
