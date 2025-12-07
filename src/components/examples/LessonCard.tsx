import { LessonCard } from "../LessonCard";

export default function LessonCardExample() {
  return (
    <div className="p-6 max-w-sm">
      <LessonCard
        id="1"
        title="Romans Study Guide - Week 1"
        description="Introduction to Paul's letter to the Romans. Covers chapters 1-3 with discussion questions."
        fileCount={2}
        createdAt={new Date(Date.now() - 1000 * 60 * 60 * 24 * 2)}
        tags={["Romans", "Study Guide"]}
        fileType="pdf"
      />
    </div>
  );
}
