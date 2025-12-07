import { CreatePostDialog } from "../CreatePostDialog";

export default function CreatePostDialogExample() {
  return (
    <div className="p-6 flex gap-4">
      <CreatePostDialog type="announcement" />
      <CreatePostDialog type="devotion" />
      <CreatePostDialog type="prayer" />
    </div>
  );
}
