import { FEATURES } from "../../constants/Landing";

function About() {
  return (
    <section id="about" className="lp-section">
      <div className="lp-container">
        <div className="lp-section-head">
          <span className="lp-eyebrow">About</span>
          <h2>Built to make campus repairs simple</h2>
          <p>
            RepairSense is a ticketing system for campus maintenance. Instead
            of word of mouth and scattered messages, every concern becomes a
            clear request that can be prioritized, tracked, and resolved.
          </p>
        </div>

        <div className="lp-feature-grid">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article className="lp-feature" key={feature.title}>
                <div className="lp-feature-icon">
                  <Icon aria-hidden="true" />
                </div>
                <h3>
                  {feature.title}
                  {feature.comingSoon && (
                    <span className="lp-soon">Coming soon</span>
                  )}
                </h3>
                <p>{feature.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default About;