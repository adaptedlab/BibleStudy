import { DiscussionCard } from "../DiscussionCard";

export default function DiscussionCardExample() {
  return (
    <div className="p-6 max-w-3xl">
      <DiscussionCard
        id="1"
        title="How do you apply Romans 12:2 in daily life?"
        content="I've been studying Romans 12:2 about being transformed by the renewing of our minds. I'm curious how others practically apply this verse in their everyday lives. What habits or practices help you renew your mind?"
        author={{ name: "Michael Chen", avatar: "" }}
        createdAt={new Date(Date.now() - 1000 * 60 * 60 * 4)}
        category="Scripture Study"
        replyCount={12}
        likeCount={8}
        lastReply={{
          author: "Sarah J.",
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
        }}
      />
    </div>
  );
}
