'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { verifySuperAdmin } from '@/lib/checksuperAdmin';
import Sales from '@/model/sales';
import Inventory from '@/model/inventory';

function rangeStart(hours) {
  const now = new Date();
  return new Date(now.getTime() - hours * 60 * 60 * 1000);
}

async function getRevenueAggregate(startDate) {
  const [result] = await Sales.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: { $multiply: ['$price', '$quantity'] } },
      },
    },
  ]);
  return result?.totalRevenue ?? 0;
}

export async function fetchDashboardStatsAction() {
  try {
    await verifySuperAdmin();
    await connectToDatabase();

    const last24h = rangeStart(24);
    const last7d = rangeStart(168);
    const last30d = rangeStart(720);

    const [sales24h, sales7d, sales30d, totalInventory, revenue24h, revenue7d, revenue30d] =
      await Promise.all([
        Sales.countDocuments({ createdAt: { $gte: last24h } }),
        Sales.countDocuments({ createdAt: { $gte: last7d } }),
        Sales.countDocuments({ createdAt: { $gte: last30d } }),
        Inventory.countDocuments(),
        getRevenueAggregate(last24h),
        getRevenueAggregate(last7d),
        getRevenueAggregate(last30d),
      ]);

    return {
      success: true,
      data: {
        sales24h,
        sales7d,
        sales30d,
        totalInventory,
        revenue24h,
        revenue7d,
        revenue30d,
      },
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
