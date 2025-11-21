import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from './use-auth';

interface WSMessage {
  type: 'join_board' | 'leave_board' | 'board_update' | 'comment_added' | 'trend_added' | 'trend_removed' | 'presence_update' | 'like_toggled' | 'error' | 'join_board_success';
  boardId?: number;
  data?: any;
  userId?: number;
  timestamp?: string;
  message?: string;
}

interface UseWebSocketProps {
  boardId?: number;
  onMessage?: (message: WSMessage) => void;
  onPresenceUpdate?: (data: { userId: number; username: string; action: 'joined' | 'left' | 'disconnected' }) => void;
  onCommentAdded?: (data: { comment: any; user: any }) => void;
  onTrendAdded?: (data: { boardTrend: any; trend: any; addedBy: any }) => void;
  onTrendRemoved?: (data: { trendId: number; removedBy: any }) => void;
  onLikeToggled?: (data: { liked: boolean; userId: number; username: string }) => void;
}

export function useWebSocket({
  boardId,
  onMessage,
  onPresenceUpdate,
  onCommentAdded,
  onTrendAdded,
  onTrendRemoved,
  onLikeToggled
}: UseWebSocketProps = {}) {
  const { user } = useAuth();
  const ws = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Array<{ userId: number; username: string }>>([]);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    if (!user) return;

    const token = localStorage.getItem('trndx_token');
    if (!token) return;

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;

      console.log('Connecting to WebSocket:', wsUrl);

      ws.current = new WebSocket(wsUrl);
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setIsConnected(false);
      return;
    }

    ws.current.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      reconnectAttempts.current = 0;

      // Join board if boardId is provided
      if (boardId) {
        ws.current?.send(JSON.stringify({
          type: 'join_board',
          boardId
        }));
      }
    };

    ws.current.onmessage = (event) => {
      try {
        const message: WSMessage = JSON.parse(event.data);
        console.log('WebSocket message received:', message);

        // Call general message handler
        onMessage?.(message);

        // Handle specific message types
        switch (message.type) {
          case 'presence_update':
            if (onPresenceUpdate && message.data) {
              onPresenceUpdate(message.data);
              
              // Update online users list
              setOnlineUsers(prev => {
                const filtered = prev.filter(u => u.userId !== message.data.userId);
                if (message.data.action === 'joined') {
                  return [...filtered, { userId: message.data.userId, username: message.data.username }];
                }
                return filtered;
              });
            }
            break;

          case 'comment_added':
            if (onCommentAdded && message.data) {
              onCommentAdded(message.data);
            }
            break;

          case 'trend_added':
            if (onTrendAdded && message.data) {
              onTrendAdded(message.data);
            }
            break;

          case 'trend_removed':
            if (onTrendRemoved && message.data) {
              onTrendRemoved(message.data);
            }
            break;

          case 'like_toggled':
            if (onLikeToggled && message.data) {
              onLikeToggled(message.data);
            }
            break;

          case 'error':
            console.error('WebSocket error:', message.message);
            break;

          case 'join_board_success':
            console.log('Successfully joined board:', message.boardId);
            break;
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.current.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      setOnlineUsers([]);

      // Attempt to reconnect
      if (reconnectAttempts.current < maxReconnectAttempts) {
        const timeout = Math.pow(2, reconnectAttempts.current) * 1000; // Exponential backoff
        reconnectTimeoutRef.current = setTimeout(() => {
          reconnectAttempts.current++;
          connect();
        }, timeout);
      }
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }, [user, boardId, onMessage, onPresenceUpdate, onCommentAdded, onTrendAdded, onTrendRemoved, onLikeToggled]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    if (boardId && ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({
        type: 'leave_board',
        boardId
      }));
    }

    ws.current?.close();
    setIsConnected(false);
    setOnlineUsers([]);
  }, [boardId]);

  const sendMessage = useCallback((message: WSMessage) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, cannot send message');
    }
  }, []);

  const joinBoard = useCallback((newBoardId: number) => {
    sendMessage({
      type: 'join_board',
      boardId: newBoardId
    });
  }, [sendMessage]);

  const leaveBoard = useCallback((boardIdToLeave: number) => {
    sendMessage({
      type: 'leave_board',
      boardId: boardIdToLeave
    });
  }, [sendMessage]);

  // Connect when user is available
  useEffect(() => {
    if (user) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [user, connect, disconnect]);

  // Handle boardId changes
  useEffect(() => {
    if (isConnected && boardId) {
      joinBoard(boardId);
    }

    return () => {
      if (boardId) {
        leaveBoard(boardId);
      }
    };
  }, [isConnected, boardId, joinBoard, leaveBoard]);

  return {
    isConnected,
    onlineUsers,
    sendMessage,
    joinBoard,
    leaveBoard,
    connect,
    disconnect
  };
}