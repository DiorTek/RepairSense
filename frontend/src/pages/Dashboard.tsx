
import { useEffect, useState } from "react";
import {
  LuCircleCheck,
  LuClock,
  LuLayoutGrid,
  LuLoader,
  LuPlus,
} from "react-icons/lu";

import EmptyState from "../components/EmptyState";
import NewRequestModal from "../components/NewRequestModal";
import RequestCard from "../components/RequestCard";
import RequestDetailModal from "../components/RequestDetailModal";
import SearchBar from "../components/Searchbar";
import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";

import {
  getRequests,
  createRequest,
  deleteRequest,
} from "../services/api";

import type {
  NavFilter,
  NewRequestInput,
  RepairRequest,
  RequestStatus,
} from "../types/request";

import "./Dashboard.css";

// Temporary existing database user for local testing.
// Replace with authenticated user after implementing login.
const CURRENT_USER_ID = "1";

function Dashboard() {
  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [filter, setFilter] = useState<NavFilter>("all");
  const [query, setQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Load tickets from MySQL through the backend API
  useEffect(() => {
    async function loadRequests() {
      try {
        setLoading(true);
        setError("");

        const data = await getRequests();

        setRequests(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load requests."
        );
      } finally {
        setLoading(false);
      }
    }

    loadRequests();
  }, []);

  const selectedRequest =
    requests.find((r) => r.id === selectedId) ?? null;

  const countByStatus = (status: RequestStatus) =>
    requests.filter((r) => r.status === status).length;

  const counts = {
    all: requests.length,
    pending: countByStatus("pending"),
    progress: countByStatus("progress"),
    resolved: countByStatus("resolved"),
  };

  const visibleRequests = requests.filter((r) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "history"
        ? r.status === "resolved"
        : r.status === filter);

    const text = `${r.title} ${r.location}`.toLowerCase();

    return (
      matchesFilter &&
      text.includes(query.trim().toLowerCase())
    );
  });

  // Save a new request to MySQL
  async function handleAddRequest(input: NewRequestInput) {
    if (saving) return;

    try {
      setSaving(true);
      setError("");

      const newRequest = await createRequest(
        input,
        CURRENT_USER_ID
      );

      setRequests((prev) => [newRequest, ...prev]);

      setIsModalOpen(false);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not create request.";

      setError(message);
      window.alert(message);
    } finally {
      setSaving(false);
    }
  }

  // Delete a request from MySQL
  async function handleDelete(id: string) {
    if (!window.confirm("Delete this request?")) return;

    try {
      setError("");

      await deleteRequest(id);

      setRequests((prev) =>
        prev.filter((r) => r.id !== id)
      );

      setSelectedId((current) =>
        current === id ? null : current
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not delete request.";

      setError(message);
      window.alert(message);
    }
  }

  return (
    <div className="app">
      <Sidebar
        activeFilter={filter}
        counts={counts}
        onFilterChange={setFilter}
      />

      <main className="main">
        <header className="page-head">
          <div>
            <h1>Requests</h1>
            <p>Report and track repair concerns</p>
          </div>

          <button
            className="btn-primary"
            type="button"
            onClick={() => setIsModalOpen(true)}
          >
            <LuPlus aria-hidden="true" />
            New Request
          </button>
        </header>

        <section className="stats">
          <StatCard
            label="Total"
            value={counts.all}
            icon={LuLayoutGrid}
            tone="total"
          />

          <StatCard
            label="Pending"
            value={counts.pending}
            icon={LuClock}
            tone="pending"
          />

          <StatCard
            label="In Progress"
            value={counts.progress}
            icon={LuLoader}
            tone="progress"
          />

          <StatCard
            label="Resolved"
            value={counts.resolved}
            icon={LuCircleCheck}
            tone="resolved"
          />
        </section>

        <SearchBar
          value={query}
          onChange={setQuery}
        />

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p>Loading requests from database...</p>
        ) : visibleRequests.length > 0 ? (
          <section className="grid">
            {visibleRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                onOpen={setSelectedId}
                onDelete={handleDelete}
              />
            ))}
          </section>
        ) : (
          <EmptyState hasRequests={requests.length > 0} />
        )}
      </main>

      {isModalOpen && (
        <NewRequestModal
          onClose={() => {
            if (!saving) setIsModalOpen(false);
          }}
          onSubmit={handleAddRequest}
        />
      )}

      {selectedRequest && (
        <RequestDetailModal
          request={selectedRequest}
          onClose={() => setSelectedId(null)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

export default Dashboard;
