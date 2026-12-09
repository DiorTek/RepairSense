import { LuWrench } from "react-icons/lu";

type EmptyStateProps = {
  hasRequests: boolean;
};

function EmptyState({ hasRequests }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-ico">
        <LuWrench aria-hidden="true" />
      </div>
      {hasRequests ? (
        <>
          <h2>No matching requests</h2>
          <p>Try a different search or pick another filter.</p>
        </>
      ) : (
        <>
          <h2>No requests yet</h2>
          <p>Click “New Request” to report your first repair concern.</p>
        </>
      )}
    </div>
  );
}

export default EmptyState;