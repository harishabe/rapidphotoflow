import { useState } from "react";
import {
  useClassificationStats,
  useQueueStats,
  useClassifyAll,
  useCostEstimate,
} from "./hooks/useClassification";
import {
  useFolderStructure,
  useOrganizeAll,
  useOrganizeByCategory,
  useOrganizeUnclassified,
} from "./hooks/useOrganization";
import { ClassificationPagePresenter } from "./components/ClassificationPagePresenter";
import { OrganizationPanel } from "./components/OrganizationPanel";
import { ConfirmDialog } from "@/lib/components/ConfirmDialog";
import { Brain } from "lucide-react";
import type { AIModel } from "./enum/AIModel";
import type { EventCategory } from "./enum/EventCategory";

export default function ClassificationPage() {
  const [selectedModel, setSelectedModel] = useState<AIModel>('gpt-4o');
  const [showQueue, setShowQueue] = useState(false);
  const [organizingCategory, setOrganizingCategory] = useState<EventCategory | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useClassificationStats();
  const { data: queueStats } = useQueueStats(showQueue);
  const classifyAll = useClassifyAll();

  // Organization hooks
  const { data: folderStructure, isLoading: folderLoading, refetch: refetchFolder } = useFolderStructure();
  const organizeAll = useOrganizeAll();
  const organizeByCategory = useOrganizeByCategory();
  const organizeUnclassified = useOrganizeUnclassified();

  // Calculate unclassified count (approximate)
  const unclassifiedCount = stats ? Math.max(0, stats.total - stats.completed) : 0;
  const { data: costEstimate } = useCostEstimate(unclassifiedCount, selectedModel);

  const handleClassifyAll = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmClassifyAll = () => {
    classifyAll.mutate({ model: selectedModel });
  };

  const handleOrganizeAll = () => {
    organizeAll.mutate(undefined, {
      onSuccess: () => {
        refetchFolder();
      },
    });
  };

  const handleOrganizeCategory = (category: EventCategory) => {
    setOrganizingCategory(category);
    organizeByCategory.mutate(category, {
      onSuccess: () => {
        refetchFolder();
        setOrganizingCategory(null);
      },
      onError: () => {
        setOrganizingCategory(null);
      },
    });
  };

  const handleOrganizeUnclassified = () => {
    organizeUnclassified.mutate(undefined, {
      onSuccess: () => {
        refetchFolder();
      },
    });
  };

  const models = [
    { id: 'gpt-4o' as const, name: 'GPT-4o', description: 'Best accuracy', cost: '$0.02/image' },
    { id: 'gpt-4o-mini' as const, name: 'GPT-4o Mini', description: 'Cost effective', cost: '$0.001/image' },
  ];

  return (
    <div className="space-y-6">
      <ClassificationPagePresenter
        stats={stats || null}
        statsLoading={statsLoading}
        queueStats={queueStats || null}
        showQueue={showQueue}
        selectedModel={selectedModel}
        unclassifiedCount={unclassifiedCount}
        costEstimate={costEstimate || null}
        isClassifying={classifyAll.isPending}
        models={models}
        onToggleQueue={() => setShowQueue(!showQueue)}
        onRefresh={refetchStats}
        onModelChange={setSelectedModel}
        onClassifyAll={handleClassifyAll}
      />

      {/* Organization Panel */}
      <OrganizationPanel
        folderStructure={folderStructure || null}
        isLoading={folderLoading}
        isOrganizing={organizeAll.isPending}
        isOrganizingCategory={organizeByCategory.isPending}
        isOrganizingUnclassified={organizeUnclassified.isPending}
        organizingCategory={organizingCategory}
        onOrganizeAll={handleOrganizeAll}
        onOrganizeCategory={handleOrganizeCategory}
        onOrganizeUnclassified={handleOrganizeUnclassified}
        onRefresh={refetchFolder}
      />

      {/* Confirm Classification Dialog */}
      <ConfirmDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        title="Classify All Photos"
        description={
          costEstimate && unclassifiedCount > 0
            ? `This will classify ${unclassifiedCount} unclassified photos using ${selectedModel === 'gpt-4o' ? 'GPT-4o' : 'GPT-4o Mini'}. Estimated cost: $${costEstimate.estimatedCost.toFixed(4)}. This process may take several minutes. Do you want to continue?`
            : `This will classify all unclassified photos using ${selectedModel === 'gpt-4o' ? 'GPT-4o' : 'GPT-4o Mini'}. This process may take several minutes. Do you want to continue?`
        }
        confirmText="Start Classification"
        cancelText="Cancel"
        onConfirm={handleConfirmClassifyAll}
        icon={
          <div className="p-2 rounded-full bg-indigo-100 text-indigo-600">
            <Brain className="w-5 h-5" />
          </div>
        }
      />
    </div>
  );
}

