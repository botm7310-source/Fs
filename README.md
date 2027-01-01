# مجر أبو أسد 🇮🇶

تطبيق سوق عراقي Native مبني باستخدام Expo + React Native + TypeScript + Supabase.

## الموجود في النسخة الأولى
- إنشاء حساب وتسجيل الدخول بالبريد وكلمة المرور.
- عرض الإعلانات النشطة من قاعدة البيانات.
- بحث محلي وتصنيف الإعلانات.
- إضافة إعلان بسعر بالدينار العراقي، المحافظة، وصف وصور متعددة.
- رفع الصور إلى Supabase Storage.
- مفضلة المستخدم.
- تفاصيل الإعلان واسم البائع وزر الاتصال إذا أضاف رقم هاتفه.
- خلفية متحركة بتأثيرات زجاجية وألوان مائية.

## المتطلبات
- Node.js LTS
- حساب Supabase
- Expo Go على الهاتف للتجربة
- للنسخة النهائية: حسابات Apple Developer / Google Play حسب منصة النشر.

## 1) إعداد Supabase
1. أنشئ مشروعاً جديداً من https://supabase.com
2. افتح SQL Editor.
3. انسخ محتوى `supabase/schema.sql` كاملاً وشغّله.
4. من Project Settings ثم API انسخ Project URL و anon/publishable key.
5. لا تستخدم `service_role` داخل تطبيق الهاتف أبداً.

## 2) إعداد المشروع
انسخ `.env.example` إلى ملف جديد اسمه `.env` ثم ضع بيانات مشروعك:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```

ملاحظة: القيم `EXPO_PUBLIC_` موجودة داخل التطبيق بعد البناء؛ لذلك المفتاح المسموح هو anon/publishable فقط مع تفعيل RLS. ممنوع وضع service_role أو كلمات مرور قاعدة البيانات في التطبيق.

## 3) التثبيت والتشغيل
```bash
npm install
npx expo start
```

امسح QR باستخدام Expo Go. على iPhone افتح كاميرا الهاتف أو Expo Go وامسح الرمز، بشرط أن يكون الهاتف والكمبيوتر على الشبكة نفسها. يمكن استخدام `npx expo start --tunnel` إذا تعذر الاتصال المحلي.

## 4) بناء نسخة متجر
تثبيت EAS:
```bash
npm install -g eas-cli
eas login
eas build:configure
```
ثم:
```bash
eas build --platform android
eas build --platform ios
```

بناء iOS للنشر يتطلب حساب Apple Developer. ويمكن تجربة التطبيق على iPhone عبر Expo Go دون نشر متجر.

## ملاحظات مهمة قبل الإطلاق
- هذه قاعدة بيانات حقيقية وليست تخزيناً محلياً.
- سياسات RLS تحمي تعديل وحذف الإعلانات والمفضلة بحسب صاحب الحساب.
- أضف شاشة إدارة الإعلانات وتعديلها/حذفها، الإبلاغ عن المحتوى، حظر المستخدمين، والتحقق من أرقام الهاتف قبل الإطلاق التجاري.
- تواصل البائع حالياً يعتمد على رقم هاتف محفوظ في `profiles.phone`. شاشة إدخال وتعديل الهاتف غير مضافة في هذه النسخة.
- الصور عامة للعرض؛ لا ترفع مستندات أو صوراً خاصة إلى هذا المخزن.
- إعدادات البريد والتحقق من الحساب تُدار من Supabase Authentication.
