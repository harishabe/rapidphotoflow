import {
  Camera,
  ChevronRight,
  Brain,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import packageJson from "../../../package.json";

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
}

const navItems: NavItem[] = [
  {
    label: "Gallery",
    icon: Camera,
    href: "/gallery",
  },
  {
    label: "AI Classify",
    icon: Brain,
    href: "/classify",
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();

  return (
    <div
      className={`h-screen bg-[#000030] flex flex-col flex-shrink-0 transition-all duration-300 relative ${collapsed ? "w-[72px] p-3.5 gap-6" : "w-64 p-4 gap-8"
        }`}
    >
      {/* Logo and Brand */}
      <div
        className={`flex items-center gap-3 ${collapsed ? "justify-center px-0" : "px-2"}`}
      >
        <div className="w-10 h-10 rounded bg-[#05AA4B] flex items-center justify-center flex-shrink-0">
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_sidebar)">
              <path
                d="M24.6906 0H6.91204C3.09462 0 0 3.09462 0 6.91204V24.6906C0 28.508 3.09462 31.6026 6.91204 31.6026H24.6906C28.508 31.6026 31.6026 28.508 31.6026 24.6906V6.91204C31.6026 3.09462 28.508 0 24.6906 0Z"
                fill="url(#paint0_linear_sidebar)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M6.72827 13.6954C9.54605 19.7797 13.5373 15.4611 13.2872 20.5155C11.5435 20.5044 9.86977 19.7761 8.63009 18.4886C7.39041 17.2011 6.67677 15.4574 6.64734 13.6255L6.72827 13.6954Z"
                fill="#08AA4B"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M6.72827 13.6954C9.54605 19.7797 13.5373 15.4611 13.2872 20.5155C11.5435 20.5044 9.86977 19.7761 8.63009 18.4886C7.39041 17.2011 6.67677 15.4574 6.64734 13.6255L6.72827 13.6954Z"
                fill="url(#paint1_linear_sidebar)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M16.3294 20.7143C17.113 22.3145 18.9302 23.3151 21.0969 21.6781C18.3747 22.3917 17.8009 19.4415 16.3294 20.7217C16.3294 20.6922 16.3221 20.6996 16.3294 20.7143Z"
                fill="#08AA4B"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M16.3294 20.7143C17.113 22.3145 18.9302 23.3151 21.0969 21.6781C18.3747 22.3917 17.8009 19.4415 16.3294 20.7217C16.3294 20.6922 16.3221 20.6996 16.3294 20.7143Z"
                fill="url(#paint2_linear_sidebar)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.68007 3.66064C10.282 9.14539 1.03036 16.1788 13.4087 20.2878C14.0488 17.8452 13.681 14.4462 11.7203 10.455C14.5785 13.9606 15.8072 20.6961 12.9931 24.6874C12.7944 24.9301 12.6362 25.206 12.5222 25.5003C13.0556 25.1729 13.5449 24.7683 13.9716 24.3011C18.2203 17.7385 18.9965 8.303 5.67639 3.66064H5.68007Z"
                fill="#08AA4B"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.68007 3.66064C10.282 9.14539 1.03036 16.1788 13.4087 20.2878C14.0488 17.8452 13.681 14.4462 11.7203 10.455C14.5785 13.9606 15.8072 20.6961 12.9931 24.6874C12.7944 24.9301 12.6362 25.206 12.5222 25.5003C13.0556 25.1729 13.5449 24.7683 13.9716 24.3011C18.2203 17.7385 18.9965 8.303 5.67639 3.66064H5.68007Z"
                fill="url(#paint3_linear_sidebar)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M25.9007 18.3491C22.8291 18.533 21.1332 25.0257 16.318 20.6997C17.1825 19.4416 19.8641 18.4557 22.4465 17.915C20.438 17.6943 18.4221 18.2203 16.7484 19.4011C17.0059 18.9192 17.234 18.4226 17.4289 17.9076C19.717 16.3847 22.796 16.1861 25.9191 18.3491"
                fill="#08AA4B"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M25.9007 18.3491C22.8291 18.533 21.1332 25.0257 16.318 20.6997C17.1825 19.4416 19.8641 18.4557 22.4465 17.915C20.438 17.6943 18.4221 18.2203 16.7484 19.4011C17.0059 18.9192 17.234 18.4226 17.4289 17.9076C19.717 16.3847 22.796 16.1861 25.9191 18.3491"
                fill="url(#paint4_linear_sidebar)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M7.40142 13.6221C10.2192 19.7064 13.2099 16.2706 13.4085 20.284C10.4657 20.9976 6.91952 18.1982 6.59949 13.6221H7.40142Z"
                fill="#08AA4B"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M7.40142 13.6221C10.2192 19.7064 13.2099 16.2706 13.4085 20.284C10.4657 20.9976 6.91952 18.1982 6.59949 13.6221H7.40142Z"
                fill="url(#paint5_linear_sidebar)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.68007 3.66064C10.282 9.14539 1.03036 16.1788 13.4087 20.2878C14.0488 17.8452 13.681 14.4462 11.7203 10.455C14.5785 13.9606 15.8072 20.6961 12.9931 24.6874C12.7944 24.9301 12.6362 25.206 12.5222 25.5003C13.0556 25.1729 13.5449 24.7683 13.9716 24.3011C18.2203 17.7385 18.9965 8.303 5.67639 3.66064H5.68007Z"
                fill="#08AA4B"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.68007 3.66064C10.282 9.14539 1.03036 16.1788 13.4087 20.2878C14.0488 17.8452 13.681 14.4462 11.7203 10.455C14.5785 13.9606 15.8072 20.6961 12.9931 24.6874C12.7944 24.9301 12.6362 25.206 12.5222 25.5003C13.0556 25.1729 13.5449 24.7683 13.9716 24.3011C18.2203 17.7385 18.9965 8.303 5.67639 3.66064H5.68007Z"
                fill="url(#paint6_linear_sidebar)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.67993 3.66064C18.6874 7.45325 20.5671 19.8206 10.6166 27.9429C15.384 22.2742 16.9511 12.2317 6.7835 6.1915C6.55175 5.29393 6.18022 4.44418 5.67993 3.67904"
                fill="url(#paint7_linear_sidebar)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M25.9007 18.3491C22.8291 18.533 21.1332 25.0257 16.318 20.6997C17.1825 19.4416 19.8641 18.4557 22.4465 17.915C20.438 17.6943 18.4221 18.2203 16.7484 19.4011C17.0059 18.9192 17.234 18.4226 17.4289 17.9076C19.717 16.3847 22.796 16.1861 25.9191 18.3491"
                fill="#08AA4B"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M25.9007 18.3491C22.8291 18.533 21.1332 25.0257 16.318 20.6997C17.1825 19.4416 19.8641 18.4557 22.4465 17.915C20.438 17.6943 18.4221 18.2203 16.7484 19.4011C17.0059 18.9192 17.234 18.4226 17.4289 17.9076C19.717 16.3847 22.796 16.1861 25.9191 18.3491"
                fill="url(#paint8_linear_sidebar)"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M24.4922 18.8714C23.8815 18.4042 23.1863 18.0805 22.4505 17.915C20.442 17.6943 18.4262 18.2203 16.7524 19.4011C17.0099 18.9192 17.238 18.4226 17.433 17.9076C19.721 16.3847 22.8 16.1861 25.9231 18.3491"
                fill="#08AA4B"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M24.4922 18.8714C23.8815 18.4042 23.1863 18.0805 22.4505 17.915C20.442 17.6943 18.4262 18.2203 16.7524 19.4011C17.0099 18.9192 17.238 18.4226 17.433 17.9076C19.721 16.3847 22.8 16.1861 25.9231 18.3491"
                fill="url(#paint9_linear_sidebar)"
              />
            </g>
            <defs>
              <linearGradient
                id="paint0_linear_sidebar"
                x1="15.7995"
                y1="0"
                x2="15.7995"
                y2="31.6026"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#08AA4B" />
                <stop offset="1" stopColor="#08AA4B" />
              </linearGradient>
              <linearGradient
                id="paint1_linear_sidebar"
                x1="9.96909"
                y1="13.6255"
                x2="9.96909"
                y2="20.5155"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
              <linearGradient
                id="paint2_linear_sidebar"
                x1="18.7095"
                y1="20.398"
                x2="18.7095"
                y2="22.5168"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
              <linearGradient
                id="paint3_linear_sidebar"
                x1="11.2053"
                y1="3.66064"
                x2="11.2053"
                y2="25.5003"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
              <linearGradient
                id="paint4_linear_sidebar"
                x1="21.1222"
                y1="16.7489"
                x2="21.1222"
                y2="22.1858"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
              <linearGradient
                id="paint5_linear_sidebar"
                x1="10.0022"
                y1="96.8314"
                x2="10.0022"
                y2="20.398"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
              <linearGradient
                id="paint6_linear_sidebar"
                x1="11.2053"
                y1="3.66064"
                x2="11.2053"
                y2="25.5003"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
              <linearGradient
                id="paint7_linear_sidebar"
                x1="11.3118"
                y1="3.66064"
                x2="11.3118"
                y2="27.9429"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
              <linearGradient
                id="paint8_linear_sidebar"
                x1="21.1222"
                y1="16.7489"
                x2="21.1222"
                y2="22.1858"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
              <linearGradient
                id="paint9_linear_sidebar"
                x1="21.3359"
                y1="16.7489"
                x2="21.3359"
                y2="19.4011"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
              <clipPath id="clip0_sidebar">
                <rect width="31.6357" height="31.6357" fill="white" />
              </clipPath>
            </defs>
          </svg>
        </div>
        {!collapsed && (
          <div className="flex flex-col overflow-hidden">
            <h1 className="text-lg leading-7 font-bold text-white whitespace-nowrap">
              RapidPhotoFlow
            </h1>
            <p className="text-sm leading-5 text-[#99A1AF] whitespace-nowrap">
              Photo Management
            </p>
          </div>
        )}
      </div>

      {/* Navigation Items */}
      <nav className={`flex flex-col gap-2 flex-1 ${collapsed ? "px-0" : "px-2"}`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;

          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-2 rounded-lg text-sm leading-5 font-medium transition-colors ${collapsed ? "justify-center p-2.5" : "px-3 py-2"
                } ${isActive
                  ? "bg-[#05AA4B] text-white"
                  : "text-[#D1D5DC] hover:bg-white/10"
                }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={1.33} />
              {!collapsed && (
                <span className="whitespace-nowrap">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Version Number */}
      <div className={`mt-auto ${collapsed ? "px-0 flex justify-center" : "px-4"}`}>
        {collapsed ? (
          <div
            className="text-xs text-[#99A1AF] text-center"
            title={`Version ${packageJson.version}`}
          >
            v{packageJson.version}
          </div>
        ) : (
          <div className="flex flex-col gap-1 py-3 border-t border-white/10">
            <span className="text-xs text-[#99A1AF]">Version {packageJson.version}</span>
            <span className="text-xs text-[#6B7280]">© 2025 RapidPhotoFlow</span>
          </div>
        )}
      </div>

      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-12 w-6 h-6 rounded-full border border-black/10 bg-white shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors z-10"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <ChevronRight
          className={`w-3.5 h-3.5 text-[#717784] transition-transform ${collapsed ? "" : "rotate-180"
            }`}
          strokeWidth={1.33}
        />
      </button>
    </div>
  );
}
