import { useState } from "react";
import {
  LuCalendar,
  LuHistory,
  LuMapPin,
} from "react-icons/lu";
import { STATUS_LABELS, STATUSES } from "../constants/requestOptions";
import type { RepairRequest, RequestStatus } from "../types/request";
import ProgressSteps from "./ProgressSteps";
import "./TicketHistory.css";

type TicketHistoryProps = {
  requests: RepairRequest[];
  onOpen: (id: string) => void;
  progress?: boolean;
  showRequester?: boolean;
};

type StatusFilter = RequestStatus | "all";

const STATUS_MESSAGES: Record<RequestStatus, string> = {
  pending: "Awaiting review by maintenance staff.",
  progress: "This request is marked in progress.",
  resolved: "This request is marked resolved.",
};

export default function TicketHistory({
  requests,
  onOpen,
  progress = false,
  showRequester = false,
}: TicketHistoryProps) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [order, setOrder] = useState("newest");

  // Filter and sort tickets
  const statusOptions = STATUSES.filter((value) => value !== "resolved");
  const visible = requests
    .filter((request) => {
      const resolved = request.status === "resolved";
      const matchesView = progress ? !resolved : resolved;
      const matchesStatus = status === "all" || request.status === status;

      return matchesView && matchesStatus;
    })
    .sort((a, b) => {
      const difference = Date.parse(b.resolvedAt ?? b.createdAt) - Date.parse(a.resolvedAt ?? a.createdAt);
      return order === "newest" ? difference : -difference;
    });

  return (
    <section
      className={`history-view ${progress ? "progress-view" : "history-only-view"}`}
      aria-label={progress ? "Ticket progress" : "Ticket history"}
    >
      {/* Toolbar */}
      <div className="history-toolbar">
        <div>
          <h2>
            <LuHistory aria-hidden="true" />
            {" "}{progress ? "Track ticket progress" : "Resolved tickets"}
          </h2>
          <p aria-live="polite">
            {visible.length} matching request{visible.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="history-filters">
          {progress && <label>
            Status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusFilter)}
            >
              <option value="all">All statuses</option>
              {statusOptions.map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </label>}

          <label>
            Sort by
            <select value={order} onChange={(event) => setOrder(event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
        </div>
      </div>

      {/* Ticket list */}
      {visible.length === 0 ? (
        <div className="empty-state">
          <h2>No matching tickets</h2>
          <p>
            {progress ? "Try changing your search or filters." : "Only resolved tickets appear here."}
          </p>
        </div>
      ) : (
        visible.map((request) => (
          <article className="history-ticket" key={request.id}>
            <div className="history-heading">
              <div>
                <small>Ticket #{request.id}{showRequester && ` · ${request.fullName}`}</small>
                <h3>{request.title}</h3>
              </div>
              <span className={`status-badge ${request.status}`}>
                {STATUS_LABELS[request.status]}
              </span>
            </div>

            {/* Ticket details */}
            <div className="history-meta">
              <span>
                <LuCalendar /> Submitted {new Date(request.createdAt).toLocaleDateString()}
              </span>
              <span>
                <LuMapPin /> {request.location}
              </span>
              <span className="tag">{request.category}</span>
              <span className={`priority priority-${request.priority.toLowerCase()}`}>
                {request.priority} priority
              </span>
            </div>

            {progress && <ProgressSteps request={request} showTimes={false} />}

            <div className="history-bottom">
              <p>{STATUS_MESSAGES[request.status]}</p>
              <button className="btn-primary" type="button" onClick={() => onOpen(request.id)}>
                {progress ? "View Details" : "View"}
              </button>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
