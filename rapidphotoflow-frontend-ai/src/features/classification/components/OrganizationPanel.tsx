import {
  Folder,
  FolderOpen,
  Move,
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/lib/ui/button";
import { cn } from "@/lib/utils";
import { InfoDialog } from "@/lib/components/InfoDialog";
import type { OrganizationPanelProps } from "../model/component/classification-component.types";
import { CATEGORY_INFO } from "../enum/EventCategory";
import type { EventCategory } from "../enum/EventCategory";

export function OrganizationPanel({
  folderStructure,
  isLoading,
  isOrganizing,
  isOrganizingCategory,
  isOrganizingUnclassified,
  organizingCategory,
  onOrganizeAll,
  onOrganizeCategory,
  onOrganizeUnclassified,
  onRefresh,
}: OrganizationPanelProps) {
  const categories = folderStructure?.categories || [];
  const unorganized = folderStructure?.unorganized || 0;
  
  // Check if "AI classify" folder exists
  const aiClassifyFolder = categories.find(cat => 
    cat.category.toLowerCase() === 'ai classify' || 
    cat.category.toLowerCase() === 'unclassified'
  );

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg text-white">
            <Folder className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-2">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Folder Organization</h2>
              <p className="text-sm text-gray-500">
                Organize photos into category-based folders
              </p>
            </div>
            <InfoDialog
              title="How Folder Organization Works"
              content={
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <Folder className="w-5 h-5 text-green-600" />
                      Organization Process
                    </h3>
                    <ol className="list-decimal list-inside space-y-2 text-gray-700 ml-2">
                      <li>Photos must be classified first using AI Classification</li>
                      <li>Once classified, photos can be organized into category folders</li>
                      <li>Each category gets its own folder (e.g., wedding/, vacation/, birthday/)</li>
                      <li>Unclassified photos can be moved to "AI classify" folder</li>
                      <li>Photos are physically moved to their category folders</li>
                      <li>Original file paths are updated in the database</li>
                    </ol>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <h3 className="font-semibold text-green-900 mb-2">Organization Options</h3>
                    <ul className="text-sm text-green-700 space-y-1 list-disc list-inside">
                      <li><strong>Organize All:</strong> Move all classified photos to their category folders</li>
                      <li><strong>Organize by Category:</strong> Move photos from a specific category</li>
                      <li><strong>Move Unclassified:</strong> Move unclassified photos to "AI classify" folder</li>
                    </ul>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <h3 className="font-semibold text-blue-900 mb-2">Folder Structure</h3>
                    <div className="text-sm text-blue-700 space-y-1 font-mono">
                      <div>uploads/users/&#123;userId&#125;/</div>
                      <div className="ml-4">├── wedding/</div>
                      <div className="ml-4">├── vacation/</div>
                      <div className="ml-4">├── birthday/</div>
                      <div className="ml-4">├── AI classify/</div>
                      <div className="ml-4">└── ...</div>
                    </div>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                    <h3 className="font-semibold text-yellow-900 mb-2">Important Notes</h3>
                    <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
                      <li>Photos already in the correct folder are skipped</li>
                      <li>Failed moves are reported and can be retried</li>
                      <li>Folder structure is automatically created if it doesn't exist</li>
                      <li>Original file names are preserved</li>
                    </ul>
                  </div>
                </div>
              }
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            className="gap-2"
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-green-500" />
        </div>
      ) : (
        <>
          {/* Unorganized Photos - Default Folder */}
          {unorganized > 0 && (
            <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg text-white">
                    <Folder className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {unorganized} unclassified {unorganized === 1 ? "photo" : "photos"}
                    </p>
                    <p className="text-sm text-gray-600">
                      Move to "AI classify" folder for later classification
                    </p>
                  </div>
                </div>
              </div>
              <Button
                onClick={onOrganizeUnclassified}
                disabled={isOrganizingUnclassified}
                className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700"
                size="sm"
              >
                {isOrganizingUnclassified ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Moving to AI classify folder...
                  </>
                ) : (
                  <>
                    <Move className="w-4 h-4" />
                    Move to "AI classify" Folder
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Organize All Button */}
          {categories.length > 0 && (
            <div className="mb-6">
              <Button
                onClick={onOrganizeAll}
                disabled={isOrganizing}
                className="w-full gap-2 bg-green-600 hover:bg-green-700"
                size="lg"
              >
                {isOrganizing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Organizing...
                  </>
                ) : (
                  <>
                    <Move className="w-4 h-4" />
                    Organize All Photos
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Folder Structure */}
          {categories.length > 0 ? (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Category Folders</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {categories.map((category) => {
                  // Handle "AI classify" or "unclassified" folder specially
                  const isAIClassifyFolder = category.category.toLowerCase() === 'ai classify' || 
                                            category.category.toLowerCase() === 'unclassified';
                  
                  const info = isAIClassifyFolder 
                    ? { label: 'AI Classify', emoji: '🤖', color: 'bg-indigo-100 text-indigo-700' }
                    : (CATEGORY_INFO[category.category as EventCategory] || CATEGORY_INFO.other);
                  
                  const isOrganizing = isOrganizingCategory && organizingCategory === category.category;

                  return (
                    <div
                      key={category.category}
                      className={cn(
                        "p-4 rounded-lg border transition-all",
                        "hover:shadow-md",
                        info.color,
                        "border-opacity-50"
                      )}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <FolderOpen className="w-5 h-5" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{info.emoji}</span>
                              <span className="font-medium text-sm">{info.label}</span>
                            </div>
                            <p className="text-xs opacity-75 mt-1">
                              {category.count} {category.count === 1 ? "photo" : "photos"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {!isAIClassifyFolder ? (
                        <Button
                          onClick={() => onOrganizeCategory(category.category as EventCategory)}
                          disabled={isOrganizing}
                          variant="outline"
                          size="sm"
                          className="w-full gap-2"
                        >
                          {isOrganizing ? (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin" />
                              Organizing...
                            </>
                          ) : (
                            <>
                              <Move className="w-3 h-3" />
                              Organize
                            </>
                          )}
                        </Button>
                      ) : (
                        <div className="text-xs text-gray-500 text-center py-2">
                          Default folder for unclassified photos
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="p-4 bg-gray-100 rounded-full w-fit mx-auto mb-4">
                <Folder className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No folders yet
              </h3>
              <p className="text-gray-500 mb-4">
                Classify your photos first, then organize them into folders
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

