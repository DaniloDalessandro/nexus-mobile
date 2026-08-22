import { useEffect, useRef, useCallback, useState } from 'react';
import { Platform } from 'react-native';
import CookieManager from '@react-native-cookies/cookies';
import { LiveQuizDetail, LiveParticipant, LiveQuizQuestion, WsEvent } from '@/types/liveQuiz';
import { getApiHost, apiRequest } from '@/api/client';

const ENV_URL = process.env.EXPO_PUBLIC_API_URL;
const API_HOST = ENV_URL
  ? ENV_URL.replace(/\/api$/, '')
  : Platform.OS === 'android'
    ? 'http://10.0.2.2:8001'
    : 'http://localhost:8001';
// Android/OkHttp negotiates h2 via ALPN on TLS, which breaks HTTP/1.1 WebSocket upgrade.
// Use plain ws:// on Android so Traefik receives the connection on the HTTP entrypoint (no ALPN).
const WS_BASE =
  Platform.OS === 'android' ? API_HOST.replace(/^https?/, 'ws') : API_HOST.replace(/^http/, 'ws');

async function buildCookieHeader(): Promise<string> {
  try {
    const jar = await CookieManager.get(getApiHost());
    return Object.values(jar)
      .map((c: any) => `${c.name}=${c.value}`)
      .join('; ');
  } catch {
    return '';
  }
}

export interface LiveQuizSocketState {
  quiz: LiveQuizDetail | null;
  isCreator: boolean;
  connected: boolean;
  wsReady: boolean;
  // live state that updates via WS
  participants: LiveParticipant[];
  currentQuestion: LiveQuizQuestion | null;
  currentQuestionIndex: number;
  secondsRemaining: number | null;
  answeredCount: number;
  totalParticipants: number;
  // phase
  phase: 'waiting' | 'question' | 'closed' | 'finished' | 'cancelled';
  closedQuestion: LiveQuizQuestion | null;
  closedRanking: LiveParticipant[];
  isLast: boolean;
  pauseBetweenQuestions: boolean;
  lastEvent: WsEvent | null;
}

export interface LiveQuizSocketActions {
  sendPing: () => void;
  setQuiz: (quiz: LiveQuizDetail) => void;
}

const initialState: LiveQuizSocketState = {
  quiz: null,
  isCreator: false,
  connected: false,
  wsReady: false,
  participants: [],
  currentQuestion: null,
  currentQuestionIndex: -1,
  secondsRemaining: null,
  answeredCount: 0,
  totalParticipants: 0,
  phase: 'waiting',
  closedQuestion: null,
  closedRanking: [],
  isLast: false,
  pauseBetweenQuestions: false,
  lastEvent: null,
};

