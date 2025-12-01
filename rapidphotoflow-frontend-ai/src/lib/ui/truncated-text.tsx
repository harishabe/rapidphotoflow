import { useRef, useEffect, useState } from "react";

interface TruncatedTextProps {
  text: string;
  className?: string;
}

/**
 * A component that displays truncated text with a tooltip that only appears
 * when the text actually exceeds the container width.
 * 
 * @param text - The text to display
 * @param className - Optional CSS classes to apply
 * 
 * @example
 * ```tsx
 * <TruncatedText 
 *   text="This is a very long text that might get truncated"
 *   className="truncate text-sm"
 * />
 * ```
 */
export function TruncatedText({ text, className }: TruncatedTextProps) {
  const textRef = useRef<HTMLSpanElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const element = textRef.current;
    if (element) {
      setIsTruncated(element.scrollWidth > element.clientWidth);
    }
  }, [text]);

  return (
    <span
      ref={textRef}
      className={className}
      title={isTruncated ? text : undefined}
    >
      {text}
    </span>
  );
}

