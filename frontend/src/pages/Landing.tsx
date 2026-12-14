import { useEffect, useState } from "react";
import { getMe, ApiError } from "../services/api";
import About from "../components/landing/About";
import CallToAction from "../components/landing/CallToAction";
import Contact from "../components/landing/Contact";
import Hero from "../components/landing/Hero";
import HowItWorks from "../components/landing/HowItWorks";
import LandingFooter from "../components/landing/LandingFooter";
import LandingNavbar from "../components/landing/LandingNavbar";
import "./Landing.css";

function Landing() {
  const [destination, setDestination] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getMe().then(user => {
      if (active) setDestination(user.role.toLowerCase() === "admin" ? "/admin" : "/dashboard");
    }).catch(error => {
      if (!active) return;
      if (error instanceof ApiError && error.status === 401) setDestination("/signup");
      else setFailed(true);
    });
    return () => { active = false; };
  }, []);

  return (
    <div id="top" className="lp">
      <LandingNavbar signedIn={destination ? destination !== "/signup" : undefined}
        onLogout={() => setDestination("/signup")} />
      {failed && <p className="lp-container" role="alert">
        Could not check your session. <button onClick={() => window.location.reload()}>Retry</button>
      </p>}
      <main>
        <Hero destination={destination} />
        <About />
        <HowItWorks />
        <CallToAction destination={destination} />
        <Contact />
      </main>
      <LandingFooter />
    </div>
  );
}

export default Landing;
