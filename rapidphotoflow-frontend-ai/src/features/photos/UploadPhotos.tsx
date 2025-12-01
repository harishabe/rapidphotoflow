import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { UploadDropzone } from "./components";
import { useUploadPhoto } from "./services/photos-service";
import { useToast } from "@/lib/ui/use-toast";
import type { UploadProgress } from "./model/photo.model";

export default function UploadPhotos() {
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const { mutateAsync: uploadPhoto, isPending } = useUploadPhoto();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleFilesSelected = useCallback(
    async (files: File[]) => {
      const newUploads: UploadProgress[] = files.map((file, index) => ({
        fileId: `${Date.now()}-${index}`,
        filename: file.name,
        progress: 0,
        status: "pending",
      }));

      setUploads((prev) => [...prev, ...newUploads]);

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const uploadId = newUploads[i].fileId;

        try {
          setUploads((prev) =>
            prev.map((u) =>
              u.fileId === uploadId ? { ...u, status: "uploading", progress: 10 } : u
            )
          );

          const progressInterval = setInterval(() => {
            setUploads((prev) =>
              prev.map((u) =>
                u.fileId === uploadId && u.status === "uploading"
                  ? { ...u, progress: Math.min(u.progress + 15, 90) }
                  : u
              )
            );
          }, 200);

          await uploadPhoto(file);
          clearInterval(progressInterval);

          setUploads((prev) =>
            prev.map((u) =>
              u.fileId === uploadId ? { ...u, status: "completed", progress: 100 } : u
            )
          );
        } catch (error) {
          setUploads((prev) =>
            prev.map((u) =>
              u.fileId === uploadId
                ? { ...u, status: "failed", errorMessage: error instanceof Error ? error.message : "Upload failed" }
                : u
            )
          );
        }
      }

      toast({
        title: "Upload complete",
        description: `${files.length} photo${files.length > 1 ? "s" : ""} uploaded successfully.`,
      });
    },
    [uploadPhoto, toast]
  );

  const handleCancel = () => {
    setUploads([]);
  };

  const handleNext = () => {
    navigate("/processing");
  };

  return (
    <div className="max-w-xl mx-auto">
      <UploadDropzone
        onFilesSelected={handleFilesSelected}
        uploads={uploads}
        isUploading={isPending}
        onCancel={handleCancel}
        onNext={handleNext}
      />
    </div>
  );
}
