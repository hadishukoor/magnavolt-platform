/* MAGNAVOLT Real Device Web Push Service Worker */

self.addEventListener('push', function (event) {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const title = data.title || 'MAGNAVOLT';
    const options = {
      body: data.body || 'New operational update received.',
      icon: '/images/website/branding/magnavolt-icon.png',
      badge: '/images/website/branding/magnavolt-icon.png',
      data: {
        url: data.url || '/admin'
      },
      tag: data.referenceId ? `notif-${data.type}-${data.referenceId}` : 'magnavolt-notif',
      renotify: true
    };

    event.waitUntil(self.registration.showNotification(title, options));
  } catch (err) {
    console.error('Error handling Web Push event in Service Worker:', err);
  }
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  const targetUrl = event.notification.data && event.notification.data.url ? event.notification.data.url : '/admin';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url && 'focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
