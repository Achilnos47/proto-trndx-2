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
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const hasShownErrorRef = useRef(false);
  const authFailureRef = useRef(false);
  const manualCloseRef = useRef(false);

  const connect = useCallback(() => {
    if (!user) return;

    const token = localStorage.getItem('trndx_token');
    if (!token) return;

    // Reset auth failure flag on fresh connect (e.g., after refresh)
    authFailureRef.current = false;
    manualCloseRef.current = false;

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;

      ws.current = new WebSocket(wsUrl);
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setIsConnected(false);
      return;
    }

    ws.current.onopen = () => {
      setIsConnected(true);
      // Only clear error if this isn't an auth failure retry
      if (!authFailureRef.current) {
        setConnectionError(null);
      }
      reconnectAttempts.current = 0;
      hasShownErrorRef.current = false;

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
            // Surface auth/authorization errors to the UI
            if (message.message && (
              message.message.includes('Authentication') ||
              message.message.includes('Authorization') ||
              message.message.includes('Access denied')
            )) {
              setConnectionError(message.message);
              hasShownErrorRef.current = true;
              authFailureRef.current = true; // Mark as auth failure to prevent reconnects
              manualCloseRef.current = true; // This is a manual close
              ws.current?.close(); // Close connection
            }
            break;

          case 'join_board_success':
            // Board joined successfully
            break;
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.current.onclose = (event) => {
      setIsConnected(false);
      // Don't clear onlineUsers - preserve last known state
      
      // If this was a manual/intentional close, don't reconnect
      if (manualCloseRef.current) {
        manualCloseRef.current = false; // Reset for next connection attempt
        return;
      }
      
      // If auth failure already flagged, don't reconnect and preserve error message
      if (authFailureRef.current) {
        return;
      }
      
      // Check if this was an explicit auth/handshake failure
      // Only treat as auth failure if:
      // 1. Code 1002/1008 (protocol error) - explicit server rejection
      // 2. Server sent an auth-related error message (caught in onmessage)
      // Don't treat code 1006 as auth failure - it's usually network issues
      if (event.code === 1002 || event.code === 1008) {
        if (!hasShownErrorRef.current) {
          setConnectionError('Real-time collaboration unavailable - authentication failed');
          hasShownErrorRef.current = true;
          authFailureRef.current = true; // Mark as auth failure
        }
        return; // Don't attempt reconnect on auth failure
      }

      // Attempt to reconnect for other errors
      if (reconnectAttempts.current < maxReconnectAttempts) {
        const timeout = Math.pow(2, reconnectAttempts.current) * 1000; // Exponential backoff
        reconnectTimeoutRef.current = setTimeout(() => {
          reconnectAttempts.current++;
          connect();
        }, timeout);
      } else if (!hasShownErrorRef.current) {
        setConnectionError('Real-time collaboration offline - please refresh to reconnect');
        hasShownErrorRef.current = true;
      }
    };

    ws.current.onerror = () => {
      if (!hasShownErrorRef.current) {
        setConnectionError('Connection error - real-time features may be limited');
      }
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

    manualCloseRef.current = true; // Mark as intentional close
    ws.current?.close();
    ws.current = null; // Clear the reference
    setIsConnected(false);
    // Preserve onlineUsers - don't clear last known state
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
    connectionError,
    sendMessage,
    joinBoard,
    leaveBoard,
    connect,
    disconnect
  };
}