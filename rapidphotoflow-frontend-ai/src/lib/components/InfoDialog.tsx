import { useState } from "react";
import { Info } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/lib/ui/dialog";
import { cn } from "@/lib/utils";

interface InfoDialogProps {
  title: string;
  content: React.ReactNode;
  triggerClassName?: string;
  iconClassName?: string;
}

export function InfoDialog({
  title,
  content,
  triggerClassName,
  iconClassName,
}: InfoDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center justify-center rounded-full p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors",
            triggerClassName
          )}
          aria-label="How it works"
        >
          <Info className={cn("w-4 h-4", iconClassName)} />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Info className="w-6 h-6 text-indigo-600" />
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="mt-4 space-y-4">{content}</div>
      </DialogContent>
    </Dialog>
  );
}

