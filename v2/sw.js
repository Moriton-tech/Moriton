/* М систем 2: юу ч кэшлэдэггүй. Ганц үүрэг нь хуучин М системийн service worker (/Moriton/)
   энэ хавтсын хуудсыг кэшлэж «хуучин хувилбар руу буцаах»-аас хамгаалах. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
