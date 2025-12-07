import { LessonCard } from "@/components/LessonCard";
import { LessonUploadDialog } from "@/components/LessonUploadDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Upload, FileText } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Lesson } from "@shared/schema";
import { useState } from "react";

export default function Lessons() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  
  const { data: lessons = [], isLoading } = useQuery<Lesson[]>({
    queryKey: ["/api/lessons"],
  });

  const { data: user } = useQuery<any>({
    queryKey: ["/api/auth/user"],
  });

  const filteredLessons = lessons.filter((lesson) =>
    lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lesson.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lesson.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold mb-2">Lessons & Resources</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Access study materials and previous lessons</p>
        </div>
        {user?.isAdmin && (
          <div className="flex-shrink-0">
            <Button onClick={() => setIsUploadDialogOpen(true)} data-testid="button-create-lesson">
              <Upload className="h-4 w-4 mr-2" />
              Create Lesson
            </Button>
          </div>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search lessons and resources..."
          className="pl-10"
          data-testid="input-search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading lessons...</p>
        </div>
      ) : filteredLessons.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <FileText className="h-16 w-16 text-muted-foreground/50" />
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold">
              {searchQuery ? "No lessons found" : "No lessons yet"}
            </h3>
            <p className="text-muted-foreground max-w-md">
              {searchQuery
                ? "Try adjusting your search to find what you're looking for."
                : "Create study materials, Bible study guides, and resources to share with the community."}
            </p>
          </div>
          {!searchQuery && user?.isAdmin && (
            <Button onClick={() => setIsUploadDialogOpen(true)} data-testid="button-upload-empty">
              <Upload className="h-4 w-4 mr-2" />
              Create Lesson
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLessons.map((lesson) => (
            <LessonCard key={lesson.id} {...lesson} />
          ))}
        </div>
      )}

      <LessonUploadDialog
        open={isUploadDialogOpen}
        onOpenChange={setIsUploadDialogOpen}
      />
    </div>
  );
}
