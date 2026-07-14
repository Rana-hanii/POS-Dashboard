import { http, HttpResponse, delay } from 'msw';
import { mockDb } from '../mock-db';

const LATENCY = () => delay(100 + Math.random() * 100);

export const notificationsHandlers = [
  http.get('/api/notifications', async () => {
    await LATENCY();
    return HttpResponse.json(mockDb.notifications.filter(n => !(n as { archived?: boolean }).archived));
  }),

  http.patch('/api/notifications/:id/read', async ({ params }) => {
    await LATENCY();
    const notif = mockDb.notifications.find(n => n.id === params['id']);
    if (!notif) return new HttpResponse(null, { status: 404 });
    (notif as { read: boolean }).read = true;
    return HttpResponse.json(notif);
  }),

  http.post('/api/notifications/read-all', async () => {
    await LATENCY();
    mockDb.notifications.forEach(n => {
      (n as { read: boolean }).read = true;
    });
    return HttpResponse.json({ success: true });
  }),

  http.post('/api/notifications/:id/archive', async ({ params }) => {
    await LATENCY();
    const idx = mockDb.notifications.findIndex(n => n.id === params['id']);
    if (idx === -1) return new HttpResponse(null, { status: 404 });
    // Replace with a new object that has archived=true (notifications array elements are mutable references)
    const updated = { ...mockDb.notifications[idx]!, archived: true };
    mockDb.notifications.splice(idx, 1, updated as typeof mockDb.notifications[0]);
    return HttpResponse.json({ success: true });
  }),

  http.delete('/api/notifications/all', async () => {
    await LATENCY();
    mockDb.notifications.length = 0;
    return HttpResponse.json({ success: true });
  }),
];
