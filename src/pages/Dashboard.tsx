import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, BookOpen, Heart, MessageSquare } from "lucide-react";
import { Link } from "wouter";
import type { Announcement, Devotion, PrayerRequest, Discussion } from "@shared/schema";

export default function Dashboard() {
  const { data: announcements } = useQuery<Announcement[]>({
    queryKey: ["/api/announcements"],
  });
  
  const { data: devotions } = useQuery<Devotion[]>({
    queryKey: ["/api/devotions"],
  });
  
  const { data: prayers } = useQuery<PrayerRequest[]>({
    queryKey: ["/api/prayers"],
  });
  
  const { data: discussions } = useQuery<Discussion[]>({
    queryKey: ["/api/discussions"],
  });

  const stats = [
    {
      title: "Active Prayer Requests",
      value: prayers?.filter(p => !p.answeredAt).length || 0,
      icon: Heart,
      color: "text-red-500",
      link: "/prayers",
    },
    {
      title: "Recent Devotions",
      value: devotions?.length || 0,
      icon: BookOpen,
      color: "text-blue-500",
      link: "/devotions",
    },
    {
      title: "Active Discussions",
      value: discussions?.length || 0,
      icon: MessageSquare,
      color: "text-green-500",
      link: "/discussions",
    },
    {
      title: "Announcements",
      value: announcements?.length || 0,
      icon: Bell,
      color: "text-yellow-500",
      link: "/announcements",
    },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-semibold mb-2">Welcome Back</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Here's what's happening in the Good News community</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.link}>
            <Card className="hover-elevate cursor-pointer" data-testid={`card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
