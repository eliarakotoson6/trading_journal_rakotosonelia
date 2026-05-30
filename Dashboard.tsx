import { TrendingUp, Trophy, Percent, Coins, Clock } from 'lucide-react';
import { TradeStats } from '../types/trade';
import { formatDuration } from '../lib/tradeStats';

interface KPICardsProps {
  stats: TradeStats;
}

export function KPICards({ stats }: KPICardsProps) {
  const kpis = [
    {
      title: 'Total Trades',
      value: stats.totalTrades,
      icon: TrendingUp,
      color: '#7485f5',
    },
    {
      title: 'Win Rate',
      value: `${stats.winRate.toFixed(1)}%`,
      icon: Trophy,
      color: '#10B981',
    },
    {
      title: 'Profit Factor',
      value: `${stats.profitFactor.toFixed(2)}%`,
      icon: Percent,
      color: '#F59E0B',
    },
    {
      title: 'Total RR',
      value: `${stats.totalRR.toFixed(2)}R`,
      icon: Coins,
      color: '#7485f5',
    },
    {
      title: 'Avg. Duration',
      value: formatDuration(stats.avgDurationMinutes),
      icon: Clock,
      color: '#EC4899',
    },
  ];

  return (
    <div className="mb-12">
      <div className="flex flex-wrap justify-center gap-6">
        {kpis.map((kpi) => (
          <div
            key={kpi.title}
            className="w-[290px] h-[100px] bg-white rounded-xl shadow-sm px-5 py-4 flex flex-col justify-between border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold text-[#021640]">{kpi.title}</h3>
              <kpi.icon className="w-5 h-5" style={{ color: kpi.color }} />
            </div>
            <p className="text-2xl font-bold text-[#021640]">{kpi.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
