import { http, HttpResponse } from 'msw';
import { fakeMe, fakeQuizzes } from './fixtures';

const BASE = 'http://localhost:8001/api';

export const handlers = [
  // Auth
  http.get(`${BASE}/accounts/me/`, () => HttpResponse.json(fakeMe)),

  http.post(`${BASE}/accounts/login/`, () => HttpResponse.json({ detail: 'ok' }, { status: 200 })),

  http.post(`${BASE}/accounts/logout/`, () => HttpResponse.json({ detail: 'ok' }, { status: 200 })),

  http.post(`${BASE}/accounts/register/`, () => HttpResponse.json(fakeMe, { status: 201 })),

  http.post(`${BASE}/accounts/password/reset/`, () =>
    HttpResponse.json({ detail: 'E-mail enviado.' }, { status: 200 }),
  ),

  // Simulados
  http.get(`${BASE}/simulados/`, () =>
    HttpResponse.json({ results: fakeQuizzes, count: fakeQuizzes.length }),
  ),

  http.post(`${BASE}/simulados/`, () => HttpResponse.json(fakeQuizzes[0], { status: 201 })),

  http.get(`${BASE}/simulados/:id/`, ({ params }) =>
    HttpResponse.json(fakeQuizzes.find((q) => q.id === params.id) ?? fakeQuizzes[0]),
  ),

  http.delete(`${BASE}/simulados/:id/`, () => new HttpResponse(null, { status: 204 })),

  // Notifications
  http.get(`${BASE}/simulados/notifications/`, () =>
    HttpResponse.json({
      unread_count: 2,
      notifications: [
        {
          id: 'notif-001',
          title: 'Novo simulado disponível',
          message: 'TRT-2 publicou um novo simulado.',
          is_read: false,
          created_at: '2026-07-15T10:00:00Z',
          link: '/simulados/quiz-001',
        },
        {
          id: 'notif-002',
          title: 'Convite aceito',
          message: 'Maria aceitou seu convite.',
          is_read: true,
          created_at: '2026-07-14T08:00:00Z',
          link: null,
        },
      ],
    }),
  ),

  http.post(`${BASE}/simulados/notifications/:id/read/`, () => HttpResponse.json({ detail: 'ok' })),

  http.post(`${BASE}/simulados/notifications/read-all/`, () => HttpResponse.json({ detail: 'ok' })),

  // Study plans
  http.get(`${BASE}/study-plans/`, () => HttpResponse.json({ results: [], count: 0 })),

  // Catalog
  http.get(`${BASE}/simulados/natures/`, () =>
    HttpResponse.json([{ id: 'nat-1', name: 'Objetiva', color: '#6366f1', description: '' }]),
  ),

  http.get(`${BASE}/simulados/bancas/`, () =>
    HttpResponse.json([
      {
        id: 'banca-1',
        name: 'FCC',
        sigla: 'FCC',
        scoring_rule_id: 'sr-1',
        scoring_rule_name: 'Padrão',
        correct_points: 1,
        wrong_points: 0,
        blank_points: 0,
      },
    ]),
  ),

  http.get(`${BASE}/simulados/disciplines/`, () =>
    HttpResponse.json([
      { id: 'disc-1', name: 'Português', color: '#22c55e' },
      { id: 'disc-2', name: 'Direito Constitucional', color: '#6366f1' },
    ]),
  ),
];
