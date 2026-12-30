'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, ViewTransition } from 'react';
import { AuthForm } from '@/components/AuthForm';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { chatApi } from '@/lib/api/chatApi';
import { Trash2 } from 'lucide-react';
import { DeleteMessageDialog } from './DeleteMessageDialog';
import { MessageReactions } from './MessageReactions';
import { useChatWebSocket, type ConnectionStatus } from './useChatWebSocket';

import type { User } from '@/lib/api/authApi';
import type { ChatMessage } from '@/lib/api/chatApi';

const CONNECTION_LABELS: Record<ConnectionStatus, { text: string; className: string }> = {
  connecting: { text: 'Connecting...', className: 'text-muted-foreground' },
  connected: { text: 'Connected', className: 'text-primary' },
  disconnected: { text: 'Disconnected', className: 'text-destructive' },
};

const ChatPage = () => {
  const { user, isLoading: authLoading, logout, updateColor } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [previewColor, setPreviewColor] = useState<string | undefined>(undefined);
  const [reactionPickerFor, setReactionPickerFor] = useState<number | null>(null);
  const [messageToDelete, setMessageToDelete] = useState<number | null>(null);

  const { status, send } = useChatWebSocket(user ?? null, setMessages, setError);
  const connected = status === 'connected';
  const connectionLabel = CONNECTION_LABELS[status];

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;

    const fetchChatHistory = async () => {
      try {
        setIsLoading(true);
        const history = await chatApi.getMessages();
        setMessages(history);
        setError(null);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load chat history';
        setError(errorMessage);
        console.error('Error fetching chat history:', err);
      }
      // Used to be finally block before adding React Compiler
      setIsLoading(false);
    };

    void fetchChatHistory();
  }, [user]);

  // Scroll to bottom on login and new messages
  useLayoutEffect(() => {
    const container = messagesContainerRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages.length, isLoading, error, user?.id]);

  const sendMessage = useCallback(() => {
    if (connected && inputMessage.trim()) {
      send(inputMessage);
      setInputMessage('');
    }
  }, [connected, inputMessage, send]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  const deleteMessage = async (id: number) => {
    await chatApi.deleteMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const colorDebounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setPreviewColor(color);
    clearTimeout(colorDebounceRef.current ?? undefined);
    colorDebounceRef.current = setTimeout(async () => {
      try {
        await updateColor(color);
      } catch (err) {
        console.error('Failed to update color:', err);
      }
      setPreviewColor(undefined);
    }, 600);
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return `${date.toLocaleDateString('fi', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    })} ${date.toLocaleTimeString('fi', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })}`;
  };

  const isOwnMessage = (message: ChatMessage, currentUser: User) => {
    if (currentUser.username === 'Visitor') return false;
    return message.creator.id === currentUser.id;
  };

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm onSuccess={() => {}} />;
  }

  return (
    <div
      className="container mx-auto h-[70vh] max-w-2xl px-1 md:px-5"
      onClick={() => setReactionPickerFor(null)}>
      <ViewTransition name="chat-card" share="card-morph" default="none">
        <Card className="flex h-full w-full flex-col rounded-lg shadow-md">
          <div className="border-b px-6 py-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold">Chat</CardTitle>
              <Button variant="outline" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
            <div className="mt-1 flex justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm">Chatting as: {user.username}</span>
                <button
                  title="Change your color"
                  onClick={(e) => {
                    e.stopPropagation();
                    colorInputRef.current?.click();
                  }}
                  className="h-4 w-4 rounded border border-current"
                  style={{ backgroundColor: previewColor ?? user.nameColor ?? '#6366f1' }}
                />
                <input
                  ref={colorInputRef}
                  type="color"
                  className="sr-only"
                  defaultValue={user.nameColor ?? '#6366f1'}
                  onChange={handleColorChange}
                />
              </div>
              <span className={`text-sm ${connectionLabel.className}`}>{connectionLabel.text}</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4" ref={messagesContainerRef}>
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-white"></div>
              </div>
            ) : error ? (
              <div className="py-4 text-center text-destructive">
                {error}
                <button onClick={() => window.location.reload()} className="ml-2 underline">
                  Retry
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div key={message.id} className="flex flex-col">
                    <Card
                      className={`max-w-[95%] bg-secondary p-3 wrap-break-word text-secondary-foreground md:max-w-[80%] ${isOwnMessage(message, user) ? 'ml-auto' : ''}`}>
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="max-w-[60%] text-sm font-semibold break-all"
                          style={
                            message.creator.nameColor
                              ? { color: message.creator.nameColor }
                              : undefined
                          }>
                          {message.creator.username}
                        </span>
                        <div className="flex items-center gap-1">
                          {message.createdAt && (
                            <span className="text-xs">{formatTimestamp(message.createdAt)}</span>
                          )}
                          {(isOwnMessage(message, user) || user.isAdmin) && (
                            <button
                              onClick={() => setMessageToDelete(message.id)}
                              className="ml-1 text-muted-foreground opacity-60 hover:text-foreground hover:opacity-100"
                              title="Delete message">
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="mt-1">{message.content}</p>
                    </Card>

                    <MessageReactions
                      messageId={message.id}
                      reactions={message.reactions}
                      currentUserId={user.id}
                      align={isOwnMessage(message, user) ? 'right' : 'left'}
                      pickerOpen={reactionPickerFor === message.id}
                      onPickerChange={(open) => setReactionPickerFor(open ? message.id : null)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.repeat) {
                    e.preventDefault();
                    handleKeyPress(e);
                  }
                }}
                placeholder="Type a message..."
                className="flex-1 rounded-lg border p-3 focus:ring-2 focus:ring-ring focus:outline-hidden"
                disabled={!connected}
              />
              <Button
                variant="default"
                onClick={sendMessage}
                disabled={!connected || !inputMessage.trim()}
                className="rounded-lg px-6 py-3">
                Send
              </Button>
            </div>
          </div>
        </Card>
      </ViewTransition>

      <DeleteMessageDialog
        messageId={messageToDelete}
        onDelete={deleteMessage}
        onClose={() => setMessageToDelete(null)}
      />
    </div>
  );
};

export default ChatPage;
