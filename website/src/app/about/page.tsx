import type { Metadata } from "next";
import { ApproachArt } from "@/components/illustrations";
import { DarkIcon } from "@/components/ui";

export const metadata: Metadata = {
  title: "About GaussIQ",
  description:
    "Meet the experienced operators and builders behind GaussIQ, the Execution Intelligence Layer for enterprise support.",
};

const TEAM = [
  {
    name: "David Gai",
    role: "Chief Executive Officer",
    photo: "/media/david.jpg",
    href: "https://www.linkedin.com/in/davidlgai/",
    label: "David Gai on LinkedIn",
    bio: "Seasoned enterprise software executive who has scaled technology companies through multiple growth stages and led global organizations at BMC, JDA/Blue Yonder, and BEA Systems, where he was part of the executive team leading up to its acquisition by Oracle.",
  },
  {
    name: "Eric Anderson",
    role: "Chief of Product & Technology",
    photo: "/media/eric.jpg",
    href: "https://www.linkedin.com/in/ericanderson16/",
    label: "Eric Anderson on LinkedIn",
    bio: "Technology executive and IBM Master Inventor with 30+ years building enterprise platforms, AI systems, and SaaS architectures. He led platform innovation at IBM and BMC and holds more than 50 patents across AI, automation, and platform technologies.",
  },
  {
    name: "Mark Graham",
    role: "Chief Strategy & Operations Officer",
    photo: "/media/mark.jpg",
    href: "https://www.linkedin.com/in/markgraham-mba/",
    label: "Mark Graham on LinkedIn",
    bio: "Operations executive with deep experience transforming customer success, support, and product operations in complex enterprise software environments at Oracle, BMC, Anaplan, and DigiCert.",
  },
  {
    name: "Happy Luther",
    role: "Chief Revenue Officer",
    photo: "/media/happy.jpg",
    href: "https://www.linkedin.com/in/saasexecutive/",
    label: "Happy Luther on LinkedIn",
    bio: "Go-to-market and customer success leader who has built and scaled global organizations at LinkedIn, Salesforce, EMC, and BEA Systems. He has led Customer Success, Professional Services, and Support teams supporting hundreds of millions in recurring revenue.",
  },
  {
    name: "Brian Galvin",
    role: "Advisor",
    photo: "/media/brian.jpg",
    href: "https://www.linkedin.com/company/gaussiq/",
    label: "GaussIQ on LinkedIn",
    bio: "Senior finance and accounting executive who has helped enterprise software companies scale through growth and transformation. His experience includes Blue Yonder, CA Technologies, and multiple private equity-backed software businesses, where he guided operational scaling and successful exits.",
  },
];

