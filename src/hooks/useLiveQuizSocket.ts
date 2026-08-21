import { useEffect, useRef, useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { LiveQuizDetail, LiveParticipant, LiveQuizQuestion, WsEvent } from '@/types/liveQuiz';

const ENV_URL = process.env.EXPO_PUBLIC_API_URL;
const API_HOST = ENV_URL
  ? ENV_URL.replace(/\/api$/, '')
  : Platform.OS === 'android'
    ? 'http://10.0.2.2:8001'
    : 'http://localhost:8001';
const WS_BASE = API_HOST.replace(/^http/, 'ws');

export interface LiveQuizSocketState {
  quiz: LiveQuizDetail | null;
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

    const url = `${WS_BASE}/ws/quiz/${quizId}/`;
    // React Native's WebSocket sends cookies from the system cookie store automatically.
    // The session cookie is stored there via CookieManager after login.
    const ws = new WebSocket(url);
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

    ws.onclose = (evt) => {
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
