تحويله - Full project (frontend + backend)
=========================================

كيفية التشغيل محليًا:

1) Backend (Node.js + Express)
   - اذهب إلى مجلد backend
     cd backend
   - ثبت الحزم
     npm install
   - شغل السيرفر
     npm run dev   # أو npm start
   - السيرفر سيعمل على http://localhost:4000

2) Frontend (Static files)
   - افتح مجلد frontend واسحب index.html في المتصفح
   - أو استعمل أي static server لخدمة الملفات (مثلاً serve أو Live Server في VSCode)
   - عند تشغيل السيرفر من نفس الجهاز، الـ frontend سيحاول الاتصال بالـ backend على http://localhost:4000/api/transactions

ملاحظات:
- هذا المشروع MVP لتجربة الفكرة. لاحقًا يمكن ربطه بقاعدة بيانات حقيقية، إضافة KYC، وإجراءات أمان.
