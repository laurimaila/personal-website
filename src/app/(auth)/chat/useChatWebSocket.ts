import { useCallback, useEffect, useRef, useState } from 'react';
import { chatApi } from '@/lib/api/chatApi';
import { handleWebSocketMessage } from './chatWebSocket';
import type { ChatMessage } from '@/lib/api/chatApi';
import type { Dispatch, SetStateAction } from 'react';
import type { User } from '@/lib/api/authApi';

const INIT_RECONNECT_DELAY_MS = 1_000;
const MAX_RECONNECT_DELAY_MS = 30_000;

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';

export function useChatWebSocket(
  user: User | null,
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>,
  setError: Dispatch<SetStateAction<string | null>>,
): { status: ConnectionStatus; send: (content: string) => void } {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!user) return;

    let disposed = false;
    let reconnectAttempt = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

    const connect = () => {
      const websocket = chatApi.createWebSocket();
      if (!websocket) {
        setStatus('disconnected');
        setError('Failed to create WebSocket connection');
        return;
      }

      wsRef.current = websocket;

      websocket.onopen = () => {
        if (disposed) return;
        reconnectAttempt = 0;
        setStatus('connected');
        setError(null);
      };

      websocket.onmessage = (event) => {
        if (disposed) return;
        handleWebSocketMessage(event, setMessages, setError);
      };

      websocket.onerror = (event) => {
        if (disposed) return;
        console.error('WebSocket error:', event);
        setError('Connection error occurred');
      };

      websocket.onclose = () => {
        if (disposed) return;
        setStatus('disconnected');

        const delay = Math.min(
          INIT_RECONNECT_DELAY_MS * 2 ** reconnectAttempt,
          MAX_RECONNECT_DELAY_MS,
        );
        reconnectAttempt++;
        reconnectTimer = setTimeout(connect, delay);
      };
    };

    connect();

    return () => {
      disposed = true;
      clearTimeout(reconnectTimer);
      wsRef.current?.close();
      wsRef.current = null;
      setStatus('connecting');
    };
  }, [user, setMessages, setError]);

  const send = useCallback((content: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN && content.trim()) {
      wsRef.current.send(JSON.stringify({ content }));
    }
  }, []);

  return { status, send };
}
