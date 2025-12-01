import { useProcessingQueue, useRetryProcessing } from "./services/photos-service";
import { ProcessingQueuePresenter } from "./components/ProcessingQueuePresenter";
import { useToast } from "@/lib/ui/use-toast";

export default function ProcessingQueue() {
  const { data, isLoading, error, refetch } = useProcessingQueue();
  const { mutate: retryProcessing } = useRetryProcessing();
  const { toast } = useToast();

  const handleRetry = (photoId: string) => {
    retryProcessing(photoId, {
      onSuccess: () => toast({ title: "Retry initiated" }),
      onError: () => toast({ title: "Retry failed", variant: "destructive" }),
    });
  };

  const items = data?.items || [];
  const summary = data?.summary || { queued: 0, processing: 0, completed: 0, failed: 0 };

  return (
    <ProcessingQueuePresenter
      items={items}
      summary={summary}
      isLoading={isLoading}
      error={error}
      onRefresh={refetch}
      onRetry={handleRetry}
    />
  );
}
