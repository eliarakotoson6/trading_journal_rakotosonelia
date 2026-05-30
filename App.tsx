import { useState, useEffect, useMemo } from 'react';
import { Plus, BarChart3, Table } from 'lucide-react';
import { supabase } from './lib/supabase';
import { Trade, TradeInsert, DateFilter } from './types/trade';
import { calculateStats, generateChartData, filterTradesByDate } from './lib/tradeStats';
import { KPICards } from './components/Dashboard';
import { Charts } from './components/Charts';
import { TradeForm } from './components/TradeForm';
import { TradeTable } from './components/TradeTable';

type View = 'dashboard' | 'trades';

function App() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>('dashboard');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');

  useEffect(() => {
    fetchTrades();
  }, []);

  const fetchTrades = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('trades')
        .select('*')
        .order('trade_date', { ascending: false });

      if (fetchError) throw fetchError;
      setTrades(data || []);
    } catch (err) {
      console.error('Error fetching trades:', err);
      setError('Failed to load trades. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const addTrade = async (trade: TradeInsert) => {
    try {
      const { error: insertError } = await supabase.from('trades').insert([trade]);
      if (insertError) throw insertError;
      await fetchTrades();
    } catch (err) {
      console.error('Error adding trade:', err);
      throw err;
    }
  };

  const deleteTrade = async (id: string) => {
    try {
      const { error: deleteError } = await supabase.from('trades').delete().eq('id', id);
      if (deleteError) throw deleteError;
      await fetchTrades();
    } catch (err) {
      console.error('Error deleting trade:', err);
      throw err;
    }
  };

  const filteredTrades = useMemo(() => {
    return filterTradesByDate(trades, dateFilter);
  }, [trades, dateFilter]);

  const stats = calculateStats(filteredTrades);
  const chartData = generateChartData(filteredTrades);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4f7fe] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7485f5] mx-auto mb-4"></div>
          <p className="text-[#021640] font-semibold">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7fe]">
      <header className="bg-gradient-to-r from-[#7485f5] to-[#6371e8] py-6 mb-8 shadow-lg">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-center sm:text-left">
              <h1 className="text-3xl font-bold text-white uppercase tracking-wide">
                Trading Journal
              </h1>
              <p className="text-purple-100 text-sm mt-1">Track Your Performance</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-white text-[#7485f5] rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                <Plus className="w-5 h-5" />
                Add Trade
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col sm:flex-row gap-3 mb-6 justify-between">
          <div className="flex gap-3">
            <button
              onClick={() => setView('dashboard')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold transition-all ${
                view === 'dashboard'
                  ? 'bg-[#7485f5] text-white shadow-md'
                  : 'bg-white text-[#021640] hover:bg-gray-50'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              Dashboard
            </button>
            <button
              onClick={() => setView('trades')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold transition-all ${
                view === 'trades'
                  ? 'bg-[#7485f5] text-white shadow-md'
                  : 'bg-white text-[#021640] hover:bg-gray-50'
              }`}
            >
              <Table className="w-5 h-5" />
              All Trades ({filteredTrades.length})
            </button>
          </div>

          <div className="flex gap-2 items-center">
            <label className="text-sm font-semibold text-[#021640]">Filter:</label>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as DateFilter)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640] bg-white font-semibold"
            >
              <option value="all">All Time</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 font-semibold">{error}</p>
          </div>
        )}

        {view === 'dashboard' ? (
          <>
            <KPICards stats={stats} />
            <Charts chartData={chartData} />
          </>
        ) : (
          <TradeTable trades={filteredTrades} onDelete={deleteTrade} />
        )}
      </div>

      {showForm && <TradeForm onSubmit={addTrade} onClose={() => setShowForm(false)} />}
    </div>
  );
}

export default App;
