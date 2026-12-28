import type { ReactNode } from "react";
import Image from "next/image";
import { Art } from "@/components/art";
import { AskBar, AskButton, CopyEmail } from "@/components/assistant";
import { ContactForm } from "@/components/contact-form";
import { Flow } from "@/components/flow";
import { Globe } from "@/components/globe";
import { Nav } from "@/components/nav";
import { CloseRow, RowLinks } from "@/components/rows";
import { SkillList } from "@/components/skill-list";
import { WorkList } from "@/components/work-list";
import {
  about, almashines, alsoAtWork, certifications, company, earlier, education, facts, firstQuestions, internship, person, projects, skills, work,
} from "@/content/profile";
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

/** A section heading on the left, one line about it on the right */
function Head({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="head"><h2>{title}</h2>{children && <p>{children}</p>}</header>;
}

function Facts({ items }: { items: { label: string; value: string; note?: string }[] }) {
  return (
    <dl className="wrap facts">
      {items.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd>{f.note && <dd>{f.note}</dd>}</div>)}
    </dl>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Nav name={person.name} resume={person.resume} />

      <RowLinks />
      <main id="top">
        <section className="hero" data-ground="pine">
          <Globe />
          <div className="wrap split">
            <div>
              <h1>{person.name}</h1>
              <p className="hero-title">{person.headline.split(/(?<=, )/).map((part) => <span key={part}>{part}</span>)}</p>
              <p className="hero-intro">{person.intro}</p>
              <div className="actions">
                <a className="button button-light" href="#experience">See my work</a>
                <a className="button button-line" href={person.resume} target="_blank">Résumé (PDF)</a>
                <a className="hero-email" href="#contact">Message me</a>
              </div>
            </div>
            <div className="portrait">
              <Image src="/vishal-mourya-profile.jpg" alt="Vishal Mourya" width={1007} height={1007} priority sizes="(max-width: 759px) 112px, 400px" />
            </div>
          </div>
          <Facts items={facts} />
        </section>

        {/* Each section is a full-width band of flat colour: a new colour means a new section. The menu takes the colour it is over. */}
        <section id="about" className="band" data-ground="sage">
          <div className="wrap split about-me">
            <div>
              <h2>About me</h2>
              <p className="about-lead">{about.lead.split(/(?<=\. )/).map((s) => <span key={s}>{s}</span>)}</p>
              {about.text.map((t) => <p key={t} className="about-text">{t}</p>)}
            </div>
            <div id="education" className="study">
              <div>
                <h3>Education</h3>
                <p><strong>{education.degree}</strong></p>
                <p>{education.school}</p>
                <p className="muted">{education.dates}, {education.grade}</p>
              </div>
              <div>
                <h3>Certifications</h3>
                <ul>
                  {certifications.map((c) => (
                    <li key={c.href}><p><strong>{c.name}</strong><span className="muted">{c.issuer}</span></p><a href={c.href}>View<span className="sr-only"> {c.name} certificate</span></a></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="experience" className="band" data-ground="paper">
          <div className="wrap">
            <Head title="Experience" />
            <article className="employer">
              <header>
                <h3>{person.company}</h3>
                <p className="dates">{almashines.dates}</p>
                <p className="role">{almashines.role}</p>
                <p className="muted">{company}</p>
              </header>
              <WorkList items={work} />
              <div className="also">
                <h4>Also part of the job</h4>
                <ul>{alsoAtWork.map((a) => <li key={a}>{a}</li>)}</ul>
              </div>
            </article>
            <article className="employer">
              <header>
                <h3>{internship.company}</h3>
                <p className="dates">{internship.dates}</p>
                <p className="role">{internship.role}</p>
                <p className="muted">{internship.stack.join(", ")}</p>
              </header>
              <p className="employer-text">{internship.about}</p>
            </article>
          </div>
        </section>

        <section id="projects" className="band" data-ground="sage">
          <div className="wrap">
            <Head title="Personal projects">Built in my own time. The code for these three isn’t public yet, so <a href={`mailto:${person.email}?subject=Project%20walkthrough`}>ask me for a walkthrough</a>.</Head>
            <div className="projects">
              {projects.map((p) => (
                <details key={p.id} id={p.id} className="row project">
                  <summary>
                    <span className="picture" aria-hidden="true"><Art id={p.id} /></span>
                    <span className="project-text">
                      <h3>{p.title}</h3>
                      <span className="about">{p.about}</span>
                      <span className="stack">{p.stack.join(", ")}</span>
                    </span>
                    <span className="chevron" />
                  </summary>
                  <div className="row-body">
                    <section><h4>Key decision</h4><p>{p.choice}</p></section>
                    <section><h4>How it works</h4><Flow flow={p.flow} label={`How it works: ${p.title}`} /></section>
                    <p className="row-end">
                      {p.code && <a href={p.code}>Code on GitHub</a>}
                      <AskButton className="text-button" question={p.question}>Ask the AI about this</AskButton>
                      <CloseRow title={p.title} />
                    </p>
                  </div>
                </details>
              ))}
            </div>
            <div id="earlier" className="split earlier">
              <h3>Earlier projects, with code</h3>
              <ul>
                {earlier.map((p) => (
                  <li key={p.name}><a href={p.href}>{p.name}</a><span>{p.about}</span><span className="muted">{p.stack}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="skills" className="band" data-ground="paper">
          <div className="wrap">
            <Head title="Skills" />
            <SkillList groups={skills} />
          </div>
        </section>

        <section id="ask" className="band" data-ground="sage">
          <div className="wrap ask">
            <h2>Have a question? Ask my AI.</h2>
            <p>It answers from my work history and shows where on this page each answer comes from.</p>
            <AskBar questions={firstQuestions} />
          </div>
        </section>

        <section id="contact" className="contact" data-ground="pine">
          <div className="wrap split">
            <div>
              <h2>Let’s talk</h2>
              <p className="contact-note">Hiring, or have a product that needs building? Send me a message, or email me directly.</p>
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
            <ContactForm email={person.email} />
          </div>
          <Facts items={person.practical} />
        </section>
      </main>
    </>
  );
}
