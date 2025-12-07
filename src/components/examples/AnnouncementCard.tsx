import { AnnouncementCard } from "../AnnouncementCard";

export default function AnnouncementCardExample() {
  return (
    <div className="p-6 max-w-2xl">
      <AnnouncementCard
        id="1"
        title="Bible Study Canceled This Week"
        content="Due to the holiday weekend, our regular Thursday evening Bible study will be canceled. We'll resume next week at our usual time. Have a blessed weekend!"
        author={{ name: "Pastor Mike", avatar: "" }}
        createdAt={new Date(Date.now() - 1000 * 60 * 60 * 3)}
        attachmentCount={2}
      />
    </div>
  );
}
