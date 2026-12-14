import { Link } from "react-router-dom";

function CallToAction({ destination }: { destination?: string }) {
  return (
    <section className="lp-cta">
      <div className="lp-container">
        <h2>Ready to report a repair concern?</h2>
        <p>
          Open the dashboard to submit a request or check the status of an
          existing one.
        </p>
        {destination && (
          <Link to={destination} className="lp-btn lp-btn-sand">
            {destination === "/signup" ? "Get Started" : "Go to Dashboard"}
          </Link>
        )}
      </div>
    </section>
  );
}

export default CallToAction;
