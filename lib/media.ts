/**
 * الوسائط.
 * لا توجد صور حقيقية للعيادة بعد. الواجهة تستخدم رسماً متحركاً خاصاً بالعيادة
 * (أسنان تنتظم على سلك التقويم) بدل صور جاهزة لا تخص العيادة.
 *
 * عند وصول صور العيادة أو صورة الدكتور:
 *   1) ضع الصور في public/images
 *   2) أضفها إلى GALLERY أدناه (يظهر قسم «من داخل العيادة» تلقائياً)
 *   3) صورة الدكتور تُضاف من لوحة التحكم أو بوضع المسار في MEDIA.doctor
 */

export const MEDIA = {
  og: '/images/og.png', // صورة المشاركة على واتساب وفيسبوك
  doctor: null as string | null,
};

/** صور الخدمات (اختيارية): public/images/services/<slug>.jpg */
export const SERVICE_IMAGES: Record<string, string> = {};

/** صور من داخل العيادة. القسم مخفي طالما القائمة فارغة. */
export const GALLERY: { src: string; alt: string }[] = [];
