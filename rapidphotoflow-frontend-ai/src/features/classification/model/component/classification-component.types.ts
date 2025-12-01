/**
 * Component props interfaces for classification components
 */

import type { ClassificationStats, QueueStats, CostEstimate } from "../api/classification-api.types";
import type { AIModel } from "../../enum/AIModel";
import type { EventCategory } from "../../enum/EventCategory";
import type { FolderStructure } from "../../api/classification-api";

export interface ClassificationPagePresenterProps {
  stats: ClassificationStats | null;
  statsLoading: boolean;
  queueStats: QueueStats | null;
  showQueue: boolean;
  selectedModel: AIModel;
  unclassifiedCount: number;
  costEstimate: CostEstimate | null;
  isClassifying: boolean;
  models: Array<{ id: AIModel; name: string; description: string; cost: string }>;
  onToggleQueue: () => void;
  onRefresh: () => void;
  onModelChange: (model: AIModel) => void;
  onClassifyAll: () => void;
}

export interface StatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: "gray" | "green" | "blue" | "yellow" | "red";
}

export interface OrganizationPanelProps {
  folderStructure: FolderStructure | null;
  isLoading: boolean;
  isOrganizing: boolean;
  isOrganizingCategory: boolean;
  isOrganizingUnclassified: boolean;
  organizingCategory: string | null;
  onOrganizeAll: () => void;
  onOrganizeCategory: (category: EventCategory) => void;
  onOrganizeUnclassified: () => void;
  onRefresh: () => void;
}

