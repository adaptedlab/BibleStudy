import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface LessonUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LessonUploadDialog({ open, onOpenChange }: LessonUploadDialogProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const { toast } = useToast();

  const createLessonMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; tags?: string[] }) => {
      return await apiRequest("POST", "/api/lessons", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
      toast({
        title: "Lesson created!",
        description: "Your lesson has been shared with the community.",
      });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Creation failed",
        description: "There was an error creating your lesson. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setTitle("");
    setContent("");
    setTags("");
    onOpenChange(false);
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      toast({
        title: "Missing title",
        description: "Please provide a title for your lesson.",
        variant: "destructive",
      });
      return;
    }

    if (!content.trim()) {
      toast({
        title: "Missing content",
        description: "Please provide content for your lesson.",
        variant: "destructive",
      });
      return;
    }

    const tagArray = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    createLessonMutation.mutate({
      title,
      content,
      tags: tagArray.length > 0 ? tagArray : undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Lesson</DialogTitle>
          <DialogDescription>
            Share Bible study guides and teaching materials with the community
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Lesson Title *</Label>
            <Input
              id="title"
              placeholder="e.g., Introduction to Romans"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              data-testid="input-lesson-title"
            />
          </div>

          <div>
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              placeholder="e.g., Romans, New Testament, Gospel"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              data-testid="input-lesson-tags"
            />
          </div>

          <div>
            <Label htmlFor="content">Lesson Content *</Label>
            <Textarea
              id="content"
              placeholder="Write your lesson content here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={12}
              data-testid="input-lesson-content"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} data-testid="button-cancel">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createLessonMutation.isPending}
            data-testid="button-submit-lesson"
          >
            {createLessonMutation.isPending ? "Creating..." : "Create Lesson"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
