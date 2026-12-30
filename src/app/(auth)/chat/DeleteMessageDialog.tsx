import { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DeleteMessageDialogProps {
  // Dialog is open when this is set
  messageId: number | null;
  onDelete: (id: number) => Promise<void>;
  onClose: () => void;
}

export const DeleteMessageDialog = ({ messageId, onDelete, onClose }: DeleteMessageDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (messageId === null || !dialog) return;

    dialog.showModal();
    // Accidental enter cancels
    cancelRef.current?.focus();
    return () => dialog.close();
  }, [messageId]);

  const handleDelete = async () => {
    if (messageId === null) return;
    setIsDeleting(true);
    setFailed(false);
    try {
      await onDelete(messageId);
      onClose();
    } catch (err) {
      console.error('Failed to delete message:', err);
      setFailed(true);
    }
    setIsDeleting(false);
  };

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-labelledby="delete-message-title"
      aria-describedby="delete-message-description"
      onCancel={(e) => {
        if (isDeleting) e.preventDefault();
      }}
      onClose={() => {
        setFailed(false);
        onClose();
      }}
      // Styling similar to shadcn sheet component
      className={cn(
        'bg-background text-foreground m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border p-6 shadow-lg',
        'scale-95 opacity-0 transition-[opacity,scale,overlay,display] transition-discrete duration-200 ease-out',
        'open:scale-100 open:opacity-100 starting:open:scale-95 starting:open:opacity-0',
        'backdrop:bg-black/50 backdrop:opacity-0 backdrop:backdrop-blur-xs backdrop:transition-[opacity,overlay,display] backdrop:transition-discrete backdrop:duration-200',
        'open:backdrop:opacity-100 starting:open:backdrop:opacity-0',
      )}>
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-400">
          <Trash2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 id="delete-message-title" className="text-lg font-semibold">
            Delete message?
          </h2>
          <p id="delete-message-description" className="text-muted-foreground mt-1 text-sm">
            This can&apos;t be undone.
          </p>
        </div>
      </div>
      {failed && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          Couldn&apos;t delete the message.
        </p>
      )}
      <div className="mt-6 flex justify-end gap-2">
        <Button ref={cancelRef} variant="outline" size="sm" disabled={isDeleting} onClick={onClose}>
          Cancel
        </Button>
        <Button variant="destructive" size="sm" disabled={isDeleting} onClick={handleDelete}>
          {isDeleting ? 'Deleting...' : 'Delete'}
        </Button>
      </div>
    </dialog>
  );
};
