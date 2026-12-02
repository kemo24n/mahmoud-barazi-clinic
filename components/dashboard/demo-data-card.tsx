'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Database, Trash2 } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

/** تحميل/حذف البيانات التجريبية لعرض النظام. */
export function DemoDataCard() {
  const router = useRouter();
  const toast = useToast();
  const [state, setState] = React.useState<{ loaded: boolean; portal: { phone: string; password: string } } | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [confirm, setConfirm] = React.useState(false);

  const load = React.useCallback(async () => {
    const r = await fetch('/api/demo', { cache: 'no-store' });
    if (r.ok) setState((await r.json()).data);
  }, []);
  React.useEffect(() => {
    load();
  }, [load]);

  async function run(method: 'POST' | 'DELETE') {
    setBusy(true);
    try {
      const r = await fetch('/api/demo', { method });
      const payload = await r.json().catch(() => ({}));
      if (!r.ok) {
        toast.push(payload.error ?? 'تعذّر تنفيذ العملية.', 'error');
        return;
      }
      toast.push(method === 'POST' ? 'تم تحميل البيانات التجريبية.' : 'تم حذف البيانات التجريبية.');
      await load();
      router.refresh();
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  }

  return (
    <Card className="mb-6">
      <CardHeader
        title="بيانات تجريبية للعرض"
        description="مرضى تقويم بحالات مختلفة، جلسات ضبط، مواعيد اليوم والأسبوع، دفعات ورسائل. كل السجلات تبدأ أرقامها بـ DEMO-."
      />
      <CardBody className="space-y-4">
        {state?.loaded ? (
          <>
            <div className="rounded-xl border border-orchid-200 bg-orchid-50 px-4 py-3 text-sm leading-7">
              البيانات التجريبية محمّلة. لتجربة حساب المريض: سجّل الدخول برقم{' '}
              <b dir="ltr">{state.portal.phone}</b> وكلمة المرور <b dir="ltr">{state.portal.password}</b>.
            </div>
            <Button variant="danger" onClick={() => setConfirm(true)} loading={busy}>
              <Trash2 size={16} /> حذف البيانات التجريبية
            </Button>
          </>
        ) : (
          <Button onClick={() => run('POST')} loading={busy} disabled={!state}>
            <Database size={16} /> تحميل البيانات التجريبية
          </Button>
        )}
      </CardBody>
      <ConfirmDialog
        open={confirm}
        title="حذف البيانات التجريبية"
        message="سيتم حذف كل المرضى التجريبيين (DEMO-) ومواعيدهم ودفعاتهم وملفات تقويمهم وحساب المريض التجريبي. لا يتأثر أي مريض حقيقي."
        confirmLabel="حذف"
        loading={busy}
        onConfirm={() => run('DELETE')}
        onClose={() => setConfirm(false)}
      />
    </Card>
  );
}
