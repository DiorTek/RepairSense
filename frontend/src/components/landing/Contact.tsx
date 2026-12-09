import { LuMail } from "react-icons/lu";
import { CONTACT_EMAIL } from "../../constants/Landing";

function Contact() {
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    "RepairSense inquiry",
  )}`;

  return (
    <section id="contact" className="lp-section">
      <div className="lp-container">
        <div className="lp-contact">
          <span className="lp-eyebrow">Contact</span>
          <h2>Get in touch</h2>
          <p>
            Have a question or feedback about RepairSense? Send us an email and
            we’ll get back to you.
          </p>
          <a href={mailto} className="lp-btn lp-btn-primary">
            <LuMail aria-hidden="true" />
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </section>
  );
}

export default Contact;