import Image from "next/image";
import { Architecture } from "@/components/architecture";
import { Art } from "@/components/art";
import { AskBar, AskButton, CopyEmail } from "@/components/assistant";
import { Flagship } from "@/components/flagship";
import { Flow, FlowKey } from "@/components/flow";
import { Globe } from "@/components/globe";
import { Nav } from "@/components/nav";
import { SkillList } from "@/components/skill-list";
import { WorkExplorer } from "@/components/work-explorer";
import {
  about, almashines, alsoAtWork, capabilities, certifications, company, earlier, education, firstQuestions, internship, person, projects, skills, work,
} from "@/content/profile";
import { sectionTitles } from "@/lib/knowledge";
import { siteUrl } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  jobTitle: person.jobTitle,
  worksFor: { "@type": "Organization", name: person.company },
  alumniOf: education.school,
  url: siteUrl,
  sameAs: [person.github, person.linkedin, person.leetcode],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Nav name={person.name} resume={person.resume} />

      <main>
        <section id="top" className="hero">
          <div className="wrap hero-grid">
            <div>
              <h1>{person.name}</h1>
              <p className="hero-title">{person.headline}</p>
              <p className="hero-intro">{person.intro}</p>
              <div className="actions">
                <a className="button button-light" href="#experience">See my work</a>
                <a className="button button-line" href={person.resume} target="_blank">Résumé (PDF)</a>
                <a className="button button-line" href={`mailto:${person.email}`}>Email me</a>
              </div>
            </div>
            <div className="portrait">
              <Globe />
              <Image src="/profile.png" alt="Vishal Mourya" width={700} height={700} priority sizes="(max-width: 899px) 45vw, 340px" />
            </div>
            <dl className="facts">
              <div><dt>Current job</dt><dd>{person.jobTitle}, Almashines</dd></div>
              <div><dt>Experience</dt><dd>{person.experience}</dd></div>
              <div><dt>Location</dt><dd>{person.location}. Open to relocation or remote</dd></div>
              <div><dt>Core skills</dt><dd>{person.mainTools.join(", ")}</dd></div>
            </dl>
          </div>
        </section>

        <section id="experience" className="wrap section">
          <h2>Experience</h2>
          <article className="job">
            <header>
              <div>
                <h3>{almashines.role}, {person.company}</h3>
                <p>{company}</p>
              </div>
              <p className="dates">{almashines.dates}</p>
            </header>
            <Flagship item={work[0]} />
            <h4 className="more-work">Other systems I built there</h4>
            <p>The same product, seen from other sides: finding people, connecting them, and saving time for the teams around them.</p>
            <WorkExplorer items={work.slice(1)} />
            <div className="also">
              <h4>Also part of the job</h4>
              <ul>{alsoAtWork.map((a) => <li key={a}>{a}</li>)}</ul>
            </div>
          </article>
          <article className="job">
            <header>
              <div>
                <h3>{internship.role}, {internship.company}</h3>
                <p>{internship.about}</p>
                <p className="muted">{internship.stack.join(", ")}</p>
              </div>
              <p className="dates">{internship.dates}</p>
            </header>
          </article>
        </section>

        <section id="skills" className="wrap section">
          <h2>Skills</h2>
          <div className="capabilities">
            {capabilities.map((c) => (
              <article key={c.title}>
                <h3>{c.title}</h3>
                <p>{c.about}</p>
                <p className="proof">Used in {c.proof.map((id, i) => <span key={id}>{i > 0 && ", "}<a href={`#${id}`}>{sectionTitles[id]}</a></span>)}</p>
              </article>
            ))}
          </div>
          <SkillList groups={skills} />
        </section>

        <section id="projects" className="wrap section">
          <h2>Personal projects</h2>
          <div className="projects">
            {projects.map((p) => {
              const links = (
                <p className="project-links">
                  {p.code && <a href={p.code}>Code on GitHub</a>}
                  {p.id === "website"
                    ? <AskButton className="link-button">Try the assistant</AskButton>
                    : <><span className="muted">No public code yet.</span><a href={`mailto:${person.email}?subject=${encodeURIComponent(`${p.title} walkthrough`)}`}>Ask me for a walkthrough</a></>}
                </p>
              );
              return (
                <article key={p.id} id={p.id} className={p.featured ? "project project-featured" : "project"}>
                  <Art id={p.id} />
                  <div className="project-text">
                    <h3>{p.title}</h3>
                    <p>{p.about}</p>
                    <dl>
                      <div><dt>Key decision</dt><dd>{p.choice}</dd></div>
                      <div><dt>Built with</dt><dd>{p.stack.join(", ")}</dd></div>
                    </dl>
                    {p.featured ? links : <Architecture flow={p.flow} title={p.title} />}
                  </div>
                  {p.featured
                    ? <div className="project-flow"><Flow flow={p.flow} label={`Architecture: ${p.title}`} /><FlowKey flow={p.flow} /></div>
                    : links}
                </article>
              );
            })}
          </div>
          <div id="earlier" className="earlier">
            <h3 className="sub">Earlier projects, with code</h3>
            <ul>
              {earlier.map((p) => (
                <li key={p.name}><a href={p.href}>{p.name}</a><span>{p.about}</span><span className="muted">{p.stack}</span></li>
              ))}
            </ul>
          </div>
        </section>

        <section id="education" className="wrap section">
          <h2>Education</h2>
          <div className="cards">
            <article>
              <h3>{education.degree}</h3>
              <p>{education.school}</p>
              <p className="muted">{education.dates}, {education.grade}</p>
            </article>
            {certifications.map((c) => (
              <article key={c.href}>
                <h3>{c.name}</h3>
                <p>{c.issuer}</p>
                <p><a href={c.href}>View certificate<span className="sr-only">: {c.name}</span></a></p>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="wrap section">
          <h2>About me</h2>
          <div className="about-text">{about.map((p) => <p key={p}>{p}</p>)}</div>
        </section>

        <section className="wrap ask" aria-labelledby="ask-title">
          <h2 id="ask-title">Anything I didn’t cover? Ask my AI.</h2>
          <AskBar questions={firstQuestions} />
        </section>

        <section id="contact" className="contact">
          <div className="wrap contact-grid">
            <div>
              <h2>Contact</h2>
              <p className="contact-email"><a href={`mailto:${person.email}`}>{person.email}</a></p>
              <div className="actions">
                <CopyEmail email={person.email} />
                <a className="button button-line" href={person.resume} target="_blank">Résumé (PDF)</a>
              </div>
              <p className="contact-links">
                <a href={person.linkedin}>LinkedIn</a>
                <a href={person.github}>GitHub</a>
                <a href={person.leetcode}>LeetCode</a>
              </p>
            </div>
            <dl className="practical">
              {person.practical.map((p) => <div key={p.label}><dt>{p.label}</dt><dd>{p.value}</dd></div>)}
            </dl>
          </div>
        </section>
      </main>
    </>
  );
}
