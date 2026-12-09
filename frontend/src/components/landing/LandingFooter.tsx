import logo from "../../assets/RepairSenseLogo_RemovedBackground.png";

function LandingFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-container lp-footer-inner">
        <div className="lp-footer-brand">
          <img src={logo} alt="" width={28} height={28} />
          <span>RepairSense · Campus Maintenance System</span>
        </div>
        <small>© {new Date().getFullYear()} RepairSense. All rights reserved.</small>
      </div>
    </footer>
  );
}

export default LandingFooter;