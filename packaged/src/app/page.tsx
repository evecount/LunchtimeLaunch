import Link from 'next/link';
import { RefundNote } from '@/components/RefundNote';

export default function HomePage() {
  return (
    <main className="shell">
      <div className="topbar">
        <span className="brand">LunchtimeLaunch</span>
        <span className="price">US$9 one-time</span>
      </div>

      <section className="hero card">
        <h1>A truthful Lean Canvas before lunch is over.</h1>
        <p className="lead">
          Answer a short founder intake. See a free Problem and Customer Segments preview.
          Pay once for a structured nine-block Lean Canvas PDF, Markdown export, and three
          concrete validation actions.
        </p>
        <p>
          <Link className="btn" href="/questionnaire">
            Start the intake
          </Link>
        </p>
      </section>

      <section className="grid-3">
        <article className="card">
          <h2>1. Intake</h2>
          <p className="muted">
            Write the problem, customer, solution, and the assumptions you already hold.
            No AI runs while you type.
          </p>
        </article>
        <article className="card">
          <h2>2. Free preview</h2>
          <p className="muted">
            We format your Problem and Customer Segments exactly from your answers.
            Nothing is researched or invented.
          </p>
        </article>
        <article className="card">
          <h2>3. Paid canvas</h2>
          <p className="muted">
            After verified payment, one structured generation produces the downloadable
            Lean Canvas and next actions.
          </p>
        </article>
      </section>

      <section className="card">
        <h2>What this tool will not do</h2>
        <p className="muted">
          It will not invent market sizes, competitor reviews, financial rates, startup-cost
          figures, or a logo. Estimates stay labelled as your working assumptions to validate.
        </p>
        <RefundNote />
      </section>
    </main>
  );
}
