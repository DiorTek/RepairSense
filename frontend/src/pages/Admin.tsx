import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowLeft, LuTrash2 } from "react-icons/lu";
import AccountSettings from "../components/AccountSettings";
import logo from "../assets/RepairSenseLogo_RemovedBackground.png";
import RequestDetailModal from "../components/RequestDetailModal";
import TicketHistory from "../components/TicketHistory";
import { DEPARTMENTS, STATUSES, STATUS_LABELS } from "../constants/requestOptions";
import {
  deleteRequest,
  deleteUser,
  getHistory,
  getRequests,
  getUsers,
  updateRequestStatus,
  updateUser,
} from "../services/api";
import type {
  AdminUser,
  HistoryEntry,
  RepairRequest,
  RequestStatus,
} from "../types/request";
import "./Dashboard.css";
import "../components/Sidebar.css";
import "./Admin.css";

const priorityRank = { High: 0, Medium: 1, Low: 2 };

const sections = [
  "All Requests",
  "Ticket Progress",
  "Ticket History",
  "User Management",
  "Roles & Permissions",
  "Activity Logs",
] as const;
type Section = (typeof sections)[number];

const USER_ROLES = ["Student", "Faculty", "admin"];

export default function Admin() {

  const [section, setSection] = useState<Section>("All Requests");
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<RequestStatus | "all">("all");

  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  
  const [pendingStatusChange, setPendingStatusChange] = useState<{
  request: RepairRequest;
  status: RequestStatus;
} | null>(null);

const [statusRemarks, setStatusRemarks] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAll() {
    try {
      setLoading(true);
      setError("");
      const [r, u, h] = await Promise.all([getRequests(), getUsers(), getHistory()]);
      setRequests(r);
      setUsers(u);
      setHistory(h);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function handleStatusChange(r: RepairRequest, status: RequestStatus) {
  if (status === r.status) return;

  setStatusRemarks("");
  setPendingStatusChange({
    request: r,
    status,
  });
}

async function confirmStatusChange() {
  if (!pendingStatusChange) return;

  const { request, status } = pendingStatusChange;

  try {
    setError("");

    const updated = await updateRequestStatus(
      request.id,
      status,
      statusRemarks
    );

    setRequests((prev) =>
      prev.map((x) => (x.id === request.id ? updated : x))
    );

    setHistory(await getHistory());

    setPendingStatusChange(null);
    setStatusRemarks("");
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Could not update status."
    );
  }
}

  async function handleDeleteRequest(id: string) {
    try {
      setError("");
      await deleteRequest(id);
      setRequests((prev) => prev.filter((x) => x.id !== id));
      setDetailId(null);
      setHistory(await getHistory());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete request.");
    }
  }

  async function handleSaveUser(e: React.FormEvent) {
    e.preventDefault();
    if (!editingUser) return;

    try {
      setError("");
      await updateUser(editingUser.user_id, {
        full_name: editingUser.full_name,
        role: editingUser.role,
        department: editingUser.department,
      });
      setUsers((prev) =>
        prev.map((u) => (u.user_id === editingUser.user_id ? editingUser : u)),
      );
      setEditingUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save user.");
    }
  }

  async function handleDeleteUser() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError("");

    try {
      setError("");
      await deleteUser(deleteTarget.user_id);
      setUsers((prev) => prev.filter((x) => x.user_id !== deleteTarget.user_id));
      deleteDialog.current?.close();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Could not delete user.");
    } finally {
      setDeleting(false);
    }
  }

  const count = (s: RequestStatus) => requests.filter((r) => r.status === s).length;

  const progressView = section === "Ticket Progress";
  const ticketView = progressView || section === "All Requests" || section === "Ticket History";

  const userSearch = query.trim().toLowerCase();
  const visibleUsers = userSearch
    ? users.filter((user) =>
        [user.full_name, user.email, user.role, user.department].some((field) =>
          field?.toLowerCase().includes(userSearch)
        )
      )
    : users;

  const sectionRequests = progressView
    ? requests
        .filter(r => r.status !== "resolved")
        .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])
    : requests;
  const visible = sectionRequests.filter((r) => {
    if (progressView && stage !== "all" && r.status !== stage) return false;
    if (section === "All Requests" && r.status !== "pending") return false;

    const text = `${r.title} ${r.fullName} ${r.location} ${r.id}`.toLowerCase();
    return text.includes(query.toLowerCase());
  });

  const detail = requests.find((r) => r.id === detailId) ?? null;

  return (
    <div className="app rs-admin">
      <aside className="sidebar">
        <Link className="brand" to="/">
          <div className="brand-icon">
            <img src={logo} alt="" width={36} />
          </div>
          <div className="brand-text">
            <strong>
              Repair<span>Sense</span>
            </strong>
            <small>Administration</small>
          </div>
        </Link>

        <nav className="nav">
          {sections.map((s) => (
            <button
              key={s}
              className={`nav-item ${section === s ? "active" : ""}`}
              onClick={() => {
                setSection(s);
                setStage("all");
                setQuery("");
              }}
            >
              {s}
            </button>
          ))}
        </nav>

        <Link className="dashboard-switch" to="/dashboard">
          <LuArrowLeft size={17} aria-hidden="true" />
          User dashboard
        </Link>
        <AccountSettings onSaved={loadAll} />
      </aside>

      <main className="main">
        <header className="page-head">
          <div>
            <h1>{section}</h1>
            <p>Manage campus maintenance requests and administrative records.</p>
          </div>
        </header>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        {loading && <p>Loading from database...</p>}

        {!loading && section === "All Requests" && (
          <section className="stats">
            <div className="stat"><span>Total Requests</span><strong>{requests.length}</strong></div>
            <div className="stat"><span>Pending</span><strong>{count("pending")}</strong></div>
            <div className="stat"><span>In Progress</span><strong>{count("progress")}</strong></div>
            <div className="stat"><span>Resolved</span><strong>{count("resolved")}</strong></div> 
          </section>
        )}

        {!loading && ticketView && (
          <section className="admin-panel">
            {section !== "Ticket History" && <h2>{section}</h2>}
            {progressView && (
              <div className="admin-stage-filters" role="group" aria-label="Filter by status">
                <button type="button" aria-pressed={stage === "all"} onClick={() => setStage("all")}>
                  All ({sectionRequests.length})
                </button>
                {STATUSES.filter(status => status !== "resolved").map(status => (
                  <button key={status} type="button" aria-pressed={stage === status}
                    onClick={() => setStage(status)}>
                    {STATUS_LABELS[status]} ({count(status)})
                  </button>
                ))}
              </div>
            )}
            <input
              className="admin-search"
              aria-label="Search requests"
              placeholder="Search requests..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            {section === "Ticket History" ? (
              <TicketHistory requests={visible} onOpen={setDetailId} showRequester />
            ) : (
            <div className="admin-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Ticket / Issue</th>
                    <th>Requester</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => (
                    <tr key={r.id} className={progressView && r.priority === "High" ? "admin-urgent" : undefined}>
                      <td>
                        <strong>{r.title}</strong>
                        <small>#{r.id} · {r.location}</small>
                      </td>
                      <td>{r.fullName}</td>
                      <td>
                        {progressView ? (
                          <span className={`priority priority-${r.priority.toLowerCase()}`}>{r.priority}</span>
                        ) : r.priority}
                      </td>
                      <td>
                        {section === "All Requests" ? (
                          <span className="status-badge pending">{STATUS_LABELS.pending}</span>
                        ) : (
                          <select
                            className="admin-status-select"
                            aria-label={`Status for ${r.title}`}
                            value={r.status}
                            onChange={(e) => handleStatusChange(r, e.target.value as RequestStatus)}
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                            ))}
                          </select>
                        )}
                        {progressView && (
                          <ol className="admin-stages" aria-label="Ticket progress">
                            {STATUSES.map(status => (
                              <li key={status} aria-current={status === r.status ? "step" : undefined}>
                                {STATUS_LABELS[status]}
                              </li>
                            ))}
                          </ol>
                        )}
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button onClick={() => setDetailId(r.id)}>View</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!visible.length && (
                <p className="admin-empty" role="status">
                  {section === "All Requests"
                    ? "No pending requests found."
                    : "No tickets match these filters."}
                </p>
              )}
            </div>
            )}
          </section>
        )}

        {!loading && section === "User Management" && (
          <section className="admin-panel">
            <h2><label htmlFor="admin-user-search">User</label></h2>
            <input
              id="admin-user-search"
              type="search"
              className="admin-search"
              aria-label="Search users by name, email, role or department"
              placeholder="Search by name, email, role or department"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            <div className="admin-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Tickets</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleUsers.map((u) => (
                    <tr key={u.user_id}>
                      <td>{u.full_name}</td>
                      <td>{u.email || "—"}</td>
                      <td>{u.role}</td>
                      <td>{u.department}</td>
                      <td>{u.tickets}</td>
                      <td>
                        <div className="admin-actions">
                          <button onClick={() => setEditingUser({ ...u })}>Edit</button>
                          <button className="danger" aria-haspopup="dialog" onClick={() => {
                            setDeleteTarget(u);
                            setDeleteError("");
                            deleteDialog.current?.showModal();
                          }}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!visibleUsers.length && (
                <p className="admin-empty" role="status">
                  {users.length ? "No matching users found." : "No users yet."}
                </p>
              )}
            </div>
          </section>
        )}

        {!loading && section === "Roles & Permissions" && (
          <section className="admin-panel">
            <h2>Roles</h2>
            <p>These rules are enforced by the server.</p>
            <div className="admin-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>What they can do</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Student / Faculty</td>
                    <td>Submit requests, view their own requests, edit or delete their own pending requests.</td>
                  </tr>
                  <tr>
                    <td>admin</td>
                    <td>View all requests, change ticket status, delete requests, manage users, view the activity log.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {!loading && section === "Activity Logs" && (
          <section className="admin-panel">
            <h2>Activity Logs</h2>
            {history.map((h) => (
              <div className="admin-log" key={h.history_id}>
                <strong>
                  #{h.ticket_id} {h.title ?? "(deleted ticket)"}:{" "}
                  {h.old_status ? `${h.old_status} → ${h.new_status}` : h.new_status}
                  {h.remarks ? ` · ${h.remarks}` : ""}
                </strong>
                <small>
                  {h.changed_by} · {new Date(h.created_at).toLocaleString()}
                </small>
              </div>
            ))}
            {!history.length && <p>No activity yet.</p>}
          </section>
        )}
      </main>

      {detail && (
        <RequestDetailModal
          key={detail.id}
          request={detail}
          startInEditMode={false}
          onClose={() => setDetailId(null)}
          onDelete={handleDeleteRequest}
        />
      )}

      <dialog className="admin-delete-dialog" ref={deleteDialog}
        aria-labelledby="delete-user-title" aria-describedby="delete-user-account delete-user-warning"
        onCancel={event => { if (deleting) event.preventDefault(); }}
        onClose={() => setDeleteTarget(null)}>
        <h2 id="delete-user-title"><LuTrash2 aria-hidden="true" /> Delete user?</h2>
        <div id="delete-user-account">
          <strong>{deleteTarget?.full_name}</strong>
          <span>{deleteTarget?.email || `User #${deleteTarget?.user_id}`}</span>
        </div>
        <p id="delete-user-warning">This will permanently delete the account. You can’t undo this action.</p>
        {deleteError && <p role="alert">{deleteError}</p>}
        <div className="admin-status-actions">
          <button type="button" className="admin-status-cancel" disabled={deleting}
            onClick={() => deleteDialog.current?.close()}>Cancel</button>
          <button type="button" className="admin-delete-confirm" disabled={deleting}
            onClick={handleDeleteUser}>{deleting ? "Deleting…" : "Delete user"}</button>
        </div>
      </dialog>

      {editingUser && (
        <div className="admin-overlay">
          <form className="admin-editor" onSubmit={handleSaveUser} role="dialog" aria-modal="true" aria-label="User editor">
            <h2>Edit user</h2>

            <label>
              Name
              <input
                required
                value={editingUser.full_name}
                onChange={(e) => setEditingUser({ ...editingUser, full_name: e.target.value })}
              />
            </label>

            <label>
              Role
              <select
                value={editingUser.role}
                onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
              >
                {USER_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>

            <label>
              Department
              <select
                value={editingUser.department}
                onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </label>

            <div className="admin-actions">
              <button type="button" onClick={() => setEditingUser(null)}>Cancel</button>
              <button className="btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
      )}

{/* CHANGE STATUS MODAL */}
{pendingStatusChange && (
  <div className="admin-status-overlay">
    <form
      className="admin-status-modal"
      onSubmit={(e) => {
        e.preventDefault();
        confirmStatusChange();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
    >
      <h2 id="status-modal-title">Change Request Status</h2>

      <p>You are changing the status of:</p>

      <strong>{pendingStatusChange.request.title}</strong>

      <div className="admin-status-info">
        <span>New Status</span>
        <strong>
          {STATUS_LABELS[pendingStatusChange.status]}
        </strong>
      </div>

      <label htmlFor="status-remarks">
        Remarks <span>(Optional)</span>
      </label>

      <textarea
        id="status-remarks"
        value={statusRemarks}
        onChange={(e) => setStatusRemarks(e.target.value)}
        placeholder="Add a short explanation of the status change..."
        rows={4}
      />

      <div className="admin-status-actions">
        <button
          type="button"
          className="admin-status-cancel"
          onClick={() => {
            setPendingStatusChange(null);
            setStatusRemarks("");
          }}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="admin-status-confirm"
        >
          Confirm Change
        </button>
      </div>
    </form>
  </div>
)}
	
    </div>
  );
}
