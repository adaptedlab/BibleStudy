import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, CheckCircle, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CommentsSection } from "./CommentsSection";

interface PrayerRequestCardProps {
  id: string;
  title: string;
  description: string;
  author: {
    name: string;
    avatar?: string;
  };
  authorId: string;
  createdAt: Date;
  status: "active" | "answered";
  category?: string;
  prayerCount?: number;
  commentCount?: number;
  testimony?: string;
  onMarkAnswered?: (id: string, testimony: string) => void;
}

export function PrayerRequestCard({
  id,
  title,
  description,
  author,
  authorId,
  createdAt,
  status,
  category,
  prayerCount = 0,
  commentCount = 0,
  testimony,
  onMarkAnswered,
}: PrayerRequestCardProps) {
  const [prayed, setPrayed] = useState(false);
  const [prayers, setPrayers] = useState(prayerCount);
  const [showComments, setShowComments] = useState(false);
  const { isAdmin, userId } = useCurrentUser();
  const canDelete = isAdmin || userId === authorId;
  const { toast } = useToast();

  const handlePray = () => {
    setPrayed(!prayed);
    setPrayers(prayed ? prayers - 1 : prayers + 1);
    console.log("Prayer support toggled");
  };

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/prayers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prayers"] });
      toast({
        title: "Prayer request deleted",
        description: "The prayer request has been removed.",
      });
    },
  });

  return (
    <Card
      className={status === "answered" ? "border-l-4 border-l-green-500" : ""}
      data-testid={`card-prayer-${status}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4 mb-2">
          <div className="flex items-center gap-3">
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
          <div className="flex gap-2">
            {category && (
              <Badge variant="outline" className="text-xs">
                {category}
              </Badge>
            )}
            <Badge
              variant={status === "answered" ? "default" : "secondary"}
              className={status === "answered" ? "bg-green-500 hover:bg-green-600" : ""}
            >
              {status === "answered" ? (
                <>
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Answered
                </>
              ) : (
                "Active"
              )}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-3">
          {description}
        </p>

        {status === "answered" && testimony && (
          <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-md p-3 mt-3">
            <p className="text-sm font-medium text-green-900 dark:text-green-100 mb-1 flex items-center gap-1">
              <CheckCircle className="h-4 w-4" />
              Praise Report
            </p>
            <p className="text-sm text-green-800 dark:text-green-200">{testimony}</p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center gap-2 pt-0">
        <Button
          variant="ghost"
          size="sm"
          onClick={handlePray}
          className={prayed ? "text-primary" : ""}
          data-testid="button-pray"
        >
          <Heart className={`h-4 w-4 ${prayed ? "fill-current" : ""}`} />
          <span className="ml-1 text-xs">{prayers} Praying</span>
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setShowComments(!showComments)}
          data-testid="button-comment"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="ml-1 text-xs">{commentCount} Comments</span>
        </Button>
        {status === "active" && onMarkAnswered && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const testimonyText = prompt("Share how God answered this prayer:");
              if (testimonyText) {
                onMarkAnswered(id, testimonyText);
              }
            }}
            className="ml-auto"
            data-testid="button-mark-answered"
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Mark as Answered
          </Button>
        )}
        {canDelete && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (confirm("Are you sure you want to delete this prayer request?")) {
                deleteMutation.mutate();
              }
            }}
            disabled={deleteMutation.isPending}
            className={`text-destructive hover:text-destructive ${status === "active" && onMarkAnswered ? "" : "ml-auto"}`}
            data-testid="button-delete"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </CardFooter>
      
      <CommentsSection
        entityType="prayer"
        entityId={id}
        isOpen={showComments}
        onClose={() => setShowComments(false)}
      />
    </Card>
  );
}
