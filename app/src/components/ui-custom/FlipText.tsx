import { cn } from "@/lib/utils";

interface FlipTextProps {
  front: string;
  back: string;
  className?: string;
}

export function FlipText({ front, back, className }: FlipTextProps) {
  return (
    <span className={cn("flip-container", className)}>
      <span className="flip-word flip-word-front">{front}</span>
      <span className="flip-word flip-word-back">{back}</span>
    </span>
  );
}
