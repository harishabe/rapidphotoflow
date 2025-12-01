import { ArborgoldLogo } from "@/assets";
import { Building2, BarChart3, Shield } from "lucide-react";

export function BrandingFeatures() {
  return (
    <div className="flex flex-col gap-8">
      {/* Logo and Title */}
      <div className="flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#05AA4B] to-[#099] shadow-md flex items-center justify-center flex-shrink-0">
          {/* SVG Logo */}
          <ArborgoldLogo />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-[36px] leading-10 font-bold text-[#0A0A0A]">
            Arborgold
          </h1>
          <p className="text-[23px] leading-7 text-[#4A5565]">Corporate Portal</p>
        </div>
      </div>

      {/* Main Heading */}
      <div className="flex flex-col gap-1.5">
        <h2 className="text-[30px] leading-[37.5px] font-bold text-[#101828]">
          Enterprise Command Center
        </h2>
        <p className="text-base leading-[26px] text-[#4A5565]">
          Manage multiple Arborgold branches with unified analytics and enterprise controls.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="flex flex-col gap-6">
        {/* Multi-Branch Management */}
        <div className="rounded-[14px] border border-white/20 bg-white/60 shadow-[0_1px_3px_0_rgba(0,0,0,0.10),0_1px_2px_-1px_rgba(0,0,0,0.10)] p-4 flex items-start gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-gradient-to-br from-[#05AA4B] to-[#099] flex items-center justify-center flex-shrink-0">
            <Building2 className="w-6 h-6 text-white" strokeWidth={2} />
          </div>
          <div className="flex flex-col gap-1 flex-1 min-w-0">
            <h4 className="text-base leading-6 font-bold text-[#101828]">
              Multi-Branch Management
            </h4>
            <p className="text-base leading-6 text-[#4A5565]">
              Centralized control across all your Arborgold locations
            </p>
          </div>
        </div>

        {/* Advanced Analytics */}
        <div className="rounded-[14px] border border-white/20 bg-white/60 shadow-[0_1px_3px_0_rgba(0,0,0,0.10),0_1px_2px_-1px_rgba(0,0,0,0.10)] p-4 flex items-start gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-gradient-to-br from-[#2B7FFF] to-[#155DFC] flex items-center justify-center flex-shrink-0">
            <BarChart3 className="w-6 h-6 text-white" strokeWidth={2} />
          </div>
          <div className="flex flex-col gap-1 flex-1 min-w-0">
            <h4 className="text-base leading-6 font-bold text-[#101828]">
              Advanced Analytics
            </h4>
            <p className="text-base leading-6 text-[#4A5565]">
              Comprehensive insights and performance metrics
            </p>
          </div>
        </div>

        {/* Enterprise Security */}
        <div className="rounded-[14px] border border-white/20 bg-white/60 shadow-[0_1px_3px_0_rgba(0,0,0,0.10),0_1px_2px_-1px_rgba(0,0,0,0.10)] p-4 flex items-start gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-gradient-to-br from-[#AD46FF] to-[#9810FA] flex items-center justify-center flex-shrink-0">
            <Shield className="w-6 h-6 text-white" strokeWidth={2} />
          </div>
          <div className="flex flex-col gap-1 flex-1 min-w-0">
            <h4 className="text-base leading-6 font-bold text-[#101828]">
              Enterprise Security
            </h4>
            <p className="text-base leading-6 text-[#4A5565]">
              Role-based access and enterprise-grade protection
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
