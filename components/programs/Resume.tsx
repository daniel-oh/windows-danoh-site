// No "use client": there are no hooks or handlers here, so the /resume
// page can render this fully static (zero hydration), while the client
// WindowBody tree keeps importing it exactly as before.
import Image from "next/image";
import styles from "./Resume.module.css";
import { workUrl } from "@/lib/workSite";

export function Resume() {
  return (
    <div className={styles.resumeContainer}>
      <div className={styles.header}>
        <Image
          src="/headshot-resume.jpg"
          alt="Daniel Oh"
          width={144}
          height={144}
          sizes="(max-width: 768px) 56px, 72px"
          className={styles.headshot}
        />
        <h1 className={styles.name}>DANIEL OH</h1>
        <div className={styles.contact}>
          Chicago, IL
        </div>
        <div className={styles.contact}>
          <a href="mailto:hello@danoh.com">hello@danoh.com</a>
          {" · "}
          <a href="https://www.linkedin.com/in/daniel-oh/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          {" · "}
          <a href="https://github.com/daniel-oh" target="_blank" rel="noopener noreferrer">GitHub</a>
          {" · "}
          <a href="https://danoh.com" target="_blank" rel="noopener noreferrer">danoh.com</a>
        </div>
      </div>

      <Section title="PROFILE">
        <p style={{ marginBottom: 8 }}>
          Senior platform engineer specializing in cybersecurity, with 10+ years of experience across AWS, Azure, and GCP. At Nike, I build self-service platforms that enable engineering teams to build and deploy securely at scale.
        </p>
      </Section>

      <Section title="EXPERIENCE">
        <Job
          company="Nike"
          location="Remote"
          title="Senior Platform Engineer, Cybersecurity"
          dates="Apr 2023 · Present"
        >
          <li>Built the GitOps infrastructure on <strong>Argo CD</strong> that lets <strong>Wiz</strong> auto-remediate cloud security findings.</li>
          <li>Secured <strong>500+ AWS accounts</strong> with self-service <strong>Crossplane</strong> setups that come out compliant and tuned.</li>
          <li>Saved <strong>$150K+ a year</strong> by replacing vendor tools and tuning Kubernetes clusters.</li>
          <li>Launched a <strong>Slack</strong> security assistant on <strong>Databricks</strong> AI agents that anyone can ask for tips.</li>
          <li>Protected <strong>100+ global endpoints</strong> with self-service Azure WAF, blocking <strong>10,000+ bot attacks</strong> a day.</li>
          <li>Built shared infrastructure for <strong>10+ teams</strong>, from a Databricks lakehouse to Terraform modules.</li>
        </Job>

        <Job
          company="Capital Markets Gateway"
          location="New York, NY"
          title="Platform Engineer"
          dates="Jul 2021 · Apr 2023"
        >
          <li>Moved the network stack from public to private on <strong>Azure</strong> with Terragrunt and Cloudflare.</li>
          <li>Gated every build with <strong>Snyk</strong> and <strong>Trivy</strong> and replaced CircleCI with self-hosted GitHub Actions.</li>
          <li>Ran <strong>50+ releases a week</strong> and year-round on-call, with OpenTelemetry and Datadog for incidents.</li>
          <li>Introduced change management and incident response processes for <strong>SOC 2</strong> compliance.</li>
        </Job>

        <Job
          company="Avanade"
          location="Chicago, IL"
          title="Site Reliability Engineer, Consultant"
          dates="2019 · 2021"
          // one employer in practice: the firm was acquired, the work did not change
          note="Joined as 10th Magnitude, a boutique Chicago cloud consultancy, before it was acquired. Same consulting work throughout."
        >
          {/* the name links to the public announcement of the program; it supports the scale, the teams are the claim */}
          <li>Platform architect for <a className={styles.ref} href="https://newsroom.accenture.com/news/2021/kaiser-permanente-accelerates-its-use-of-cloud-in-strategic-collaboration-with-accenture-and-microsoft" target="_blank" rel="noopener noreferrer">Kaiser Permanente</a> (<strong>12.4M members</strong>), moving <strong>72 engineering teams</strong> from IBM Bluemix to Azure.</li>
          <li>Built self-serve provisioning with <strong>ServiceNow</strong>, <strong>Terraform Enterprise</strong> and GitHub Actions for every team.</li>
          <li>Led Zoro&apos;s (Grainger) move from a monolithic AWS app to microservices on <strong>Kubernetes</strong> on Google Cloud.</li>
          <li>Founded a DevOps Community of Practice at a client, bringing Gitflow and 12-factor practices into daily work.</li>
        </Job>

        <Job
          company="Allstate Insurance"
          location="Northbrook, IL"
          title="DevOps Engineer, Technology Leadership Program"
          dates="2017 · 2019"
        >
          <li>Shipped a production serverless iOS app for cybersecurity and fraud detection on AWS.</li>
          <li>Ran triage as Scrum Master for <strong>20+ developers</strong> across three product lines.</li>
        </Job>
      </Section>

      <Section title="VENTURES">
        <ul className={styles.ventureList}>
          <li><strong>Floeberg</strong> · floeberg.com · Storytelling workspace that takes creators from an idea to research, script, and scenes.</li>
          <li><strong>Kayrage</strong> · kayrage.com · Side project where I try brand systems with AI.</li>
          <li><strong>FindMyFeels</strong> · findmyfeels.com · Find words for what you&apos;re feeling.</li>
        </ul>
      </Section>

      <Section title="EDUCATION">
        <div className={styles.jobHeader}>
          <div>
            <strong>University of Michigan</strong>
            <div className={styles.jobTitle}>B.S.E., Computer Engineering</div>
          </div>
          <div className={styles.jobDates}>2018</div>
        </div>
      </Section>

      <Section title="TECHNICAL SKILLS">
        <ul className={styles.skillsList}>
          <li><strong>Cloud</strong> · Amazon Web Services (AWS), multi-account AWS, Microsoft Azure, Google Cloud Platform (GCP)</li>
          <li><strong>Security and compliance</strong> · Wiz (CNAPP, CSPM), auto-remediation, vulnerability management, Snyk, Trivy, SOC 2, HIPAA</li>
          <li><strong>Platform and IaC</strong> · Kubernetes, AKS, Crossplane, Infrastructure as Code (IaC), Terraform, Terragrunt, Helm, Ansible</li>
          <li><strong>Delivery and operations</strong> · Argo CD, GitHub Actions, Jenkins, Harness CD, Datadog, OpenTelemetry, incident response</li>
          <li><strong>Data, AI, and code</strong> · Databricks, AI agents, Claude API, Python, TypeScript, Bash, Swift</li>
        </ul>
      </Section>

      <div className={styles.downloadSection}>
        <a href="/Daniel_Oh_Resume.pdf" download className={styles.downloadButton}>Download PDF</a>
        <p className={styles.workLine}>
          Available for independent projects.{" "}
          <a href={workUrl("resume")} target="_blank" rel="noopener noreferrer">Work with me</a>
        </p>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </div>
  );
}

function Job({
  company,
  location,
  title,
  dates,
  note,
  children,
}: {
  company: string;
  location: string;
  title: string;
  dates: string;
  /** a quiet line of context under the title, e.g. an acquisition */
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.job}>
      <div className={styles.jobHeader}>
        <div>
          <strong>{company}</strong> · {location}
          <div className={styles.jobTitle}>{title}</div>
        </div>
        <div className={styles.jobDates}>{dates}</div>
      </div>
      {/* after the header, not inside it: on a phone the dates drop under the title, and must not land under the note */}
      {note && <div className={styles.jobNote}>{note}</div>}
      <ul className={styles.jobBullets}>{children}</ul>
    </div>
  );
}
