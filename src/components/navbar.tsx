
import "./navbar.css";

type NavbarProps = {
  systemName: string;
  subtitle: string;
  links: {
    name: string;
    path: string;
  }[];
};

function Navbar({ systemName, subtitle, links }: NavbarProps) {
  return (
    <nav className="navbar">

      <div className="navbar-brand">
        <div className="logo">
          🔧
        </div>

        <div className="brand-text">
          <h2>{systemName}</h2>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="navbar-links">
        {links.map((link, index) => (
          <a href={link.path} key={index}>
            {link.name}
          </a>
        ))}
      </div>

    </nav>
  );
}

export default Navbar;
