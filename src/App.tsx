import Navbar from "./components/navbar";
import "./App.css";

function App() {

  const navigationLinks = [
    { name: "Repair Request", path: "/repair-request" },
    { name: "Track Ticket", path: "/track-ticket" }
  ];

  return (
    <div>
      <Navbar
        systemName="RepairSense"
        subtitle="Campus Maintenance System"
        links={navigationLinks}
      />

      <main>
        <h1>Welcome to RepairSense</h1>
        <p>
          Report and track campus maintenance concerns.
        </p>
      </main>
    </div>
  );
}

export default App;
