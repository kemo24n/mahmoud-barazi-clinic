// تشغيل الخادم على كل الواجهات (Render و Docker يضبطان HOSTNAME على اسم الحاوية، فيرفض الطلبات من الخارج)
process.env.HOSTNAME = '0.0.0.0';
await import('../.next/standalone/server.js');