export default function AboutPage() {
  return (
    <main id="main">
      <section className="page-hero hero-wash">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">About GaussIQ</p>
            <h1>
              We’ve lived
              <br />
              the problem.
            </h1>
            <p className="lead">
              Across decades of building and scaling enterprise support organizations, we’ve seen the same challenge repeated everywhere: workflow improves, but execution still breaks.
            </p>
            <p className="lead">
              We built GaussIQ to close that gap by bringing execution intelligence to every support decision.
            </p>
          </div>
          <figure className="hero-visual">
            <img
              src="/media/about-cycle.jpg"
              width={1280}
              height={720}
              alt="GaussIQ execution intelligence cycle connecting insight, validation, execution steps, and performance impact."
            />
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="shell">
          <p className="eyebrow" id="why-title">
            Why We Exist
          </p>
          <div className="mini-grid three">
            <article className="mini">
              <DarkIcon src="/media/growth-arrow.png" alt="" />
              <h2 style={{ fontSize: 22 }}>
                Organizations have invested heavily in tools, dashboards, knowledge bases, and AI.
              </h2>
              <p>Yet support teams still struggle with fragmented information, inconsistent decisions, and uncertain outcomes.</p>
            </article>
            <article className="mini">
              <DarkIcon src="/media/profile-icon.png" alt="" />
              <h2 style={{ fontSize: 22 }}>Execution still depends on human judgment, manual decisions, and rework.</h2>
              <p>Work is misrouted, escalations pile up, and engineers spend too much time searching instead of solving.</p>
            </article>
            <article className="mini">
              <DarkIcon src="/media/signals-converge.png" alt="" />
              <h2 style={{ fontSize: 22 }}>
                GaussIQ exists to close the execution gap and help teams deliver better outcomes.
              </h2>
              <p>We connect signals across your systems to recommend the best way to resolve any issue before work begins.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section band-white" id="mission">
        <div className="shell split">
          <figure className="visual">
            <img src="/media/mission-orb.jpg" alt="" />
          </figure>
          <div>
            <p className="eyebrow">Our Mission</p>
            <h2>Build the execution intelligence layer the enterprise world is missing.</h2>
            <p>We believe better execution decisions lead to better outcomes for customers, teams, and the business.</p>
            <div className="principles">
              {[
                ["/media/find-what-matters.png", "Identify what matters"],
                ["/media/match-work-to-right-skills.png", "Align work to the right skills"],
                ["/media/connected-systems-coordination-hub.png", "Coordinate execution across systems"],
                ["/media/continuous-learning-loop.png", "Improve every day through learning"],
              ].map(([src, label]) => (
                <div className="principle" key={label}>
                  <DarkIcon src={src} alt="" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="founder-story-title">
        <div className="shell">
          <div className="center-head">
            <p className="eyebrow">Our Founding Story</p>
            <h2 id="founder-story-title">Why We Founded GaussIQ</h2>
            <p className="lead">
              We spent our careers in enterprise support. We saw how much value it created, how much of its intelligence went unused, and how much more it could contribute to the business. We founded GaussIQ to unlock that potential.
            </p>
          </div>
          <div className="founder">
            <div className="founder-accent" aria-hidden="true" />
            <div>
              <div className="founder-cols">
                <div>
                  <p>
                    For decades, we've helped build, lead, and transform enterprise support organizations. Across companies and industries, we kept seeing the same disconnect: support was essential to customers and the business, but too often treated primarily as a cost center.
                  </p>
                  <p>
                    Every case contains valuable evidence about products, customers, technical expertise, and what it takes to solve a problem. Yet that knowledge is scattered across systems and conversations, and too much of it is lost to the next engineer facing a similar issue.
                  </p>
                  <p>
                    We believed there had to be a better way. What if organizations could put everything they've learned through support to work before the next decision is made?
                  </p>
                </div>
                <p>
                  That's the purpose behind GaussIQ. We're building Execution Intelligence that connects cases, knowledge, skills, and operational experience to help organizations determine the best way to resolve issues. GaussIQ provides the intelligence to make people more effective at solving complex problems, inform where AI agents and automation can be most effective, and equip leaders to make better decisions about their teams, operations, and investments. Our goal is to help organizations resolve more issues without unnecessary support intervention, continuously improve execution, and deliver better outcomes for customers and the business.
                </p>
              </div>
              <p className="story-close">
                Our ambition goes beyond resolving cases faster. We want to help organizations unlock the intelligence already inside support and recognize its contribution to customer outcomes and business performance.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section band-white" aria-labelledby="team-title">
        <div className="shell">
          <p className="eyebrow">Our Team</p>
          <h2 id="team-title">Operators. Builders. Problem solvers.</h2>
          <div className="person-grid">
            {TEAM.map((person) => (
              <article className="person" key={person.name}>
                <img className="headshot" src={person.photo} alt={person.name} />
                <div className="body">
                  <h3>{person.name}</h3>
                  <p className="role">{person.role}</p>
                  <p>{person.bio}</p>
                  <a className="social" href={person.href} aria-label={person.label}>
                    <img src="/icons/linkedin.svg" alt="" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell approach-grid">
          <figure className="hero-visual">
            <ApproachArt />
          </figure>
          <div>
            <p className="eyebrow">Our Approach</p>
            <h2>
              We are a focused, senior team united by one mission: Build the execution intelligence layer the enterprise world is missing.
            </h2>
            <p>
              We work closely with a select group of Design Partners and early customers to co-create, learn fast, and deliver measurable impact.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
