import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Lesson } from "@shared/schema";
import { useLocation } from "wouter";

export function LessonCard({
  id,
  title,
  content,
  createdAt,
  tags,
}: Lesson) {
  const [, setLocation] = useLocation();

  return (
    <Card 
      className="hover-elevate active-elevate-2 cursor-pointer" 
      data-testid={`card-lesson-${id}`}
      onClick={() => setLocation(`/lessons/${id}`)}
    >
      <CardContent className="pt-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="bg-primary/10 rounded-lg p-3">
            <BookOpen className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base mb-1">{title}</h3>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(createdAt, { addSuffix: true })}
            </p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
          {content}
        </p>

        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