export function useLiveQuizSocket(
  quizId: string | null,
  onEvent?: (event: WsEvent) => void,
): LiveQuizSocketState & LiveQuizSocketActions {
  const [state, setState] = useState<LiveQuizSocketState>(initialState);
  const wsRef = useRef<WebSocket | null>(null);
  const pingInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const connectRef = useRef<(() => void) | null>(null);

  const updateState = useCallback((patch: Partial<LiveQuizSocketState>) => {
    if (mountedRef.current) {
      setState((prev) => ({ ...prev, ...patch }));
    }
  }, []);

  const connect = useCallback(async () => {
    if (!quizId || !mountedRef.current) return;

    // Close existing connection
    if (wsRef.current) {
      wsRef.current.onclose = null;
      wsRef.current.close();
      wsRef.current = null;
    }

    // Ensure access token is fresh before reading cookies for the WS URL.
    // apiRequest handles 401 → token refresh → stores new cookies automatically.
    try {
      await apiRequest('/accounts/me/');
    } catch {
      // If refresh also fails (e.g. user logged out), proceed anyway — WS will reject with 4001
    }

    const cookieStr = await buildCookieHeader();
    // Embed JWT in WS URL so the backend can authenticate via ?access_token= query param.
    // This is the primary auth path for Android (OkHttp does not send cookies in WS requests).
    const accessToken = cookieStr.match(/access_token=([^;]+)/)?.[1] ?? '';
    const url = accessToken
      ? `${WS_BASE}/ws/quiz/${quizId}/?access_token=${accessToken}`
      : `${WS_BASE}/ws/quiz/${quizId}/`;

    const WS = WebSocket as any;
    const wsHeaders: Record<string, string> = { Origin: API_HOST };
    if (cookieStr) wsHeaders.Cookie = cookieStr;
    const ws: WebSocket = new WS(url, null, { headers: wsHeaders });
    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) return;
      updateState({ wsReady: true, connected: true });
      // Keepalive ping every 25s
      pingInterval.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ event: 'ping' }));
        }
      }, 25_000);
    };

    ws.onmessage = (evt) => {
      if (!mountedRef.current) return;
      let data: WsEvent;
      try {
        data = JSON.parse(evt.data);
      } catch {
        return;
      }

      onEvent?.(data);

      switch (data.event) {
        case 'connected': {
          // Initial state from server — includes full quiz detail
          const { event, is_creator, ...quizData } = data as any;
          updateState({
            quiz: quizData as LiveQuizDetail,
            isCreator: !!is_creator,
            participants: quizData.participants ?? [],
            currentQuestion: quizData.current_question_data ?? null,
            currentQuestionIndex: quizData.current_question_index ?? -1,
            secondsRemaining: quizData.seconds_remaining ?? null,
            phase:
              quizData.status === 'active'
                ? 'question'
                : quizData.status === 'finished'
                  ? 'finished'
                  : quizData.status === 'cancelled'
                    ? 'cancelled'
                    : 'waiting',
            lastEvent: data,
          });
          break;
        }
        case 'participant_joined':
        case 'participant_connected':
        case 'participant_disconnected':
          updateState({ participants: data.ranking, lastEvent: data });
          break;

        case 'quiz_started':
          updateState({
            phase: 'question',
            currentQuestion: data.question,
            currentQuestionIndex: data.current_question_index,
            secondsRemaining: data.seconds_remaining,
            participants: data.ranking,
            answeredCount: 0,
            lastEvent: data,
          });
          break;

        case 'answer_received':
          updateState({
            answeredCount: data.answered_count,
            totalParticipants: data.total_participants,
            participants: data.ranking,
            lastEvent: data,
          });
          break;

        case 'question_closed':
          updateState({
            phase: 'closed',
            closedQuestion: data.question,
            closedRanking: data.ranking,
            participants: data.ranking,
            isLast: data.is_last,
            pauseBetweenQuestions: data.pause_between_questions,
            lastEvent: data,
          });
          break;

        case 'next_question':
          updateState({
            phase: 'question',
            currentQuestion: data.question,
            currentQuestionIndex: data.current_question_index,
            secondsRemaining: data.seconds_remaining,
            answeredCount: 0,
            closedQuestion: null,
            lastEvent: data,
          });
          break;

        case 'quiz_finished':
          updateState({
            phase: 'finished',
            participants: data.ranking,
            lastEvent: data,
          });
          break;

        case 'quiz_cancelled':
          updateState({ phase: 'cancelled', lastEvent: data });
          break;

        case 'participant_removed':
          updateState({ participants: data.ranking, lastEvent: data });
          break;

        default:
          updateState({ lastEvent: data });
      }
    };

    ws.onerror = () => {
      if (!mountedRef.current) return;
      updateState({ wsReady: false, connected: false });
    };

    ws.onclose = (evt: any) => {
      if (!mountedRef.current) return;
      updateState({ wsReady: false, connected: false });
      if (pingInterval.current) {
        clearInterval(pingInterval.current);
        pingInterval.current = null;
      }
      // Reconnect if not kicked (4003) and component still mounted
      if (evt.code !== 4001 && evt.code !== 4003 && mountedRef.current) {
        reconnectTimer.current = setTimeout(() => connectRef.current?.(), 3000);
      }
    };
  }, [quizId, onEvent, updateState]);

  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      if (pingInterval.current) clearInterval(pingInterval.current);
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  const sendPing = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ event: 'ping' }));
    }
  }, []);

  const setQuiz = useCallback(
    (quiz: LiveQuizDetail) => {
      updateState({
        quiz,
        participants: quiz.participants,
        currentQuestion: quiz.current_question_data ?? null,
        currentQuestionIndex: quiz.current_question_index,
        secondsRemaining: quiz.seconds_remaining ?? null,
      });
    },
    [updateState],
  );

  return { ...state, sendPing, setQuiz };
}
