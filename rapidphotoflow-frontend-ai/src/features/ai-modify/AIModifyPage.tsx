import { useState } from "react";
import { toast } from "sonner";
import {
  Sparkles,
  Loader2,
  BarChart3,
  RefreshCw,
  Zap,
  CheckCircle,
  FolderOpen,
  Play,
} from "lucide-react";
import { Button } from "@/lib/ui/button";
import { Skeleton } from "@/lib/ui/skeleton";
import { cn } from "@/lib/utils";
import { useCLIPStats, useClassifyBatchWithCLIP, usePhotosByCLIPCategory, useClassifyFolderWithCLIP } from "./hooks/useCLIP";
import { InfoDialog } from "@/lib/components/InfoDialog";
import { ConfirmDialog } from "@/lib/components/ConfirmDialog";
import { CategoryPhotosModal } from "./components/CategoryPhotosModal";
import { CATEGORY_INFO } from "@/features/classification/enum/EventCategory";
import type { EventCategory } from "@/features/classification/enum/EventCategory";

export default function AIModifyPage() {
  const { data: stats, isLoading, refetch } = useCLIPStats();
  const classifyBatch = useClassifyBatchWithCLIP();
  const classifyFolder = useClassifyFolderWithCLIP();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categoryPage, setCategoryPage] = useState(1);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showInfoDialog, setShowInfoDialog] = useState(false);

  const { data: categoryPhotosData, isLoading: isLoadingCategoryPhotos } = usePhotosByCLIPCategory(
    selectedCategory,
    categoryPage,
    24
  );

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    setCategoryPage(1);
  };

  const handleCloseModal = () => {
    setSelectedCategory(null);
    setCategoryPage(1);
  };

  const handleClassifyAll = () => {
    // This would need to fetch unclassified photo IDs
    // For now, we'll show a dialog
    setShowInfoDialog(true);
  };

  const handleClassifyFolder = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmClassifyFolder = () => {
    classifyFolder.mutate();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl text-white">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">AI Classify</h1>
              <p className="text-sm text-gray-500">
                Automatic classification
              </p>
            </div>
            <InfoDialog
              title="How CLIP Classification Works"
              content={
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-purple-600" />
                      CLIP Classification Process
                    </h3>
                    <ol className="list-decimal list-inside space-y-2 text-gray-700 ml-2">
                      <li>Photos are automatically classified after upload using CLIP</li>
                      <li>CLIP (Contrastive Language-Image Pre-training) analyzes images</li>
                      <li>Images are matched against category text prompts</li>
                      <li>Photos are automatically organized into category folders</li>
                      <li>Classification happens locally using Transformers.js (no API costs)</li>
                      <li>Results are stored in the database for future reference</li>
                    </ol>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                    <h3 className="font-semibold text-purple-900 mb-2">Automatic Process</h3>
                    <ul className="text-sm text-purple-700 space-y-1 list-disc list-inside">
                      <li>Upload → Process → CLIP Classify → Auto-Organize</li>
                      <li>No manual intervention required</li>
                      <li>Runs automatically in the background</li>
                      <li>Free - no API costs</li>
                    </ul>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <h3 className="font-semibold text-blue-900 mb-2">CLIP vs OpenAI</h3>
                    <div className="text-sm text-blue-700 space-y-2">
                      <div>
                        <strong>CLIP:</strong> Free, runs locally, fast, automatic
                      </div>
                      <div>
                        <strong>OpenAI:</strong> Paid, cloud-based, more detailed analysis
                      </div>
                    </div>
                  </div>
                </div>
              }
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="default"
            size="sm"
            onClick={handleClassifyFolder}
            disabled={classifyFolder.isPending}
            className="gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
          >
            {classifyFolder.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Classifying...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Classify All Images
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading}
            className="gap-2"
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      {isLoading ? (
        <>
          {/* Stats Skeleton */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="bg-white rounded-xl p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <Skeleton className="w-9 h-9 rounded-lg" />
                </div>
                <Skeleton className="h-9 w-16 mb-2" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>

          {/* Category Folders Skeleton */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <Skeleton className="h-6 w-40 mb-4" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-gray-200 bg-gray-50"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Skeleton className="w-4 h-4" />
                    <Skeleton className="w-6 h-6 rounded" />
                  </div>
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-3 w-16 mb-2" />
                  <Skeleton className="h-3 w-24 mt-2" />
                </div>
              ))}
            </div>
          </div>
        </>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 rounded-lg bg-gray-50">
                  <BarChart3 className="w-5 h-5 text-gray-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {stats.total}
              </div>
              <div className="text-sm text-gray-600">Total Classified</div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 rounded-lg bg-purple-50">
                  <Zap className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {(stats.avgConfidence * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">Avg Confidence</div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 rounded-lg bg-blue-50">
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {stats.avgProcessingTime > 1000
                  ? `${(stats.avgProcessingTime / 1000).toFixed(1)}s`
                  : `${stats.avgProcessingTime.toFixed(0)}ms`}
              </div>
              <div className="text-sm text-gray-600">Avg Processing</div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 rounded-lg bg-green-50">
                  <Sparkles className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {Object.keys(stats.byCategory).length}
              </div>
              <div className="text-sm text-gray-600">Categories</div>
            </div>
          </div>

          {/* Category Distribution */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Category Folders
            </h2>
            {Object.keys(stats.byCategory).length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {Object.entries(stats.byCategory)
                  .sort(([, a], [, b]) => b - a)
                  .map(([category, count]) => {
                    const info = CATEGORY_INFO[category as EventCategory] || CATEGORY_INFO.other;
                    const percentage = stats.total > 0 
                      ? ((count / stats.total) * 100).toFixed(1)
                      : '0';

                    return (
                      <button
                        key={category}
                        onClick={() => handleCategoryClick(category)}
                        className={cn(
                          "p-4 rounded-lg border transition-all text-left",
                          "hover:shadow-md hover:scale-105 cursor-pointer",
                          info.color,
                          selectedCategory === category && "ring-2 ring-purple-500 ring-offset-2"
                        )}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <FolderOpen className="w-4 h-4" />
                          <span className="text-2xl">{info.emoji}</span>
                        </div>
                        <div className="font-medium text-sm mb-1">{info.label}</div>
                        <div className="text-xs opacity-75">{count} ({percentage}%)</div>
                        <div className="text-xs text-purple-600 mt-2 font-medium">
                          Click to view photos →
                        </div>
                      </button>
                    );
                  })}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border border-gray-200 bg-gray-50"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Skeleton className="w-4 h-4" />
                      <Skeleton className="w-6 h-6 rounded" />
                    </div>
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-3 w-16 mb-2" />
                    <Skeleton className="h-3 w-24 mt-2" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <div className="p-4 bg-gray-100 rounded-full w-fit mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No CLIP classifications yet
          </h3>
          <p className="text-gray-500 mb-4">
            Upload some photos to see automatic CLIP classification in action
          </p>
        </div>
      )}

      {/* Category Photos Modal */}
      {selectedCategory && (
        <CategoryPhotosModal
          category={selectedCategory}
          categoryInfo={CATEGORY_INFO[selectedCategory as EventCategory] || CATEGORY_INFO.other}
          photos={categoryPhotosData?.photos || []}
          isLoading={isLoadingCategoryPhotos}
          pagination={categoryPhotosData?.pagination || null}
          page={categoryPage}
          onClose={handleCloseModal}
          onPageChange={setCategoryPage}
        />
      )}

      {/* Confirm Classification Dialog */}
      <ConfirmDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        title="Classify All Images"
        description="This will classify all images in your upload folder and organize them by category. This process may take a few minutes depending on the number of images. Do you want to continue?"
        confirmText="Classify All"
        cancelText="Cancel"
        onConfirm={handleConfirmClassifyFolder}
        icon={
          <div className="p-2 rounded-full bg-purple-100 text-purple-600">
            <Sparkles className="w-5 h-5" />
          </div>
        }
      />

      {/* Info Dialog for Classify All */}
      <ConfirmDialog
        open={showInfoDialog}
        onOpenChange={setShowInfoDialog}
        title="Select Photos to Classify"
        description="Please select photos from the gallery first, then use the classify feature. You can also use the 'Classify All Images' button above to classify all images in your upload folder."
        confirmText="Got it"
        cancelText=""
        onConfirm={() => setShowInfoDialog(false)}
        icon={
          <div className="p-2 rounded-full bg-blue-100 text-blue-600">
            <Sparkles className="w-5 h-5" />
          </div>
        }
      />
    </div>
  );
}

