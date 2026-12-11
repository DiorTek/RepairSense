import { useEffect } from "react";
import {
  LuCalendar,
  LuImageOff,
  LuMapPin,
  LuTrash2,
  LuUser,
  LuX,
} from "react-icons/lu";
import { STATUS_LABELS } from "../constants/requestOptions";
import type { RepairRequest } from "../types/request";
import "./RequestDetailModal.css";

type RequestDetailModalProps = {
  request: RepairRequest;
  onClose: () => void;
  onDelete?: (id: string) => void;
};

function RequestDetailModal({
  request,
  onClose,
  onDelete,
}: RequestDetailModalProps) {
  // Close on Escape and lock page scroll while open
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.classList.add("no-scroll");

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("no-scroll");
    };
  }, [onClose]);

  const submittedAt = new Date(request.createdAt).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="detail-overlay" onClick={onClose}>
      <section
        className="detail-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="detail-close"
          onClick={onClose}
          aria-label="Close details"
        >
          <LuX aria-hidden="true" />
        </button>

        <div className="detail-photo">
          {request.photo ? (
            <img src={request.photo} alt={`Evidence for ${request.title}`} />
          ) : (
            <div className="detail-photo-empty">
              <LuImageOff aria-hidden="true" />
              <span>No photo attached</span>
            </div>
          )}
        </div>

        <div className="detail-body">
          <div className="detail-meta">
            <span className="tag">{request.category}</span>
            <span className={`priority priority-${request.priority.toLowerCase()}`}>
              {request.priority} priority
            </span>
          </div>

          <h2 id="detail-title" className="detail-title">
            {request.title}
          </h2>

          <ul className="detail-list">
            <li>
              <LuUser aria-hidden="true" />
              {request.fullName} · {request.role} · {request.department}
            </li>
            <li>
              <LuMapPin aria-hidden="true" />
              {request.location}
            </li>
            <li>
              <LuCalendar aria-hidden="true" />
              Submitted {submittedAt}
            </li>
          </ul>

          <h3 className="detail-section-title">Description</h3>
          <p className="detail-desc">
            {request.description || "No description provided."}
          </p>

          <div className="detail-foot">
            <span className={`status-badge ${request.status}`}>
              {STATUS_LABELS[request.status]}
            </span>

            {onDelete && <button
              type="button"
              className="btn-danger"
              onClick={() => onDelete(request.id)}
            >
              <LuTrash2 aria-hidden="true" />
              Delete
            </button>}
          </div>
        </div>
      </section>
    </div>
  );
}

export default RequestDetailModal;