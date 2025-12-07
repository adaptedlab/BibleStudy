import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { AnnouncementCard } from "@/components/AnnouncementCard";
import { CreatePostDialog } from "@/components/CreatePostDialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";
import type { Announcement } from "@shared/schema";

export default function Announcements() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: announcements, isLoading } = useQuery<any[]>({
    queryKey: ["/api/announcements"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; content: string }) => {
      return await apiRequest("POST", "/api/announcements", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
    },
  });

  const filteredAnnouncements = announcements?.filter((announcement) => {
    const query = searchQuery.toLowerCase();
    return (
      announcement.title.toLowerCase().includes(query) ||
      announcement.content.toLowerCase().includes(query)
    );
  });

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold mb-2">Announcements</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Stay updated with community news</p>
        </div>
        <div className="flex-shrink-0">
          <CreatePostDialog
            type="announcement"
            onSubmit={(data) => createMutation.mutate(data)}
          />
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search announcements..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-testid="input-search"
        />
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <>
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </>
        ) : filteredAnnouncements && filteredAnnouncements.length > 0 ? (
          filteredAnnouncements.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              id={announcement.id}
              title={announcement.title}
              content={announcement.content}
              author={{
                name: announcement.author
                  ? `${announcement.author.firstName} ${announcement.author.lastName}`.trim() || "Community Member"
                  : "Community Member",
                avatar: announcement.author?.profileImageUrl || "",
              }}
              authorId={announcement.authorId}
              createdAt={new Date(announcement.createdAt)}
            />
          ))
        ) : (
          <p className="text-center text-muted-foreground py-8">
            {searchQuery ? "No announcements found matching your search" : "No announcements yet"}
          </p>
        )}
      </div>
    </div>
  );
}
