import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { User, Lesson } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserX, UserCheck, Trash2, Shield, MessageSquare, Heart, BookOpen, Sparkles, Megaphone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Admin() {
  const { toast } = useToast();
  const [confirmAction, setConfirmAction] = useState<{
    type: "ban" | "unban" | "deleteLesson" | "deleteContent";
    id: string;
    name: string;
    contentType?: string;
  } | null>(null);

  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: lessons, isLoading: lessonsLoading } = useQuery<any[]>({
    queryKey: ["/api/lessons"],
  });

  const { data: announcements, isLoading: announcementsLoading } = useQuery<any[]>({
    queryKey: ["/api/announcements"],
  });

  const { data: devotions, isLoading: devotionsLoading } = useQuery<any[]>({
    queryKey: ["/api/devotions"],
  });

  const { data: prayers, isLoading: prayersLoading } = useQuery<any[]>({
    queryKey: ["/api/prayers"],
  });

  const { data: discussions, isLoading: discussionsLoading } = useQuery<any[]>({
    queryKey: ["/api/discussions"],
  });

  const { data: praiseReports, isLoading: praiseLoading } = useQuery<any[]>({
    queryKey: ["/api/praise-reports"],
  });

  const banUserMutation = useMutation({
    mutationFn: (userId: string) => apiRequest("POST", `/api/admin/users/${userId}/ban`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "User banned",
        description: "The user has been successfully banned.",
      });
      setConfirmAction(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to ban user. Please try again.",
        variant: "destructive",
      });
    },
  });

  const unbanUserMutation = useMutation({
    mutationFn: (userId: string) => apiRequest("POST", `/api/admin/users/${userId}/unban`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "User unbanned",
        description: "The user has been successfully unbanned.",
      });
      setConfirmAction(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to unban user. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteLessonMutation = useMutation({
    mutationFn: (lessonId: string) => apiRequest("DELETE", `/api/lessons/${lessonId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
      toast({
        title: "Lesson deleted",
        description: "The lesson has been successfully deleted.",
      });
      setConfirmAction(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete lesson. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteContentMutation = useMutation({
    mutationFn: ({ id, type }: { id: string; type: string }) => {
      const endpoints: Record<string, string> = {
        announcement: `/api/announcements/${id}`,
        devotion: `/api/devotions/${id}`,
        prayer: `/api/prayers/${id}`,
        discussion: `/api/discussions/${id}`,
        praise: `/api/praise-reports/${id}`,
      };
      return apiRequest("DELETE", endpoints[type]);
    },
    onSuccess: (_, variables) => {
      const queryKeys: Record<string, string> = {
        announcement: "/api/announcements",
        devotion: "/api/devotions",
        prayer: "/api/prayers",
        discussion: "/api/discussions",
        praise: "/api/praise-reports",
      };
      queryClient.invalidateQueries({ queryKey: [queryKeys[variables.type]] });
      toast({
        title: "Content deleted",
        description: "The content has been successfully deleted.",
      });
      setConfirmAction(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete content. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleConfirm = () => {
    if (!confirmAction) return;

    switch (confirmAction.type) {
      case "ban":
        banUserMutation.mutate(confirmAction.id);
        break;
      case "unban":
        unbanUserMutation.mutate(confirmAction.id);
        break;
      case "deleteLesson":
        deleteLessonMutation.mutate(confirmAction.id);
        break;
      case "deleteContent":
        if (confirmAction.contentType) {
          deleteContentMutation.mutate({ id: confirmAction.id, type: confirmAction.contentType });
        }
        break;
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-6 max-w-6xl">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="w-6 h-6 text-primary" />
        <h1 className="text-3xl font-bold font-serif">Admin Dashboard</h1>
      </div>

      <Tabs defaultValue="users" className="space-y-4">
        <div className="overflow-x-auto -mx-6 px-6 md:mx-0 md:px-0">
          <TabsList className="inline-flex w-auto min-w-full md:grid md:grid-cols-7" data-testid="tabs-admin">
            <TabsTrigger value="users" data-testid="tab-users" className="flex-shrink-0">Users</TabsTrigger>
            <TabsTrigger value="announcements" data-testid="tab-announcements" className="flex-shrink-0">Announcements</TabsTrigger>
            <TabsTrigger value="devotions" data-testid="tab-devotions" className="flex-shrink-0">Devotions</TabsTrigger>
            <TabsTrigger value="prayers" data-testid="tab-prayers" className="flex-shrink-0">Prayers</TabsTrigger>
            <TabsTrigger value="discussions" data-testid="tab-discussions" className="flex-shrink-0">Discussions</TabsTrigger>
            <TabsTrigger value="praise" data-testid="tab-praise" className="flex-shrink-0">Praise</TabsTrigger>
            <TabsTrigger value="lessons" data-testid="tab-lessons" className="flex-shrink-0">Lessons</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="users" className="space-y-4">
          {usersLoading ? (
            <p className="text-muted-foreground">Loading users...</p>
          ) : (
            <div className="grid gap-4">
              {users?.map((user) => (
                <Card key={user.id} data-testid={`card-user-${user.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {user.firstName} {user.lastName}
                          {user.isAdmin && (
                            <Badge variant="default" data-testid={`badge-admin-${user.id}`}>
                              <Shield className="w-3 h-3 mr-1" />
                              Admin
                            </Badge>
                          )}
                          {user.status === "banned" && (
                            <Badge variant="destructive" data-testid={`badge-banned-${user.id}`}>
                              Banned
                            </Badge>
                          )}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1" data-testid={`text-email-${user.id}`}>
                          {user.email}
                        </p>
                      </div>
                      {!user.isAdmin && (
                        <div className="flex gap-2">
                          {user.status === "active" ? (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() =>
                                setConfirmAction({
                                  type: "ban",
                                  id: user.id,
                                  name: `${user.firstName} ${user.lastName}`,
                                })
                              }
                              data-testid={`button-ban-${user.id}`}
                            >
                              <UserX className="w-4 h-4 mr-2" />
                              Ban User
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setConfirmAction({
                                  type: "unban",
                                  id: user.id,
                                  name: `${user.firstName} ${user.lastName}`,
                                })
                              }
                              data-testid={`button-unban-${user.id}`}
                            >
                              <UserCheck className="w-4 h-4 mr-2" />
                              Unban User
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="announcements" className="space-y-4">
          {announcementsLoading ? (
            <p className="text-muted-foreground">Loading announcements...</p>
          ) : (
            <div className="grid gap-4">
              {announcements?.map((item) => (
                <Card key={item.id} data-testid={`card-announcement-${item.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Megaphone className="w-4 h-4" />
                          {item.title}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          By {item.author ? `${item.author.firstName} ${item.author.lastName}` : "Unknown"} • {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        </p>
                        <p className="text-sm mt-2 line-clamp-2">{item.content}</p>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                          setConfirmAction({
                            type: "deleteContent",
                            id: item.id,
                            name: item.title,
                            contentType: "announcement",
                          })
                        }
                        data-testid={`button-delete-announcement-${item.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="devotions" className="space-y-4">
          {devotionsLoading ? (
            <p className="text-muted-foreground">Loading devotions...</p>
          ) : (
            <div className="grid gap-4">
              {devotions?.map((item) => (
                <Card key={item.id} data-testid={`card-devotion-${item.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <BookOpen className="w-4 h-4" />
                          {item.title}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          By {item.author ? `${item.author.firstName} ${item.author.lastName}` : "Unknown"} • {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        </p>
                        <Badge variant="secondary" className="mt-2">{item.verseReference}</Badge>
                        <p className="text-sm mt-2 line-clamp-2 italic">"{item.verse}"</p>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                          setConfirmAction({
                            type: "deleteContent",
                            id: item.id,
                            name: item.title,
                            contentType: "devotion",
                          })
                        }
                        data-testid={`button-delete-devotion-${item.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="prayers" className="space-y-4">
          {prayersLoading ? (
            <p className="text-muted-foreground">Loading prayer requests...</p>
          ) : (
            <div className="grid gap-4">
              {prayers?.map((item) => (
                <Card key={item.id} data-testid={`card-prayer-${item.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Heart className="w-4 h-4" />
                          {item.title}
                          {item.status === "answered" && (
                            <Badge variant="default" className="ml-2">Answered</Badge>
                          )}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          By {item.author ? `${item.author.firstName} ${item.author.lastName}` : "Unknown"} • {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        </p>
                        <p className="text-sm mt-2 line-clamp-2">{item.description}</p>
                        {item.category && <Badge variant="outline" className="mt-2">{item.category}</Badge>}
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                          setConfirmAction({
                            type: "deleteContent",
                            id: item.id,
                            name: item.title,
                            contentType: "prayer",
                          })
                        }
                        data-testid={`button-delete-prayer-${item.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="discussions" className="space-y-4">
          {discussionsLoading ? (
            <p className="text-muted-foreground">Loading discussions...</p>
          ) : (
            <div className="grid gap-4">
              {discussions?.map((item) => (
                <Card key={item.id} data-testid={`card-discussion-${item.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <MessageSquare className="w-4 h-4" />
                          {item.title}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          By {item.author ? `${item.author.firstName} ${item.author.lastName}` : "Unknown"} • {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        </p>
                        <p className="text-sm mt-2 line-clamp-2">{item.content}</p>
                        <Badge variant="outline" className="mt-2">{item.category}</Badge>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                          setConfirmAction({
                            type: "deleteContent",
                            id: item.id,
                            name: item.title,
                            contentType: "discussion",
                          })
                        }
                        data-testid={`button-delete-discussion-${item.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="praise" className="space-y-4">
          {praiseLoading ? (
            <p className="text-muted-foreground">Loading praise reports...</p>
          ) : (
            <div className="grid gap-4">
              {praiseReports?.map((item) => (
                <Card key={item.id} data-testid={`card-praise-${item.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Sparkles className="w-4 h-4" />
                          {item.title}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          By {item.author ? `${item.author.firstName} ${item.author.lastName}` : "Unknown"} • {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        </p>
                        <p className="text-sm mt-2 line-clamp-2">{item.content}</p>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                          setConfirmAction({
                            type: "deleteContent",
                            id: item.id,
                            name: item.title,
                            contentType: "praise",
                          })
                        }
                        data-testid={`button-delete-praise-${item.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="lessons" className="space-y-4">
          {lessonsLoading ? (
            <p className="text-muted-foreground">Loading lessons...</p>
          ) : (
            <div className="grid gap-4">
              {lessons?.map((lesson) => (
                <Card key={lesson.id} data-testid={`card-lesson-${lesson.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg" data-testid={`text-lesson-title-${lesson.id}`}>
                          {lesson.title}
                        </CardTitle>
                        {lesson.description && (
                          <p className="text-sm text-muted-foreground mt-1" data-testid={`text-lesson-desc-${lesson.id}`}>
                            {lesson.description}
                          </p>
                        )}
                        <div className="flex gap-2 mt-2">
                          {lesson.tags?.map((tag: string) => (
                            <Badge key={tag} variant="secondary">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                          setConfirmAction({
                            type: "deleteLesson",
                            id: lesson.id,
                            name: lesson.title,
                          })
                        }
                        data-testid={`button-delete-lesson-${lesson.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent data-testid="dialog-confirm-action">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.type === "ban" && "Ban User"}
              {confirmAction?.type === "unban" && "Unban User"}
              {confirmAction?.type === "deleteLesson" && "Delete Lesson"}
              {confirmAction?.type === "deleteContent" && "Delete Content"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === "ban" &&
                `Are you sure you want to ban ${confirmAction.name}? They will no longer be able to access the platform.`}
              {confirmAction?.type === "unban" &&
                `Are you sure you want to unban ${confirmAction.name}? They will regain access to the platform.`}
              {confirmAction?.type === "deleteLesson" &&
                `Are you sure you want to delete "${confirmAction.name}"? This action cannot be undone.`}
              {confirmAction?.type === "deleteContent" &&
                `Are you sure you want to delete "${confirmAction.name}"? This action cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-action">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirm}
              data-testid="button-confirm-action"
              className={confirmAction?.type === "deleteLesson" || confirmAction?.type === "deleteContent" || confirmAction?.type === "ban" ? "bg-destructive hover:bg-destructive/90" : ""}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
