import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp } from "lucide-react";

interface ExpandableCardProps {
  content: string;
  maxLength?: number;
  className?: string;
}

export function ExpandableCard({ content, maxLength = 200, className = "" }: ExpandableCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const needsExpansion = content.length > maxLength;
  const displayContent = needsExpansion && !isExpanded 
    ? content.slice(0, maxLength) + "..." 
    : content;

  if (!needsExpansion) {
    return <p className={`${className} whitespace-pre-wrap`}>{content}</p>;
  }

  return (
    <div>
      <p className={`${className} whitespace-pre-wrap`}>{displayContent}</p>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsExpanded(!isExpanded)}
        className="mt-2 h-auto p-0 text-primary hover:text-primary/80"
        data-testid="button-expand"
      >
        {isExpanded ? (
          <>
            Show less <ChevronUp className="h-4 w-4 ml-1" />
          </>
        ) : (
          <>
            Read more <ChevronDown className="h-4 w-4 ml-1" />
          </>
        )}
      </Button>
    </div>
  );
}
