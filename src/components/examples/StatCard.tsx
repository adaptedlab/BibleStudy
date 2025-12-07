import { StatCard } from "../StatCard";
import { Bell } from "lucide-react";

export default function StatCardExample() {
  return (
    <div className="p-6 max-w-sm">
      <StatCard
        title="Total Announcements"
        value={24}
        icon={Bell}
        description="3 new this week"
      />
    </div>
  );
}
