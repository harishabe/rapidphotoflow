import { useState } from "react";
import { useUpload } from "../hooks/useUpload";
import { useToast } from "@/lib/ui/use-toast";
import { classifyAndOrganize } from "@/features/photos/api/classification-api";
import { UploadWithGalleryPresenter } from "../components/UploadWithGalleryPresenter";

export default function UploadWithGallery() {
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const { toast } = useToast();

  const {
    files,
    isUploading,
    overallProgress,
    counts,
    addFiles,
    removeFile,
    clearFiles,
    startUpload,
    cancelUpload,
    retryFailed,
  } = useUpload({
    onComplete: async (results) => {
      console.log("Upload complete:", results);

      if (results && results.length > 0) {
        toast({
          title: "Upload Complete",
          description: "Starting automatic classification and organization...",
        });

        try {
          // Extract photo IDs if available
          const photoIds = results.map((r: any) => r.id || r.data?.id).filter(Boolean);

          // Trigger classification and organization
          // If we have IDs, process only those. Otherwise process all unclassified.
          await classifyAndOrganize(photoIds.length > 0 ? photoIds : undefined);

          toast({
            title: "Organization Complete",
            description: `Successfully classified and organized ${results.length} photos.`,
            variant: "default",
          });
        } catch (error) {
          console.error("Auto-classification failed:", error);
          toast({
            title: "Auto-classification Failed",
            description: "Photos were uploaded but classification failed. You can try again from the dashboard.",
            variant: "destructive",
          });
        }
      }
    },
  });

  // Handle file selection - open modal when files are added
  const handleFilesSelected = (newFiles: FileList | File[]) => {
    const addedFiles = addFiles(newFiles);
    // Open modal if files were successfully added
    if (addedFiles.length > 0) {
      setShowGalleryModal(true);
    }
  };

  // Handle refresh after upload completes
  const handleRefresh = () => {
    // This will trigger a refetch in the sidebar component
    // The sidebar handles its own refresh logic
  };

  return (
    <UploadWithGalleryPresenter
      files={files}
      isUploading={isUploading}
      overallProgress={overallProgress}
      counts={counts}
      showGalleryModal={showGalleryModal}
      onFilesSelected={handleFilesSelected}
      onCloseModal={() => setShowGalleryModal(false)}
      onStartUpload={startUpload}
      onRemove={removeFile}
      onCancelUpload={cancelUpload}
      onRetryFailed={retryFailed}
      onClearFiles={clearFiles}
      onRefresh={handleRefresh}
    />
  );
}

