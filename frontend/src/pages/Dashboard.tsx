
import { useState } from "react";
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
import TicketHistory from "../components/TicketHistory";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type {
  NavFilter,
  NewRequestInput,
  RepairRequest,
  RequestStatus,
} from "../types/request";
import "./Dashboard.css";

function Dashboard() {
  // Temporarily save requests in browser localStorage.
  // This will eventually be replaced with backend API calls.
  const [requests, setRequests] = useLocalStorage<RepairRequest[]>(
    "repairsense:requests",
    [],
  );

  const [filter, setFilter] = useState<NavFilter>("all");
  const [query, setQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openInEditMode, setOpenInEditMode] = useState(false);

  // Always get the latest selected request from the list.
  const selectedRequest =
    requests.find((r) => r.id === selectedId) ?? null;

  // Count requests by status.
  const countByStatus = (status: RequestStatus) =>
    requests.filter((r) => r.status === status).length;

  const counts = {
    all: requests.length,
    pending: countByStatus("pending"),
    progress: countByStatus("progress"),
    resolved: countByStatus("resolved"),
  };

  // Filter and search requests.
  const visibleRequests = requests.filter((r) => {
    const matchesFilter =
      filter === "all" ||
      filter === "ticket-progress" ||
      filter === "history";
  
    const text = `${r.title} ${r.location}`.toLowerCase();
  
    return matchesFilter && text.includes(query.trim().toLowerCase());
  });


  // Add a new maintenance request.
  function handleAddRequest(input: NewRequestInput) {
    const newRequest: RepairRequest = {
      ...input,
      id: crypto.randomUUID(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    setRequests((prev) => [newRequest, ...prev]);
    setIsModalOpen(false);
  }

  // Delete a maintenance request.
  function handleDelete(id: string) {
    if (!window.confirm("Delete this request?")) return;

    setRequests((prev) => prev.filter((r) => r.id !== id));

    // Close the detail window if the deleted request was open.
    setSelectedId((current) => (current === id ? null : current));
    setOpenInEditMode(false);
  }

  // Update an existing maintenance request.
  function handleUpdateRequest(
    id: string,
    updates: Partial<RepairRequest>,
  ) {
    setRequests((prev) =>
      prev.map((request) =>
        request.id === id
          ? { ...request, ...updates }
          : request,
      ),
    );
  }

  // Open a request directly in edit mode.
  function handleEditRequest(id: string) {
    setSelectedId(id);
    setOpenInEditMode(true);
  }

  // Close the request details modal.
  function handleCloseDetails() {
    setSelectedId(null);
    setOpenInEditMode(false);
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

        <SearchBar value={query} onChange={setQuery} />
        
      {filter === "ticket-progress" ? (
        <TicketHistory
          key="progress"
          progress
          requests={visibleRequests}
          onOpen={(id) => {
            setSelectedId(id);
            setOpenInEditMode(false);
          }}
        />
      ) : filter === "history" ? (
        <TicketHistory
          key="history"
          requests={visibleRequests}
          onOpen={(id) => {
            setSelectedId(id);
            setOpenInEditMode(false);
          }}
        />
      ) : visibleRequests.length > 0 ? (
        <section className="grid">
          {visibleRequests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              onOpen={(id) => {
                setSelectedId(id);
                setOpenInEditMode(false);
              }}
              onEdit={handleEditRequest}
              onDelete={handleDelete}
            />
          ))}
        </section>
      ) : (
  <EmptyState hasRequests={requests.length > 0} />
)}
      </main>

      {/* New Request Modal */}
      {isModalOpen && (
        <NewRequestModal
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAddRequest}
        />
      )}

      {/* Request Details and Edit Modal */}
      {selectedRequest && (
        <RequestDetailModal
          request={selectedRequest}
          startInEditMode={openInEditMode}
          onClose={handleCloseDetails}
          onDelete={handleDelete}
          onUpdate={handleUpdateRequest}
        />
      )}
    </div>
  );
}

export default Dashboard;
