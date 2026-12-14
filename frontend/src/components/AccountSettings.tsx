import { useContext, useRef, useState, type FormEvent } from "react";
import { LuChevronsUpDown, LuEye, LuEyeOff, LuLogOut, LuSettings, LuX } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import { AccountContext } from "../account";
import { logoutUser, updateProfile } from "../services/api";
import "./NewRequestModal.css";

function validPassword(value: string) {
  return value.length >= 8 && new TextEncoder().encode(value).length <= 72;
}

export default function AccountSettings({ onSaved }: { onSaved?: () => void }) {
  const account = useContext(AccountContext);
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const logoutDialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const valid = validPassword(password);
  const fields = [
    { name: "currentPassword", label: "Current password (required to save)", message: "", ok: false },
    { name: "newPassword", label: "New password (optional)", ok: valid,
      message: !password ? "" : valid ? "Password meets requirements." :
        password.length < 8 ? "Use at least 8 characters." : "Use at most 72 bytes." },
    { name: "confirm", label: "Confirm new password", ok: valid && password === confirm,
      message: !confirm ? "" : password !== confirm ? "Passwords do not match." :
        valid ? "Passwords match." : "Check the new password requirements." },
  ];
  if (!account) return null;
  const { user, setUser } = account;
  const initials = user.full_name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const newPassword = String(data.get("newPassword"));
    if (newPassword && !validPassword(newPassword)) {
      setError("Use at least 8 characters and at most 72 bytes.");
      return;
    }
    if (newPassword !== data.get("confirm")) {
      setError("New passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const updated = await updateProfile({
        full_name: String(data.get("full_name")),
        email: String(data.get("email")),
        currentPassword: String(data.get("currentPassword")),
        newPassword,
      });
      setUser(updated);
      dialog.current?.close();
      setNotice("Changes saved.");
      onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (busy) return;
    setBusy(true);
    try {
      await logoutUser();
      navigate("/login", { replace: true });
    } catch {
      setError("Could not log out. Please retry.");
      setBusy(false);
    }
  }

  return (
    <div className="account-panel">
      <div className="account-controls"
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
        onKeyDown={e => {
          if (e.key === "Escape") {
            setOpen(false);
            trigger.current?.focus();
          }
        }}>
        <button ref={trigger} className="account-trigger" aria-expanded={open}
          onClick={() => { setNotice(""); setOpen(!open); }}>
          <span className="account-avatar" aria-hidden="true">{initials}</span>
          <span className="account-name"><strong>{user.full_name}</strong><small>{user.role}</small></span>
          <LuChevronsUpDown aria-hidden="true" />
        </button>
        {open && (
          <div className="account-options">
            <button disabled={busy} onClick={() => {
              setOpen(false);
              setError("");
              trigger.current?.focus();
              dialog.current?.showModal();
            }}><LuSettings aria-hidden="true" /> Settings</button>
            <button type="button" disabled={busy} onClick={() => {
              setOpen(false);
              setError("");
              trigger.current?.focus();
              logoutDialog.current?.showModal();
            }}><LuLogOut aria-hidden="true" /> Log out</button>
          </div>
        )}
      </div>
      {notice && <small role="status">{notice}</small>}
      <dialog className="modal-box account-dialog" ref={logoutDialog}
        aria-labelledby="logout-heading" aria-describedby="logout-description"
        onCancel={e => { if (busy) e.preventDefault(); }}>
        <div className="modal-head">
          <h2 id="logout-heading">Log out of RepairSense?</h2>
        </div>
        <p id="logout-description">Are you sure you want to log out of your account?</p>
        {error && <p className="error-message" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn-secondary" disabled={busy}
            onClick={() => logoutDialog.current?.close()}>Cancel</button>
          <button type="button" className="btn-primary" disabled={busy} onClick={logout}>
            {busy ? "Logging out..." : "Log out"}
          </button>
        </div>
      </dialog>
      <dialog className="modal-box account-dialog" ref={dialog} aria-labelledby="account-heading"
        onCancel={e => { if (busy) e.preventDefault(); }}
        onClose={() => {
          dialog.current?.querySelector("form")?.reset();
          setVisible(false);
          setPassword("");
          setConfirm("");
        }}>
        <form key={user.full_name + ":" + user.email} onSubmit={save}>
          <div className="modal-head">
            <h2 id="account-heading">Account settings</h2>
            <button type="button" className="modal-close" aria-label="Close" disabled={busy}
              onClick={() => dialog.current?.close()}><LuX /></button>
          </div>
          <label className="field"><span>Full name</span>
            <input required name="full_name" autoComplete="name" defaultValue={user.full_name} maxLength={45} />
          </label>
          <label className="field"><span>Email address</span>
            <input required type="email" name="email" autoComplete="username" defaultValue={user.email} maxLength={255} />
          </label>
          {fields.map(({ name, label, message, ok }) => (
            <div key={name} className="field account-password" data-valid={message ? ok : undefined}>
              <label htmlFor={name}><span>{label}</span></label>
              <div className="password-control">
                <input id={name} name={name} type={visible ? "text" : "password"}
                  required={name === "currentPassword" || (name === "confirm" && !!password)}
                  autoComplete={name === "currentPassword" ? "current-password" : "new-password"}
                  placeholder={name === "currentPassword" ? "Enter current password" :
                    name === "confirm" ? "Confirm your new password" : "Leave blank to keep your password"}
                  aria-describedby={name + "-feedback"} aria-invalid={!!message && !ok}
                  onChange={e => {
                    setError("");
                    if (name === "newPassword") setPassword(e.target.value);
                    if (name === "confirm") setConfirm(e.target.value);
                  }} />
                <button type="button" aria-label={visible ? "Hide all passwords" : "Show all passwords"}
                  onClick={() => setVisible(prev => !prev)}>
                  {visible ? <LuEyeOff aria-hidden="true" /> : <LuEye aria-hidden="true" />}
                </button>
              </div>
              <small id={name + "-feedback"} role="status">{message}</small>
            </div>
          ))}
          {error && <p className="error-message" role="alert">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn-secondary" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
            <button className="btn-primary" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}