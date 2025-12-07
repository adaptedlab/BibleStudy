import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";

interface CreatePostDialogProps {
  type: "announcement" | "devotion" | "prayer";
  onSubmit?: (data: any) => void;
}

export function CreatePostDialog({ type, onSubmit }: CreatePostDialogProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [verse, setVerse] = useState("");
  const [verseRef, setVerseRef] = useState("");
  const [category, setCategory] = useState("");

  const handleSubmit = () => {
    const data: any = { title, content };
    
    if (type === "devotion") {
      data.verse = verse;
      data.verseReference = verseRef;
    } else if (type === "prayer") {
      data.category = category;
    }

    onSubmit?.(data);
    setOpen(false);
    setTitle("");
    setContent("");
    setVerse("");
    setVerseRef("");
    setCategory("");
  };

  const getDialogContent = () => {
    switch (type) {
      case "announcement":
        return {
          title: "Create Announcement",
          description: "Share important updates with the community",
        };
      case "devotion":
        return {
          title: "Share Devotion",
          description: "Share a Bible verse and reflection",
        };
      case "prayer":
        return {
          title: "Submit Prayer Request",
          description: "Share your prayer need with the community",
        };
    }
  };

  const dialogContent = getDialogContent();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid={`button-create-${type}`}>
          <Plus className="h-4 w-4 mr-2" />
          New {type === "announcement" ? "Announcement" : type === "devotion" ? "Devotion" : "Prayer Request"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{dialogContent.title}</DialogTitle>
          <DialogDescription>{dialogContent.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder={`Enter ${type} title...`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              data-testid="input-title"
            />
          </div>

          {type === "devotion" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="verse">Bible Verse</Label>
                <Textarea
                  id="verse"
                  placeholder="Enter the verse text..."
                  value={verse}
                  onChange={(e) => setVerse(e.target.value)}
                  className="min-h-24"
                  data-testid="input-verse"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reference">Verse Reference</Label>
                <Input
                  id="reference"
                  placeholder="e.g., John 3:16"
                  value={verseRef}
                  onChange={(e) => setVerseRef(e.target.value)}
                  data-testid="input-reference"
                />
              </div>
            </>
          )}

          {type === "prayer" && (
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger data-testid="select-category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="family">Family</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="community">Community</SelectItem>
                  <SelectItem value="missions">Missions</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="content">
              {type === "devotion" ? "Reflection" : "Description"}
            </Label>
            <Textarea
              id="content"
              placeholder={`Enter ${type === "devotion" ? "your reflection" : "details"}...`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-32"
              data-testid="input-content"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} data-testid="button-cancel">
            Cancel
          </Button>
          <Button onClick={handleSubmit} data-testid="button-submit">
            Post {type === "announcement" ? "Announcement" : type === "devotion" ? "Devotion" : "Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
