import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageCircle, ThumbsUp, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { useLocation } from "wouter";
import { ExpandableCard } from "./ExpandableCard";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface DiscussionCardProps {
  id: string;
  title: string;
  content: string;
  author: {
    name: string;
    avatar?: string;
  };
  authorId: string;
  createdAt: Date;
  category: string;
  replyCount: number;
  likeCount?: number;
  lastReply?: {
    author: string;
    timestamp: Date;
  };
}

export function DiscussionCard({
  id,
  title,
  content,
  author,
  authorId,
  createdAt,
  category,
  replyCount,
  likeCount = 0,
  lastReply,
}: DiscussionCardProps) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(likeCount);
  const { isAdmin, userId } = useCurrentUser();
  const canDelete = isAdmin || userId === authorId;
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleLike = () => {
    setLiked(!liked);
    setLikes(liked ? likes - 1 : likes + 1);
    console.log("Like toggled");
  };

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/discussions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/discussions"] });
      toast({
        title: "Discussion deleted",
        description: "The discussion has been removed.",
      });
    },
  });

  return (
    <Card 
      className="hover-elevate cursor-pointer" 
      data-testid="card-discussion"
      onClick={() => setLocation(`/discussions/${id}`)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4 mb-3">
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
          <Badge variant="secondary" className="text-xs">
            {category}
          </Badge>
        </div>
        <h3 className="font-semibold text-lg">{title}</h3>
      </CardHeader>

      <CardContent className="pb-3">
        <ExpandableCard 
          content={content} 
          maxLength={150}
          className="text-sm text-muted-foreground leading-relaxed"
        />
      </CardContent>

      <CardFooter className="flex items-center justify-between pt-0">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleLike();
            }}
            className={liked ? "text-primary" : ""}
            data-testid="button-like"
          >
            <ThumbsUp className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
            <span className="ml-1 text-xs">{likes}</span>
          </Button>
          <div className="flex items-center gap-1 text-muted-foreground">
            <MessageCircle className="h-4 w-4" />
            <span className="text-xs">{replyCount} replies</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {lastReply && (
            <p className="text-xs text-muted-foreground">
              Last reply by {lastReply.author}{" "}
              {formatDistanceToNow(lastReply.timestamp, { addSuffix: true })}
            </p>
          )}
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                if (confirm("Are you sure you want to delete this discussion?")) {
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
      </CardFooter>
    </Card>
  );
}
