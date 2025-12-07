import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ExpandableCard } from "./ExpandableCard";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AnnouncementCardProps {
  id: string;
  title: string;
  content: string;
  author: {
    name: string;
    avatar?: string;
  };
  authorId: string;
  createdAt: Date;
}

export function AnnouncementCard({
  id,
  title,
  content,
  author,
  authorId,
  createdAt,
}: AnnouncementCardProps) {
  const { isAdmin, userId } = useCurrentUser();
  const { toast } = useToast();
  const canDelete = isAdmin || userId === authorId;

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/announcements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      toast({
        title: "Announcement deleted",
        description: "The announcement has been removed.",
      });
    },
  });

  return (
    <Card className="border-l-4 border-l-primary" data-testid="card-announcement">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <Avatar className="h-9 w-9">
              <AvatarImage src={author.avatar} />
              <AvatarFallback>{author.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">{author.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(createdAt, { addSuffix: true })}
              </p>
            </div>
          </div>
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (confirm("Are you sure you want to delete this announcement?")) {
                  deleteMutation.mutate();
                }
              }}
              disabled={deleteMutation.isPending}
              className="text-destructive hover:text-destructive"
              data-testid="button-delete"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        <ExpandableCard 
          content={content} 
          maxLength={300}
          className="text-sm text-muted-foreground leading-relaxed"
        />
      </CardContent>
    </Card>
  );
}
