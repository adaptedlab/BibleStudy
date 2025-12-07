import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useToast } from "@/hooks/use-toast";

interface Comment {
  id: string;
  content: string;
  authorId: string;
  author?: {
    firstName: string;
    lastName: string;
    email: string;
    profileImageUrl?: string;
  };
  createdAt: Date;
}

interface CommentsSectionProps {
  entityType: string;
  entityId: string;
  isOpen: boolean;
  onClose?: () => void;
  showCloseButton?: boolean;
}

export function CommentsSection({ entityType, entityId, isOpen, onClose, showCloseButton = true }: CommentsSectionProps) {
  const [commentText, setCommentText] = useState("");
  const { user, isAdmin } = useCurrentUser();
  const { toast } = useToast();

  const { data: comments, isLoading } = useQuery<Comment[]>({
    queryKey: ["/api/comments", entityType, entityId],
    queryFn: async () => {
      const response = await fetch(`/api/comments/${entityType}/${entityId}`);
      if (!response.ok) throw new Error("Failed to fetch comments");
      return response.json();
    },
    enabled: isOpen,
  });

  const createCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      return await apiRequest("POST", "/api/comments", {
        content,
        entityType,
        entityId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/comments", entityType, entityId] });
      queryClient.invalidateQueries({ queryKey: ["/api/prayers"] });
      setCommentText("");
      toast({
        title: "Comment posted",
        description: "Your comment has been added.",
      });
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      return await apiRequest("DELETE", `/api/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/comments", entityType, entityId] });
      queryClient.invalidateQueries({ queryKey: ["/api/prayers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/discussions"] });
      toast({
        title: "Comment deleted",
        description: "The comment has been removed.",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim()) {
      createCommentMutation.mutate(commentText.trim());
    }
  };

  if (!isOpen) return null;

  return (
    <div className="mt-4 space-y-4 border-t pt-4" data-testid="section-comments">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Comments ({comments?.length || 0})</h4>
        {showCloseButton && onClose && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            data-testid="button-close-comments"
          >
            Close
          </Button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-2">
        <Textarea
          placeholder="Share your thoughts or encouragement..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          className="resize-none text-sm"
          rows={3}
          data-testid="textarea-comment"
        />
        <Button
          type="submit"
          size="sm"
          disabled={!commentText.trim() || createCommentMutation.isPending}
          data-testid="button-post-comment"
        >
          {createCommentMutation.isPending ? "Posting..." : "Post Comment"}
        </Button>
      </form>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {isLoading ? (
          <>
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </>
        ) : comments && comments.length > 0 ? (
          comments.map((comment) => (
            <Card key={comment.id} className="p-3" data-testid={`comment-${comment.id}`}>
              <div className="flex gap-3">
                <Avatar className="h-8 w-8 flex-shrink-0">
                  <AvatarImage src={comment.author?.profileImageUrl} />
                  <AvatarFallback>
                    {comment.author
                      ? `${comment.author.firstName?.charAt(0) || ""}${comment.author.lastName?.charAt(0) || ""}`.toUpperCase()
                      : "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div>
                      <p className="text-sm font-medium">
                        {comment.author
                          ? `${comment.author.firstName} ${comment.author.lastName}`.trim() || "Community Member"
                          : "Community Member"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                    {(isAdmin || user?.id === comment.authorId) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this comment?")) {
                            deleteCommentMutation.mutate(comment.id);
                          }
                        }}
                        disabled={deleteCommentMutation.isPending}
                        className="text-destructive hover:text-destructive h-8 w-8 p-0"
                        data-testid={`button-delete-comment-${comment.id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground break-words">{comment.content}</p>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <p className="text-center text-sm text-muted-foreground py-4">
            No comments yet. Be the first to comment!
          </p>
        )}
      </div>
    </div>
  );
}
