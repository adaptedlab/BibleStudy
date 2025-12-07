import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DiscussionCard } from "@/components/DiscussionCard";
import { CreateDiscussionDialog } from "@/components/CreateDiscussionDialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search } from "lucide-react";
import type { Discussion } from "@shared/schema";

type DiscussionWithAuthor = Discussion & {
  author?: {
    firstName: string;
    lastName: string;
    email: string;
    profileImageUrl?: string;
  };
};

export default function Discussions() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Topics");
  
  const { data: discussions, isLoading } = useQuery<DiscussionWithAuthor[]>({
    queryKey: ["/api/discussions"],
  });

  const categories = [
    "All Topics",
    "Scripture Study",
    "Theology",
    "Prayer",
    "Evangelism",
    "Ministry",
  ];

  const filteredDiscussions = discussions?.filter((discussion) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      discussion.title.toLowerCase().includes(query) ||
      discussion.content.toLowerCase().includes(query);
    const matchesCategory =
      selectedCategory === "All Topics" || discussion.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold mb-2">Discussion Board</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Ask questions, share insights, and discuss faith together
          </p>
        </div>
        <div className="flex-shrink-0">
          <CreateDiscussionDialog />
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search discussions..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-testid="input-search"
        />
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
        <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          <TabsList className="inline-flex w-auto min-w-full md:grid md:grid-cols-6">
            {categories.map((category) => (
              <TabsTrigger key={category} value={category} className="flex-shrink-0 text-xs sm:text-sm">
                {category.split(" ")[0]}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {categories.map((category) => (
          <TabsContent key={category} value={category} className="mt-6 space-y-4">
            {isLoading ? (
              <>
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </>
            ) : filteredDiscussions && filteredDiscussions.length > 0 ? (
              filteredDiscussions.map((discussion) => (
                <DiscussionCard
                  key={discussion.id}
                  id={discussion.id}
                  title={discussion.title}
                  content={discussion.content}
                  author={{
                    name: discussion.author
                      ? `${discussion.author.firstName} ${discussion.author.lastName}`.trim() || "Community Member"
                      : "Community Member",
                    avatar: discussion.author?.profileImageUrl || "",
                  }}
                  authorId={discussion.authorId}
                  createdAt={new Date(discussion.createdAt)}
                  category={discussion.category}
                  replyCount={discussion.replyCount || 0}
                  likeCount={discussion.likeCount || 0}
                  lastReply={{
                    author: discussion.author
                      ? `${discussion.author.firstName} ${discussion.author.lastName}`.trim() || "Community Member"
                      : "Community Member",
                    timestamp: discussion.lastReplyAt ? new Date(discussion.lastReplyAt) : new Date(discussion.createdAt),
                  }}
                />
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">
                {searchQuery
                  ? "No discussions found matching your search"
                  : `No ${category === "All Topics" ? "" : category} discussions yet`}
              </p>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
