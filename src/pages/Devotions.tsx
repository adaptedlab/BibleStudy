import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { DevotionCard } from "@/components/DevotionCard";
import { CreatePostDialog } from "@/components/CreatePostDialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";
import type { Devotion } from "@shared/schema";

export default function Devotions() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: devotions, isLoading } = useQuery<any[]>({
    queryKey: ["/api/devotions"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; verse: string; verseReference: string }) => {
      return await apiRequest("POST", "/api/devotions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/devotions"] });
    },
  });

  const filteredDevotions = devotions?.filter((devotion) => {
    const query = searchQuery.toLowerCase();
    return (
      devotion.title.toLowerCase().includes(query) ||
      devotion.verse.toLowerCase().includes(query) ||
      devotion.verseReference.toLowerCase().includes(query) ||
      devotion.content.toLowerCase().includes(query)
    );
  });

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold mb-2">Devotions</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Daily reflections and spiritual insights</p>
        </div>
        <div className="flex-shrink-0">
          <CreatePostDialog
            type="devotion"
            onSubmit={(data) => createMutation.mutate(data)}
          />
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search devotions..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-testid="input-search"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isLoading ? (
          <>
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </>
        ) : filteredDevotions && filteredDevotions.length > 0 ? (
          filteredDevotions.map((devotion) => (
            <DevotionCard
              key={devotion.id}
              id={devotion.id}
              verse={devotion.verse}
              verseReference={devotion.verseReference}
              reflection={devotion.content}
              author={{
                name: devotion.author
                  ? `${devotion.author.firstName} ${devotion.author.lastName}`.trim() || "Community Member"
                  : "Community Member",
                avatar: devotion.author?.profileImageUrl || "",
              }}
              authorId={devotion.authorId}
              createdAt={new Date(devotion.createdAt)}
            />
          ))
        ) : (
          <p className="text-center text-muted-foreground py-8 col-span-2">
            {searchQuery ? "No devotions found matching your search" : "No devotions yet"}
          </p>
        )}
      </div>
    </div>
  );
}
