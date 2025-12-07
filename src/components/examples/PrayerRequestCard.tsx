import { PrayerRequestCard } from "../PrayerRequestCard";

export default function PrayerRequestCardExample() {
  return (
    <div className="p-6 max-w-2xl space-y-4">
      <PrayerRequestCard
        id="1"
        title="Healing for my mother"
        description="Please pray for my mother who is recovering from surgery. We're trusting God for complete healing and restoration of her health."
        author={{ name: "David Martinez", avatar: "" }}
        createdAt={new Date(Date.now() - 1000 * 60 * 60 * 12)}
        status="active"
        category="Health"
        prayerCount={23}
        commentCount={8}
      />
      <PrayerRequestCard
        id="2"
        title="Job Interview Success"
        description="I have an important job interview next week. Praying for God's wisdom and favor during the process."
        author={{ name: "Rachel Kim", avatar: "" }}
        createdAt={new Date(Date.now() - 1000 * 60 * 60 * 24 * 30)}
        status="answered"
        category="Personal"
        prayerCount={45}
        commentCount={18}
        testimony="Praise God! I got the job! Thank you all for your prayers. God opened doors I never expected. His timing is perfect!"
      />
    </div>
  );
}
