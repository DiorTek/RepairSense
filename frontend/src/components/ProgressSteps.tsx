import { LuCircleCheck, LuClock, LuLoader } from "react-icons/lu";
import { STATUS_LABELS, STATUSES } from "../constants/requestOptions";
import type { RepairRequest } from "../types/request";
import "./TicketHistory.css";

const STEPS = [
  { label: "Submitted", icon: LuCircleCheck },
  { label: STATUS_LABELS.pending, icon: LuClock },
  { label: STATUS_LABELS.progress, icon: LuLoader },
  { label: STATUS_LABELS.resolved, icon: LuCircleCheck },
];

const dateTime = new Intl.DateTimeFormat("en-PH", {
  day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
});

export default function ProgressSteps({ request, showTimes }: { request: RepairRequest; showTimes: boolean }) {
  const { status, createdAt, pendingAt, progressAt, resolvedAt } = request;
  const times = [createdAt, pendingAt, progressAt, resolvedAt];
  // Submitted comes before the first ticket status.
  const currentStep = STATUSES.indexOf(status) + 1;

  return (
    <ol className="history-steps" aria-label="Current request progress">
      {STEPS.map(({ label, icon: Icon }, index) => {
        const isCurrent = index === currentStep;
        const time = times[index];
        const isComplete = index < currentStep && (!showTimes || !!time);

        return (
          <li
            key={label}
            className={isCurrent ? "current" : isComplete ? "done" : ""}
            aria-current={isCurrent ? "step" : undefined}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
            {showTimes && (time ? (
              <time dateTime={time}>{dateTime.format(new Date(time))}</time>
            ) : <small>Not recorded</small>)}
          </li>
        );
      })}
    </ol>
  );
}
