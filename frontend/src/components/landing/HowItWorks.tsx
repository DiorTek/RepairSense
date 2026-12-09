import { STEPS } from "../../constants/Landing";

function HowItWorks() {
  return (
    <section id="how-it-works" className="lp-section lp-section-mist">
      <div className="lp-container">
        <div className="lp-section-head">
          <span className="lp-eyebrow">Get Started</span>
          <h2>How it works</h2>
          <p>Reporting a repair concern is quick, and no account is needed.</p>
        </div>

        <ol className="lp-steps">
          {STEPS.map((step, index) => (
            <li className="lp-step" key={step.title}>
              <div className="lp-step-num">{index + 1}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorks;