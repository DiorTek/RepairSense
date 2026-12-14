import { useState, type RefObject } from "react";
import { logoutUser } from "../services/api";
import "./NewRequestModal.css";
import "./Sidebar.css";

type Props = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onLogout: () => void;
};

export default function LogoutDialog({ dialogRef, onLogout }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    if (busy) return;
    setBusy(true);
    try {
      await logoutUser();
      dialogRef.current?.close();
      onLogout();
    } catch {
      setError("Could not log out. Please retry.");
      setBusy(false);
    }
  }

  return (
    <dialog className="modal-box account-dialog" ref={dialogRef}
      aria-labelledby="logout-heading" aria-describedby="logout-description"
      onClose={() => setError("")}
      onCancel={e => { if (busy) e.preventDefault(); }}>
      <div className="modal-head">
        <h2 id="logout-heading">Log out of RepairSense?</h2>
      </div>
      <p id="logout-description">Do you want to log out?</p>
      {error && <p className="error-message" role="alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="btn-secondary" disabled={busy}
          onClick={() => dialogRef.current?.close()}>Cancel</button>
        <button type="button" className="btn-primary" disabled={busy} onClick={logout}>
          {busy ? "Logging out..." : "Log out"}
        </button>
      </div>
    </dialog>
  );
}
