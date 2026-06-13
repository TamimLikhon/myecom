'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import { fetchDashboardStatsAction } from '@/actions/superadminAction';

interface DashboardStats {
  sales24h: number;
  sales7d: number;
  sales30d: number;
  totalInventory: number;
  revenue24h: number;
  revenue7d: number;
  revenue30d: number;
}

function StatCard({
  label,
  value,
  formatted,
  color,
}: {
  label: string;
  value: number;
  formatted: string;
  color: string;
}) {
  return (
    <div className='stat bg-base-100 rounded-lg shadow-md'>
      <div className='stat-title text-sm opacity-70'>{label}</div>
      <div className={`stat-value text-xl ${color}`}>{formatted}</div>
    </div>
  );
}

export default function SuperadminControls() {
  const { status, data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const result = await fetchDashboardStatsAction();
        if (result?.success && result.data) {
          setStats(result.data);
        } else {
          setError(result?.error ?? 'Failed to load dashboard data');
        }
      } catch (e: any) {
        setError(e.message ?? 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (status === 'loading') {
    return <Loader />;
  }
  if (session?.user?.role !== 'superadmin') {
    return <MsgShower msg={'You are not authorized'} />;
  }
  if (loading) {
    return <Loader />;
  }
  if (error) {
    return <MsgShower msg={error} />;
  }

  const formatCurrency = (n: number) =>
    '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className='px-4 py-6 mx-auto max-w-6xl'>
      <h2 className='font-bold text-2xl text-white mb-6'>Superadmin Dashboard</h2>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6'>
        <StatCard
          label='Sales (Last 24h)'
          value={stats!.sales24h}
          formatted={String(stats!.sales24h)}
          color='text-info'
        />
        <StatCard
          label='Sales (Last 7 Days)'
          value={stats!.sales7d}
          formatted={String(stats!.sales7d)}
          color='text-info'
        />
        <StatCard
          label='Sales (Last 30 Days)'
          value={stats!.sales30d}
          formatted={String(stats!.sales30d)}
          color='text-info'
        />
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6'>
        <StatCard
          label='Revenue (Last 24h)'
          value={stats!.revenue24h}
          formatted={formatCurrency(stats!.revenue24h)}
          color='text-success'
        />
        <StatCard
          label='Revenue (Last 7 Days)'
          value={stats!.revenue7d}
          formatted={formatCurrency(stats!.revenue7d)}
          color='text-success'
        />
        <StatCard
          label='Revenue (Last 30 Days)'
          value={stats!.revenue30d}
          formatted={formatCurrency(stats!.revenue30d)}
          color='text-success'
        />
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
        <StatCard
          label='Total Inventory Items'
          value={stats!.totalInventory}
          formatted={String(stats!.totalInventory)}
          color='text-warning'
        />
      </div>
    </div>
  );
}
