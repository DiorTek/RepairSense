import type { IconType } from "react-icons";

type StatCardProps = {
  label: string;
  value: number;
  icon: IconType;
  tone: "total" | "pending" | "progress" | "resolved";
};

function StatCard({ label, value, icon: Icon, tone }: StatCardProps) {
  return (
    <div className="stat">
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className={`stat-icon stat-icon-${tone}`}>
        <Icon aria-hidden="true" />
      </div>
    </div>
  );
}

export default StatCard;