import { cn } from "@/lib/utils";
import { Bot, User } from "lucide-react";

type ChatBubbleProps = {
  speaker: 'user' | 'ai';
  text: string;
};

export function ChatBubble({ speaker, text }: ChatBubbleProps) {
  const isAi = speaker === 'ai';
  
  return (
    <div className={cn(
      "flex items-start gap-3 w-full",
      !isAi && "justify-end"
    )}>
      {isAi && (
        <div className="flex-shrink-0 size-8 rounded-full bg-muted flex items-center justify-center border">
          <Bot className="size-5 text-primary" />
        </div>
      )}
      <div className={cn(
        "p-3 rounded-lg max-w-[80%] shadow-sm",
        isAi ? "bg-card border" : "bg-primary text-primary-foreground"
      )}>
        <p className="text-sm leading-relaxed">{text}</p>
      </div>
      {!isAi && (
        <div className="flex-shrink-0 size-8 rounded-full bg-accent flex items-center justify-center border">
          <User className="size-5 text-accent-foreground" />
        </div>
      )}
    </div>
  );
}
