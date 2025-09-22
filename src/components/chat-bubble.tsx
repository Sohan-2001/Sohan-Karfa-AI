import { cn } from "@/lib/utils";
import { Bot, User, Trash2 } from "lucide-react";
import { Button } from "./ui/button";
import type { ConversationTurn } from "@/app/page";

type ChatBubbleProps = {
  turn: ConversationTurn;
  onDelete: () => void;
};

export function ChatBubble({ turn, onDelete }: ChatBubbleProps) {
  const isAi = turn.speaker === 'ai';
  
  return (
    <div className={cn(
      "group flex items-start gap-3 w-full",
      !isAi && "justify-end"
    )}>
       {isAi && (
        <div className="flex-shrink-0 size-8 rounded-full bg-muted flex items-center justify-center border">
          <Bot className="size-5 text-primary" />
        </div>
      )}

      {/* Delete button for AI messages, appears on hover */}
      {isAi && (
        <Button
          variant="ghost"
          size="icon"
          className="size-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
          onClick={onDelete}
          aria-label="Delete message"
        >
          <Trash2 className="size-4" />
        </Button>
      )}

      <div className={cn(
        "p-3 rounded-lg max-w-[80%] shadow-sm",
        isAi ? "bg-card border" : "bg-primary text-primary-foreground"
      )}>
        <p className="text-sm leading-relaxed">{turn.text}</p>
      </div>

       {/* Delete button for user messages, appears on hover */}
       {!isAi && (
        <Button
          variant="ghost"
          size="icon"
          className="size-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
          onClick={onDelete}
          aria-label="Delete message"
        >
          <Trash2 className="size-4" />
        </Button>
      )}

      {!isAi && (
        <div className="flex-shrink-0 size-8 rounded-full bg-accent flex items-center justify-center border">
          <User className="size-5 text-accent-foreground" />
        </div>
      )}
    </div>
  );
}
