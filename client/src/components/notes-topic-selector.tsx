import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface NotesTopicSelectorProps {
  topics: { id: string; name: string }[];
  activeTopicId: string;
  onSelectTopic: (topicId: string) => void;
  onCreateTopic: (topicName: string) => void;
  onDeleteTopic: (topicId: string) => void;
}

export function NotesTopicSelector({
  topics,
  activeTopicId,
  onSelectTopic,
  onCreateTopic,
  onDeleteTopic,
}: NotesTopicSelectorProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newTopicName, setNewTopicName] = useState("");
  const { toast } = useToast();

  const handleCreateTopic = () => {
    if (!newTopicName.trim()) {
      toast({
        title: "Topic name required",
        description: "Please enter a name for the new topic",
        variant: "destructive",
      });
      return;
    }

    onCreateTopic(newTopicName);
    setNewTopicName("");
    setIsCreating(false);
  };

  const handleDeleteTopic = (e: React.MouseEvent, topicId: string) => {
    e.stopPropagation();
    if (topics.length === 1) {
      toast({
        title: "Cannot delete",
        description: "You must have at least one topic",
        variant: "destructive",
      });
      return;
    }
    onDeleteTopic(topicId);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Topics</p>
        {!isCreating && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCreating(true)}
            className="h-7"
            data-testid="button-add-topic"
          >
            <Plus className="w-3 h-3" />
          </Button>
        )}
      </div>

      {isCreating && (
        <div className="flex gap-2">
          <Input
            placeholder="Enter topic name..."
            value={newTopicName}
            onChange={(e) => setNewTopicName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreateTopic();
              if (e.key === "Escape") {
                setIsCreating(false);
                setNewTopicName("");
              }
            }}
            autoFocus
            data-testid="input-topic-name"
          />
          <Button
            size="sm"
            onClick={handleCreateTopic}
            className="h-9"
            data-testid="button-create-topic"
          >
            Create
          </Button>
        </div>
      )}

      <div className="space-y-2">
        {topics.map((topic) => (
          <button
            key={topic.id}
            onClick={() => onSelectTopic(topic.id)}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
              activeTopicId === topic.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary hover:bg-secondary/80"
            }`}
            data-testid={`button-topic-${topic.id}`}
          >
            <span className="truncate">{topic.name}</span>
            {topics.length > 1 && (
              <button
                onClick={(e) => handleDeleteTopic(e, topic.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                data-testid={`button-delete-topic-${topic.id}`}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
