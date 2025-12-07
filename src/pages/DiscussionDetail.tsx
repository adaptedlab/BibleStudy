import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { CommentsSection } from "@/components/CommentsSection";
import type { Discussion } from "@shared/schema";

type DiscussionWithAuthor = Discussion & {
  author?: {
    firstName: string;
    lastName: string;
    email: string;
    profileImageUrl?: string;
  };
};

export default function DiscussionDetail() {
  const [, params] = useRoute("/discussions/:id");
  const discussionId = params?.id;

  const { data: discussion, isLoading } = useQuery<DiscussionWithAuthor>({
    queryKey: ["/api/discussions", discussionId],
    queryFn: async () => {
      const response = await fetch(`/api/discussions/${discussionId}`);
      if (!response.ok) throw new Error("Failed to fetch discussion");
      return response.json();
    },
    enabled: !!discussionId,
  });

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!discussion) {
    return (
      <div className="p-4 md:p-6 text-center max-w-4xl mx-auto">
        <p className="text-muted-foreground">Discussion not found</p>
        <Link href="/discussions">
          <Button variant="ghost" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Discussions
          </Button>
        </Link>
      </div>
    );
  }

  const authorName = discussion.author
    ? `${discussion.author.firstName} ${discussion.author.lastName}`.trim() || "Community Member"
    : "Community Member";

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto">
      <Link href="/discussions">
        <Button variant="ghost" size="sm" data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Discussions
        </Button>
      </Link>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={discussion.author?.profileImageUrl} />
                <AvatarFallback>
                  {authorName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{authorName}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(discussion.createdAt), { addSuffix: true })}
                </p>
              </div>
            </div>
            <Badge variant="secondary">{discussion.category}</Badge>
          </div>

          <div>
            <h1 className="text-2xl font-serif font-semibold mb-3" data-testid="text-discussion-title">
              {discussion.title}
            </h1>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="prose prose-sm max-w-none">
            <p className="text-muted-foreground whitespace-pre-wrap" data-testid="text-discussion-content">
              {discussion.content}
            </p>
          </div>

          <CommentsSection
            entityType="discussion"
            entityId={discussion.id}
            isOpen={true}
            showCloseButton={false}
          />
        </CardContent>
      </Card>
    </div>
  );
}
