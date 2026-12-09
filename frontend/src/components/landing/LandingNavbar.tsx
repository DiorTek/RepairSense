import { Link } from "react-router-dom";
import logo from "../../assets/RepairSenseLogo_RemovedBackground.png";
import { NAV_LINKS } from "../../constants/Landing";

function LandingNavbar() {
  return (
    <header className="lp-nav">
      <div className="lp-container lp-nav-inner">
        <a href="#top" className="lp-brand">
          <img src={logo} alt="RepairSense logo" width={40} height={40} />
          <span>
            Repair<span className="lp-brand-accent">Sense</span>
          </span>
        </a>

        <nav className="lp-nav-links" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <Link to="/dashboard" className="lp-btn lp-btn-primary">
          Get Started
        </Link>
      </div>
    </header>
  );
}

export default LandingNavbar;