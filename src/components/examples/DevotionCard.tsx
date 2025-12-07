import { DevotionCard } from "../DevotionCard";

export default function DevotionCardExample() {
  return (
    <div className="p-6 max-w-2xl">
      <DevotionCard
        id="1"
        verse="For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life."
        verseReference="John 3:16"
        reflection="This familiar verse reminds us of God's incredible love and sacrifice. Today, let's reflect on how this love transforms our daily lives and relationships with others."
        author={{ name: "Emily Chen", avatar: "" }}
        createdAt={new Date(Date.now() - 1000 * 60 * 60 * 5)}
      />
    </div>
  );
}
