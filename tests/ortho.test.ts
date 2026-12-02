import { describe, expect, it } from 'vitest';
import { nextAdjustmentDate, orthoProgress } from '@/lib/ortho';

const now = new Date('2026-12-01T10:00:00Z');

describe('orthoProgress', () => {
  it('قبل التركيب لا يوجد تقدّم', () => {
    const p = orthoProgress({ status: 'PLANNING', startDate: null, expectedMonths: 18 }, now);
    expect(p.started).toBe(false);
    expect(p.percent).toBe(0);
    expect(p.monthsLeft).toBe(18);
  });

  it('منتصف العلاج', () => {
    const p = orthoProgress({ status: 'ACTIVE', startDate: '2026-03-01T10:00:00Z', expectedMonths: 18 }, now);
    expect(p.started).toBe(true);
    expect(p.month).toBe(10);
    expect(p.percent).toBeGreaterThanOrEqual(50);
    expect(p.percent).toBeLessThan(56);
    expect(p.monthsLeft).toBe(9);
    expect(p.overrun).toBe(false);
  });

  it('تجاوز المدة المتوقعة', () => {
    const p = orthoProgress({ status: 'ACTIVE', startDate: '2024-01-01T10:00:00Z', expectedMonths: 18 }, now);
    expect(p.overrun).toBe(true);
    expect(p.percent).toBe(100);
    expect(p.monthsLeft).toBe(0);
  });

  it('مرحلة التثبيت تعني اكتمال العلاج الفعّال', () => {
    const p = orthoProgress({ status: 'RETENTION', startDate: '2025-01-01T10:00:00Z', expectedMonths: 24, endDate: '2026-06-01T10:00:00Z' }, now);
    expect(p.percent).toBe(100);
    expect(p.monthsLeft).toBe(0);
  });

  it('مراجعة متأخرة', () => {
    const p = orthoProgress({ status: 'ACTIVE', startDate: '2026-06-01', expectedMonths: 12, nextVisitAt: '2026-11-20T10:00:00Z' }, now);
    expect(p.visitOverdue).toBe(true);
    expect(p.daysToNextVisit).toBeLessThan(0);
  });

  it('حساب موعد الضبط القادم', () => {
    const d = nextAdjustmentDate(new Date('2026-12-01T10:00:00Z'), 5);
    expect(d.toISOString()).toBe('2027-01-05T10:00:00.000Z');
  });
});

import { monthsAr } from '@/lib/ortho';
describe('monthsAr', () => {
  it('صيغ العدد الصحيحة', () => {
    expect(monthsAr(1)).toBe('شهر واحد');
    expect(monthsAr(2)).toBe('شهران');
    expect(monthsAr(6)).toBe('6 أشهر');
    expect(monthsAr(18)).toBe('18 شهراً');
  });
});

import { alignerSchedule } from '@/lib/ortho';
describe('alignerSchedule', () => {
  it('يتقدّم القالب حسب الأيام', () => {
    const r = alignerSchedule({ lastNumber: 5, lastDate: '2026-11-01T10:00:00Z', alignerDays: 14, total: 24 }, now);
    expect(r.current).toBe(7); // 30 يوماً = قالبان
    expect(r.nextSwitchIn).toBe(12);
  });
  it('لا يتجاوز العدد الكلي', () => {
    const r = alignerSchedule({ lastNumber: 23, lastDate: '2026-09-01T10:00:00Z', alignerDays: 14, total: 24 }, now);
    expect(r.current).toBe(24);
    expect(r.finished).toBe(true);
    expect(r.nextSwitchIn).toBeNull();
  });
});
