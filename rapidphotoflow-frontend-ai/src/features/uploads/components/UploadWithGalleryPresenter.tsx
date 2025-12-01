import { Upload } from "lucide-react";
import { UploadDropzone } from "./UploadDropzone";
import { ImageGalleryModal } from "./ImageGalleryModal";
import { UploadedPhotosSidebar } from "./UploadedPhotosSidebar";
import { InfoDialog } from "@/lib/components/InfoDialog";
import type { UploadWithGalleryPresenterProps } from "../model/component/upload-component.types";

export function UploadWithGalleryPresenter({
  files,
  isUploading,
  overallProgress,
  counts,
  showGalleryModal,
  onFilesSelected,
  onCloseModal,
  onStartUpload,
  onRemove,
  onCancelUpload,
  onRetryFailed,
  onClearFiles,
  onRefresh,
}: UploadWithGalleryPresenterProps & { onRefresh?: () => void }) {
  const hasFiles = files.length > 0;
  const hasPending = counts.pending > 0;
  const hasFailed = counts.failed > 0;

  return (
    <div className="bg-gray-50">
      {/* Main Content - Two Equal Sections */}
      <div className="max-w-[1600px] mx-auto px-6">
        <div className="flex gap-6 items-start">
          {/* Left Section - Upload Photo (60%) */}
          <div className="w-[60%]">
            {/* Header - Only spans left section */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">Upload Photos</h1>
                <div data-tour="upload-info">
                  <InfoDialog
                    title="How Photo Upload Works"
                  content={
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                          <Upload className="w-5 h-5 text-violet-600" />
                          Upload Process
                        </h3>
                        <ol className="list-decimal list-inside space-y-2 text-gray-700 ml-2">
                          <li>Select photos by clicking the upload area or dragging and dropping files/folders</li>
                          <li>Photos are automatically validated for format and size (max 50MB per image)</li>
                          <li>Each photo is processed to create optimized and thumbnail versions</li>
                          <li>Original quality is preserved alongside optimized versions</li>
                          <li>You can upload up to 1000 images per batch</li>
                        </ol>
                      </div>
                      <div className="bg-violet-50 rounded-lg p-4 border border-violet-200">
                        <h3 className="font-semibold text-violet-900 mb-2">Supported Formats</h3>
                        <p className="text-sm text-violet-700">
                          JPEG, PNG, WebP, GIF, BMP, TIFF, HEIC, HEIF
                        </p>
                      </div>
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <h3 className="font-semibold text-blue-900 mb-2">Automatic Processing</h3>
                        <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                          <li>Image optimization for faster loading</li>
                          <li>Thumbnail generation for gallery views</li>
                          <li>Metadata extraction (dimensions, size, format)</li>
                          <li>Duplicate detection</li>
                        </ul>
                      </div>
                      <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                        <h3 className="font-semibold text-green-900 mb-2">Tips</h3>
                        <ul className="text-sm text-green-700 space-y-1 list-disc list-inside">
                          <li>Drag entire folders for bulk upload</li>
                          <li>Monitor upload progress in real-time</li>
                          <li>Failed uploads can be retried individually</li>
                          <li>All photos are stored securely in your account</li>
                        </ul>
                      </div>
                    </div>
                  }
                  />
                </div>
              </div>
              <p className="text-gray-600">
                Drag and drop your images or click to browse
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-900 mb-1">Upload Photo</h2>
                <p className="text-sm text-gray-500">Select or drag and drop your images here</p>
              </div>
              <div 
                data-tour="upload-dropzone"
                className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 hover:border-violet-400 transition-colors overflow-hidden"
              >
                <UploadDropzone
                  onFilesSelected={onFilesSelected}
                  disabled={isUploading}
                  maxFiles={1000}
                  className="min-h-[300px]"
                />
              </div>
            </div>
          </div>

          {/* Right Section - Uploaded Photos (40%) */}
          <div className="w-[40%]" data-tour="uploaded-photos">
            <UploadedPhotosSidebar onRefresh={onRefresh} />
          </div>
        </div>
      </div>

      {/* Image Gallery Modal */}
      <ImageGalleryModal
        files={files}
        isOpen={showGalleryModal}
        onClose={onCloseModal}
        onStartUpload={onStartUpload}
        onRemove={onRemove}
        onCancelUpload={onCancelUpload}
        onRetryFailed={onRetryFailed}
        onClearFiles={onClearFiles}
        isUploading={isUploading}
        hasPending={hasPending}
        hasFailed={hasFailed}
        hasFiles={hasFiles}
        overallProgress={overallProgress}
        counts={counts}
      />
    </div>
  );
}

