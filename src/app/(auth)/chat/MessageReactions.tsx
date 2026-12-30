import type { ChatMessage } from '@/lib/api/chatApi';
import { REACTION_EMOJIS, handleReaction, reactionGroups } from './reactions';

interface Props {
  messageId: number;
  reactions: ChatMessage['reactions'];
  currentUserId: number;
  align: 'left' | 'right';
  pickerOpen: boolean;
  onPickerChange: (open: boolean) => void;
}

export const MessageReactions = ({
  messageId,
  reactions,
  currentUserId,
  align,
  pickerOpen,
  onPickerChange,
}: Props) => (
  <div
    className={`relative mt-1 flex flex-wrap items-center gap-1 ${align === 'right' ? 'justify-end' : ''}`}
    onClick={(e) => e.stopPropagation()}>
    {reactionGroups(reactions, currentUserId).map(({ emoji, count, userReacted }) => (
      <button
        key={emoji}
        onClick={() => handleReaction(messageId, emoji, userReacted)}
        className={`rounded-full border px-2 py-0.5 text-xs transition-colors ${
          userReacted
            ? 'border-primary bg-primary/20'
            : 'border-border bg-secondary hover:bg-secondary/80'
        }`}>
        {emoji} {count}
      </button>
    ))}
    <button
      onClick={() => onPickerChange(!pickerOpen)}
      className="rounded-full border px-2 py-0.5 text-xs font-bold hover:text-foreground">
      +
    </button>
    {pickerOpen && (
      <div
        className={`absolute bottom-full mb-1 flex gap-1 rounded-lg border border-border bg-popover p-1 shadow-md ${align === 'right' ? 'right-0' : 'left-0'}`}>
        {REACTION_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => {
              void handleReaction(messageId, emoji, false);
              onPickerChange(false);
            }}
            className="rounded p-1 text-sm hover:bg-accent">
            {emoji}
          </button>
        ))}
      </div>
    )}
  </div>
);
