import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Bookmark, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface DevotionCardProps {
  id: string;
  verse: string;
  verseReference: string;
  reflection: string;
  author: {
    name: string;
    avatar?: string;
  };
  authorId: string;
  createdAt: Date;
  initialLiked?: boolean;
  initialSaved?: boolean;
}

export function DevotionCard({
  id,
  verse,
  verseReference,
  reflection,
  author,
  authorId,
  createdAt,
  initialLiked = false,
  initialSaved = false,
}: DevotionCardProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [saved, setSaved] = useState(initialSaved);
  const { isAdmin, userId } = useCurrentUser();
  const canDelete = isAdmin || userId === authorId;
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/devotions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/devotions"] });
      toast({
        title: "Devotion deleted",
        description: "The devotion has been removed.",
      });
    },
  });

  return (
    <Card className="hover-elevate" data-testid="card-devotion">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3 mb-4">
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
        
        <blockquote className="border-l-4 border-l-primary pl-4 py-2 bg-muted/30">
          <p className="font-serif text-lg italic text-foreground leading-relaxed mb-2">
            "{verse}"
          </p>
          <Badge variant="secondary" className="text-xs">
            {verseReference}
          </Badge>
        </blockquote>
      </CardHeader>
      
      <CardContent>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4 whitespace-pre-wrap">
          {reflection}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setLiked(!liked);
                console.log("Like toggled");
              }}
              className={liked ? "text-red-500" : ""}
              data-testid="button-like"
            >
              <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
              <span className="ml-1 text-xs">Encourage</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSaved(!saved);
                console.log("Save toggled");
              }}
              className={saved ? "text-primary" : ""}
              data-testid="button-save"
            >
              <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
              <span className="ml-1 text-xs">Save</span>
            </Button>
          </div>
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (confirm("Are you sure you want to delete this devotion?")) {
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
      </CardContent>
    </Card>
  );
}
