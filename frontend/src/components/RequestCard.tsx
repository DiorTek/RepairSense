import { LuImageOff, LuMapPin, LuTrash2 } from "react-icons/lu";
import { STATUS_LABELS } from "../constants/requestOptions";
import type { RepairRequest } from "../types/request";
import "./RequestCard.css";

type RequestCardProps = {
  request: RepairRequest;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
};

function RequestCard({ request, onOpen, onDelete }: RequestCardProps) {
  return (
    <article
      className="card"
      tabIndex={0}
      onClick={() => onOpen(request.id)}
      onKeyDown={(e) => {
        // Only react when the card itself is focused, not the delete button inside it
        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpen(request.id);
        }
      }}
    >
      <div className="thumb">
        {request.photo ? (
          <img src={request.photo} alt={`Evidence for ${request.title}`} />
        ) : (
          <span className="thumb-icon" title="No photo attached">
            <LuImageOff aria-label="No photo attached" />
          </span>
        )}
      </div>

      <div className="body">
        <div className="meta">
          <span className="tag">{request.category}</span>
          <span className={`priority priority-${request.priority.toLowerCase()}`}>
            {request.priority}
          </span>
        </div>

        <h3 className="title">{request.title}</h3>
        <p className="role">
          {request.fullName} · {request.role} · {request.department}
        </p>
        <p className="location">
          <LuMapPin aria-hidden="true" />
          {request.location}
        </p>
        {request.description && <p className="desc">{request.description}</p>}

        <div className="foot">
          <span className={`status-badge ${request.status}`}>
            {STATUS_LABELS[request.status]}
          </span>

          <button
            className="icon-btn"
            type="button"
            aria-label="Delete request"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(request.id);
            }}
          >
            <LuTrash2 aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default RequestCard;