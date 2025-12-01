import { useToast } from "@/lib/hooks/use-toast";
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/lib/ui/toast";
import { Check } from "lucide-react";

export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="flex items-center gap-2.5">
              {/* Success Icon */}
              <div className="w-5 h-5 rounded-full bg-[#374151] flex items-center justify-center flex-shrink-0">
                <Check className="w-3 h-3 text-white" strokeWidth={2.5} />
              </div>

              {/* Content */}
              <div className="grid gap-0.5 flex-1">
                {title && (
                  <ToastTitle className="text-sm leading-[21px] font-medium text-[#374151]">
                    {title}
                  </ToastTitle>
                )}
                {description && (
                  <ToastDescription className="text-sm leading-[19.6px] text-[#3F3F3F]">
                    {description}
                  </ToastDescription>
                )}
              </div>
            </div>
            {action}
            <ToastClose />
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
