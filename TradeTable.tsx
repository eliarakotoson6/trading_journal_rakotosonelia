import { useState } from 'react';
import { Trash2, ChevronUp, ChevronDown, ExternalLink } from 'lucide-react';
import { Trade } from '../types/trade';
import { format } from 'date-fns';

interface TradeTableProps {
  trades: Trade[];
  onDelete: (id: string) => Promise<void>;
}

type SortField = 'trade_date' | 'pair' | 'outcome' | 'rr' | 'session' | 'model' | 'entry_price';
type SortOrder = 'asc' | 'desc';

export function TradeTable({ trades, onDelete }: TradeTableProps) {
  const [sortField, setSortField] = useState<SortField>('trade_date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const sortedTrades = [...trades].sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    if (sortField === 'trade_date') {
      aValue = new Date(aValue as string).getTime();
      bValue = new Date(bValue as string).getTime();
    }

    if (aValue === undefined || aValue === null) aValue = 0;
    if (bValue === undefined || bValue === null) bValue = 0;

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    }
    return aValue < bValue ? 1 : -1;
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this trade?')) {
      setDeletingId(id);
      await onDelete(id);
      setDeletingId(null);
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? (
      <ChevronUp className="w-4 h-4" />
    ) : (
      <ChevronDown className="w-4 h-4" />
    );
  };

  const getOutcomeColor = (outcome: string) => {
    switch (outcome) {
      case 'W':
        return 'bg-green-100 text-green-700';
      case 'L':
        return 'bg-red-100 text-red-700';
      case 'B.E':
        return 'bg-yellow-100 text-yellow-700';
      case 'SP':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const formatTime = (time?: string) => {
    if (!time) return '-';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th
                onClick={() => handleSort('trade_date')}
                className="px-4 py-4 text-left text-xs font-bold text-[#021640] cursor-pointer hover:bg-gray-100 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  Date
                  <SortIcon field="trade_date" />
                </div>
              </th>
              <th
                onClick={() => handleSort('pair')}
                className="px-4 py-4 text-left text-xs font-bold text-[#021640] cursor-pointer hover:bg-gray-100 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  Pair
                  <SortIcon field="pair" />
                </div>
              </th>
              <th className="px-4 py-4 text-left text-xs font-bold text-[#021640] whitespace-nowrap">
                Side
              </th>
              <th
                onClick={() => handleSort('entry_price')}
                className="px-4 py-4 text-left text-xs font-bold text-[#021640] cursor-pointer hover:bg-gray-100 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  Entry
                  <SortIcon field="entry_price" />
                </div>
              </th>
              <th className="px-4 py-4 text-left text-xs font-bold text-[#021640] whitespace-nowrap">
                OT
              </th>
              <th className="px-4 py-4 text-left text-xs font-bold text-[#021640] whitespace-nowrap">
                CT
              </th>
              <th className="px-4 py-4 text-left text-xs font-bold text-[#021640] whitespace-nowrap">
                Duration
              </th>
              <th className="px-4 py-4 text-left text-xs font-bold text-[#021640] whitespace-nowrap">
                SL
              </th>
              <th className="px-4 py-4 text-left text-xs font-bold text-[#021640] whitespace-nowrap">
                TP
              </th>
              <th
                onClick={() => handleSort('model')}
                className="px-4 py-4 text-left text-xs font-bold text-[#021640] cursor-pointer hover:bg-gray-100 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  Model
                  <SortIcon field="model" />
                </div>
              </th>
              <th className="px-4 py-4 text-left text-xs font-bold text-[#021640] whitespace-nowrap">
                Session
              </th>
              <th
                onClick={() => handleSort('rr')}
                className="px-4 py-4 text-left text-xs font-bold text-[#021640] cursor-pointer hover:bg-gray-100 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  RR
                  <SortIcon field="rr" />
                </div>
              </th>
              <th
                onClick={() => handleSort('outcome')}
                className="px-4 py-4 text-left text-xs font-bold text-[#021640] cursor-pointer hover:bg-gray-100 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  Outcome
                  <SortIcon field="outcome" />
                </div>
              </th>
              <th className="px-4 py-4 text-left text-xs font-bold text-[#021640] whitespace-nowrap">
                Link
              </th>
              <th className="px-4 py-4 text-right text-xs font-bold text-[#021640] whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedTrades.length === 0 ? (
              <tr>
                <td colSpan={15} className="px-6 py-12 text-center text-gray-400">
                  No trades found for the selected period. Add your first trade to get started!
                </td>
              </tr>
            ) : (
              sortedTrades.map((trade) => (
                <tr key={trade.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-xs text-[#021640] whitespace-nowrap">
                    {format(new Date(trade.trade_date), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-[#021640] whitespace-nowrap">
                    {trade.pair}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#021640] whitespace-nowrap">
                    {trade.side}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#021640] whitespace-nowrap">
                    {trade.entry_price ? trade.entry_price.toFixed(5) : '-'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#021640] whitespace-nowrap">
                    {formatTime(trade.opening_time)}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#021640] whitespace-nowrap">
                    {formatTime(trade.closing_time)}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#021640] whitespace-nowrap">
                    {trade.duration || '-'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#021640] whitespace-nowrap">
                    {trade.sl ? trade.sl.toFixed(5) : '-'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#021640] whitespace-nowrap">
                    {trade.tp ? trade.tp.toFixed(5) : '-'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#021640] whitespace-nowrap">
                    {trade.model}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#021640] whitespace-nowrap">
                    {trade.session}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-[#021640] whitespace-nowrap">
                    {trade.rr}R
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ${getOutcomeColor(
                        trade.outcome
                      )}`}
                    >
                      {trade.outcome}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {trade.screenshot_link ? (
                      <a
                        href={trade.screenshot_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#7485f5] hover:text-[#6371e8]"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleDelete(trade.id)}
                      disabled={deletingId === trade.id}
                      className="text-red-400 hover:text-red-600 transition-colors disabled:opacity-50"
                      title="Delete trade"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
