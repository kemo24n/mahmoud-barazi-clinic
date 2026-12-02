'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const AXIS = { fontSize: 12, fill: '#5A6A6B' };
const PALETTE = ['#1D7B80', '#88C2B1', '#C4A77A', '#3F9A6E', '#4C9FA3', '#DCC7A5'];

const tooltipStyle = {
  contentStyle: {
    borderRadius: 12,
    border: '1px solid #E1EBE9',
    fontSize: 12,
    fontFamily: 'inherit',
    direction: 'rtl' as const,
  },
};

export function AppointmentsTrendChart({ data }: { data: { date: string; total: number; completed: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="total" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D7B80" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#1D7B80" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E1EBE9" vertical={false} />
        <XAxis dataKey="date" tick={AXIS} axisLine={false} tickLine={false} reversed />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} orientation="right" allowDecimals={false} width={32} />
        <Tooltip {...tooltipStyle} formatter={(value: number, key) => [value, key === 'total' ? 'إجمالي المواعيد' : 'مكتملة']} />
        <Area type="monotone" dataKey="total" stroke="#1D7B80" strokeWidth={2} fill="url(#total)" />
        <Area type="monotone" dataKey="completed" stroke="#3F9A6E" strokeWidth={2} fill="transparent" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function RevenueChart({ data }: { data: { month: string; total: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E1EBE9" vertical={false} />
        <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} reversed />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} orientation="right" width={48} />
        <Tooltip {...tooltipStyle} formatter={(value: number) => [value, 'الإيرادات']} cursor={{ fill: '#EEF6F6' }} />
        <Bar dataKey="total" fill="#C4A77A" radius={[8, 8, 0, 0]} maxBarSize={44} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TopServicesChart({ data }: { data: { name: string; count: number }[] }) {
  if (!data.length) return <p className="py-10 text-center text-sm text-muted">لا توجد بيانات كافية بعد.</p>;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="name" innerRadius={52} outerRadius={84} paddingAngle={2}>
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={PALETTE[index % PALETTE.length]} />
          ))}
        </Pie>
        <Legend wrapperStyle={{ fontSize: 12, direction: 'rtl' }} />
        <Tooltip {...tooltipStyle} formatter={(value: number) => [value, 'عدد المواعيد']} />
      </PieChart>
    </ResponsiveContainer>
  );
}
