import About from "../components/landing/About";
import CallToAction from "../components/landing/CallToAction";
import Contact from "../components/landing/Contact";
import Hero from "../components/landing/Hero";
import HowItWorks from "../components/landing/HowItWorks";
import LandingFooter from "../components/landing/LandingFooter";
import LandingNavbar from "../components/landing/LandingNavbar";
import "./Landing.css";

function Landing() {
  return (
    <div id="top" className="lp">
      <LandingNavbar />
      <main>
        <Hero />
        <About />
        <HowItWorks />
        <CallToAction />
        <Contact />
      </main>
      <LandingFooter />
    </div>
  );
}

export default Landing;