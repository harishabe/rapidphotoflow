import {
  Brain,
  Sparkles,
  Play,
  RefreshCw,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  AlertCircle,
  Zap,
  DollarSign,
} from "lucide-react";
import { Button } from "@/lib/ui/button";
import { cn } from "@/lib/utils";
import { StatCard } from "./StatCard";
import { InfoDialog } from "@/lib/components/InfoDialog";
import type { ClassificationPagePresenterProps } from "../model/component/classification-component.types";
import type { EventCategory } from "../enum/EventCategory";
import { CATEGORY_INFO } from "../enum/EventCategory";

export function ClassificationPagePresenter({
  stats,
  statsLoading,
  queueStats,
  showQueue,
  selectedModel,
  unclassifiedCount,
  costEstimate,
  isClassifying,
  models,
  onToggleQueue,
  onRefresh,
  onModelChange,
  onClassifyAll,
}: ClassificationPagePresenterProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl text-white">
            <Brain className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">AI Classification</h1>
              <p className="text-sm text-gray-500">
                Automatically categorize your photos using OpenAI Vision
              </p>
            </div>
            <InfoDialog
              title="How AI Classification Works"
              content={
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <Brain className="w-5 h-5 text-indigo-600" />
                      Classification Process
                    </h3>
                    <ol className="list-decimal list-inside space-y-2 text-gray-700 ml-2">
                      <li>Select photos to classify (or classify all unclassified photos)</li>
                      <li>Choose AI model: GPT-4o (best accuracy) or GPT-4o Mini (cost-effective)</li>
                      <li>AI analyzes each photo using OpenAI Vision API</li>
                      <li>Photos are categorized into events like Birthday, Wedding, Travel, etc.</li>
                      <li>Tags, objects, colors, and mood are detected automatically</li>
                      <li>Processing happens in the background using a job queue</li>
                      <li>Results are stored and can be used to organize your gallery</li>
                    </ol>
                  </div>
                  <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                    <h3 className="font-semibold text-indigo-900 mb-2">Event Categories</h3>
                    <p className="text-sm text-indigo-700 mb-2">
                      Photos are classified into these categories:
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-sm text-indigo-700">
                      {Object.entries(CATEGORY_INFO).slice(0, 8).map(([key, info]) => (
                        <div key={key} className="flex items-center gap-2">
                          <span>{info.emoji}</span>
                          <span>{info.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                    <h3 className="font-semibold text-purple-900 mb-2">AI Models</h3>
                    <div className="space-y-2 text-sm text-purple-700">
                      <div>
                        <strong>GPT-4o:</strong> Best accuracy, higher cost ($0.02/image)
                      </div>
                      <div>
                        <strong>GPT-4o Mini:</strong> Cost-effective, good accuracy ($0.001/image)
                      </div>
                    </div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <h3 className="font-semibold text-green-900 mb-2">What Gets Detected</h3>
                    <ul className="text-sm text-green-700 space-y-1 list-disc list-inside">
                      <li>Event category (Birthday, Wedding, Travel, etc.)</li>
                      <li>Tags and keywords</li>
                      <li>Objects and people</li>
                      <li>Colors and mood</li>
                      <li>Confidence score for each classification</li>
                    </ul>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <h3 className="font-semibold text-blue-900 mb-2">After Classification</h3>
                    <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                      <li>View classification results in the gallery</li>
                      <li>Filter photos by category</li>
                      <li>Organize photos into category-based folders</li>
                      <li>Use classifications for smart search</li>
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
            onClick={onToggleQueue}
            className="gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            {showQueue ? "Hide Queue" : "Show Queue"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      {statsLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard
            label="Total"
            value={stats.total}
            icon={<BarChart3 className="w-5 h-5" />}
            color="gray"
          />
          <StatCard
            label="Completed"
            value={stats.completed}
            icon={<CheckCircle className="w-5 h-5" />}
            color="green"
          />
          <StatCard
            label="Processing"
            value={stats.processing}
            icon={<Loader2 className="w-5 h-5 animate-spin" />}
            color="blue"
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            icon={<Clock className="w-5 h-5" />}
            color="yellow"
          />
          <StatCard
            label="Failed"
            value={stats.failed}
            icon={<XCircle className="w-5 h-5" />}
            color="red"
          />
        </div>
      ) : null}

      {/* Queue Stats */}
      {showQueue && queueStats && (
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          <h3 className="font-medium text-slate-700 mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Processing Queue
          </h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-slate-900">{queueStats.waiting}</div>
              <div className="text-xs text-slate-500">Waiting</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">{queueStats.active}</div>
              <div className="text-xs text-slate-500">Active</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{queueStats.completed}</div>
              <div className="text-xs text-slate-500">Completed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">{queueStats.failed}</div>
              <div className="text-xs text-slate-500">Failed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-600">{queueStats.delayed}</div>
              <div className="text-xs text-slate-500">Delayed</div>
            </div>
            <div>
              <div className={cn(
                "text-2xl font-bold",
                queueStats.paused ? "text-orange-600" : "text-green-600"
              )}>
                {queueStats.paused ? "Paused" : "Running"}
              </div>
              <div className="text-xs text-slate-500">Status</div>
            </div>
          </div>
        </div>
      )}

      {/* Action Card */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              Classify All Photos
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Use AI to automatically categorize all your unclassified photos
            </p>
            
            {costEstimate && unclassifiedCount > 0 && (
              <div className="flex items-center gap-4 mt-3 text-sm">
                <span className="flex items-center gap-1 text-gray-600">
                  <DollarSign className="w-4 h-4" />
                  Est. cost: <strong>${costEstimate.estimatedCost.toFixed(4)}</strong>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  {unclassifiedCount} photos to classify
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Model Selection */}
            <div className="flex bg-white rounded-lg border border-gray-200 p-1">
              {models.map((model) => (
                <button
                  key={model.id}
                  onClick={() => onModelChange(model.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                    selectedModel === model.id
                      ? "bg-indigo-100 text-indigo-700"
                      : "text-gray-600 hover:text-gray-900"
                  )}
                  title={`${model.description} - ${model.cost}`}
                >
                  {model.name}
                </button>
              ))}
            </div>

            <Button
              onClick={onClassifyAll}
              disabled={isClassifying || unclassifiedCount === 0}
              className="gap-2 bg-indigo-600 hover:bg-indigo-700"
            >
              {isClassifying ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              Start Classification
            </Button>
          </div>
        </div>
      </div>

      {/* Category Distribution */}
      {stats && stats.completed > 0 && (
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Category Distribution
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {Object.entries(stats.byCategory)
              .filter(([_, count]) => count > 0)
              .sort(([, a], [, b]) => b - a)
              .map(([category, count]) => {
                const info = CATEGORY_INFO[category as EventCategory] || CATEGORY_INFO.other;
                const percentage = ((count / stats.completed) * 100).toFixed(1);
                
                return (
                  <div
                    key={category}
                    className={cn(
                      "p-3 rounded-lg border transition-colors cursor-pointer hover:shadow-md",
                      info.color
                    )}
                  >
                    <div className="text-2xl mb-1">{info.emoji}</div>
                    <div className="font-medium text-sm">{info.label}</div>
                    <div className="text-xs opacity-75">{count} ({percentage}%)</div>
                  </div>
                );
              })}
          </div>

          {/* Confidence & Performance */}
          <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-indigo-600">
                {(stats.avgConfidence * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-gray-500">Average Confidence</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {stats.avgProcessingTime > 1000 
                  ? `${(stats.avgProcessingTime / 1000).toFixed(1)}s`
                  : `${stats.avgProcessingTime.toFixed(0)}ms`}
              </div>
              <div className="text-sm text-gray-500">Avg Processing Time</div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {stats && stats.total === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <div className="p-4 bg-gray-100 rounded-full w-fit mx-auto mb-4">
            <Brain className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No classifications yet
          </h3>
          <p className="text-gray-500 mb-4">
            Upload some photos first, then come back to classify them with AI
          </p>
        </div>
      )}

      {/* Info */}
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
        <h3 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          How it works
        </h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• AI analyzes each photo using OpenAI GPT-4o Vision</li>
          <li>• Photos are categorized into events like Birthday, Wedding, Travel, etc.</li>
          <li>• Tags, objects, colors, and mood are detected automatically</li>
          <li>• Processing happens in the background using a job queue</li>
          <li>• Results are stored and can be used to organize your gallery</li>
        </ul>
      </div>
    </div>
  );
}
