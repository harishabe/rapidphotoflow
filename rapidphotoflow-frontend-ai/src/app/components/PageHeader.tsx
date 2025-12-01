import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";

interface PageHeaderProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  icon: Icon,
  title,
  description,
  actions,
  className = "",
}: PageHeaderProps) {
  return (
    <div className={`flex items-center ${actions ? "justify-between" : "gap-4"} ${className}`}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-[#F3F4F6] flex items-center justify-center flex-shrink-0">
          <Icon className="w-6 h-6 text-[#4A5565]" strokeWidth={2} />
        </div>
        <div className="flex flex-col">
          <h1 className="text-2xl leading-8 font-bold text-[#101828]">
            {title}
          </h1>
          <p className="text-base leading-6 text-[#4A5565]">
            {description}
          </p>
        </div>
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}

