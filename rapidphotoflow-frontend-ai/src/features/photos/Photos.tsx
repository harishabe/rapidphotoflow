import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Upload, Cpu, Eye } from "lucide-react";
import { Badge } from "@/lib/ui/badge";
import UploadPhotos from "./UploadPhotos";
import ProcessingQueue from "./ProcessingQueue";
import ReviewPhotos from "./ReviewPhotos";
import { useProcessingQueue } from "./services/photos-service";
import { cn } from "@/lib/utils";
import type { PhotoTab } from "./enum/PhotoTab";

export default function Photos() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const getTabFromPath = (): PhotoTab => {
    if (location.pathname === "/processing") return "processing";
    if (location.pathname === "/review") return "review";
    return "upload";
  };

  const [activeTab, setActiveTab] = useState<PhotoTab>(getTabFromPath());
  const { data: processingData } = useProcessingQueue();

  useEffect(() => {
    setActiveTab(getTabFromPath());
  }, [location.pathname]);

  const handleTabChange = (tab: PhotoTab) => {
    setActiveTab(tab);
    if (tab === "upload") navigate("/upload");
    else if (tab === "processing") navigate("/processing");
    else if (tab === "review") navigate("/review");
  };

  const processingCount = (processingData?.summary?.processing || 0) + (processingData?.summary?.queued || 0);

  const tabs = [
    { id: "upload" as PhotoTab, label: "Upload", icon: Upload },
    { id: "processing" as PhotoTab, label: "Processing", icon: Cpu, badge: processingCount },
    { id: "review" as PhotoTab, label: "Review", icon: Eye },
  ];

  return (
    <div>
      {/* Tab Navigation */}
      <div className="flex gap-1 mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {tab.badge && tab.badge > 0 && (
                <Badge 
                  variant="secondary" 
                  className={cn(
                    "ml-1 text-xs",
                    isActive ? "bg-blue-500 text-white" : "bg-gray-200"
                  )}
                >
                  {tab.badge}
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div>
        {activeTab === "upload" && <UploadPhotos />}
        {activeTab === "processing" && <ProcessingQueue />}
        {activeTab === "review" && <ReviewPhotos />}
      </div>
    </div>
  );
}
