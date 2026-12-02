import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { AlignVisual } from '@/components/public/align-visual';
import { BRAND } from '@/lib/brand';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_46%]">
      <div className="flex flex-col justify-center px-5 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="mb-10 inline-flex">
            <Logo />
          </Link>
          {children}
          <p className="mt-10 text-xs text-muted">
            <Link href="/" className="hover:text-orchid-600">
              العودة إلى الموقع
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-orchid-700 via-orchid-800 to-orchid-900 lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(176,216,204,0.25),transparent_45%)]" />
        <div className="relative px-10 pt-12">
          <p className="text-sm text-white/60">منذ {BRAND.since}</p>
          <p className="mt-2 text-6xl font-bold text-white">{BRAND.wordmark}</p>
        </div>
        <div className="relative mx-10 rounded-3xl bg-white/95 p-8 shadow-lift">
          <AlignVisual delay={0.2} />
        </div>
        <div className="relative p-10 text-white">
          <p className="max-w-sm text-2xl font-semibold leading-relaxed">{BRAND.clinicName}</p>
          <p className="mt-3 max-w-sm text-sm leading-8 text-white/75">
            المرضى: تقدّم التقويم، موعد الضبط القادم، والتعليمات. العيادة: المواعيد، ملفات التقويم، والدفعات.
          </p>
        </div>
      </div>
    </div>
  );
}
