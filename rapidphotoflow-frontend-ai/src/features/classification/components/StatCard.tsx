import { cn } from "@/lib/utils";
import type { StatCardProps } from "../model/component/classification-component.types";

export function StatCard({
  label,
  value,
  icon,
  color,
}: StatCardProps) {
  const colors = {
    gray: "bg-gray-50 text-gray-600 border-gray-200",
    green: "bg-green-50 text-green-600 border-green-200",
    blue: "bg-blue-50 text-blue-600 border-blue-200",
    yellow: "bg-yellow-50 text-yellow-600 border-yellow-200",
    red: "bg-red-50 text-red-600 border-red-200",
  };

  return (
    <div className={cn("p-4 rounded-xl border", colors[color])}>
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-xs font-medium uppercase">{label}</span>
      </div>
      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}
