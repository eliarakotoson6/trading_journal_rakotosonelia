import { useState, useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { TradeInsert, TradeOutcome, TradeSide, TradeModel, TradeSession, TradePair } from '../types/trade';
import { calculateDuration, calculateRR } from '../lib/tradeStats';

interface TradeFormProps {
  onSubmit: (trade: TradeInsert) => Promise<void>;
  onClose: () => void;
}

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxEs_-bXrleUKejT25shRczlqBXRpKl9zE_u4yTDpOYpdAvaD7lsk7My3yBXq8J2N72Qw/exec";

async function saveToGoogleSheets(trade: TradeInsert) {
  try {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(trade),
    });
    console.log("Trade saved to Google Sheets");
    return true;
  } catch (error) {
    console.error("Error saving to Google Sheets:", error);
    return false;
  }
}

export function TradeForm({ onSubmit, onClose }: TradeFormProps) {
  const [formData, setFormData] = useState<TradeInsert>({
    pair: 'EURUSD',
    trade_date: new Date().toISOString().split('T')[0],
    side: 'LONG',
    entry_price: undefined,
    opening_time: '',
    closing_time: '',
    model: 'Gibier',
    duration: '',
    sl: undefined,
    tp: undefined,
    session: 'AS',
    rr: 0,
    outcome: 'W',
    notes: '',
    screenshot_link: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-calculate RR
  useEffect(() => {
    const rr = calculateRR(formData.entry_price, formData.sl, formData.tp, formData.side);
    if (rr > 0) {
      setFormData(prev => ({ ...prev, rr: Number(rr.toFixed(2)) }));
    }
  }, [formData.entry_price, formData.sl, formData.tp, formData.side]);

  // Auto-calculate duration
  useEffect(() => {
    const duration = calculateDuration(formData.opening_time, formData.closing_time);
    if (duration) {
      setFormData(prev => ({ ...prev, duration }));
    }
  }, [formData.opening_time, formData.closing_time]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Save to Google Sheets (fire and forget, don't wait)
      saveToGoogleSheets(formData);

      // Save to Supabase
      await onSubmit(formData);

      onClose();
    } catch (error) {
      console.error('Error adding trade:', error);
      alert('Erreur lors de l\'ajout du trade. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex justify-between items-center z-10">
          <h2 className="text-xl font-bold text-[#021640]">Add New Trade</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#021640] mb-2">
                Pair *
              </label>
              <select
                required
                value={formData.pair}
                onChange={(e) => setFormData({ ...formData, pair: e.target.value as TradePair })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640] bg-white"
              >
                <option value="EURUSD">EURUSD</option>
                <option value="XAUUSD">XAUUSD</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#021640] mb-2">
                Side *
              </label>
              <select
                required
                value={formData.side}
                onChange={(e) => setFormData({ ...formData, side: e.target.value as TradeSide })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640] bg-white"
              >
                <option value="LONG">LONG</option>
                <option value="SHORT">SHORT</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#021640] mb-2">
                Date *
              </label>
              <input
                type="date"
                required
                value={formData.trade_date}
                onChange={(e) => setFormData({ ...formData, trade_date: e.target.value })}
                onDoubleClick={(e) => e.currentTarget.showPicker?.()}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640] cursor-pointer"
                title="Double-click to show calendar"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#021640] mb-2">
                Outcome *
              </label>
              <select
                required
                value={formData.outcome}
                onChange={(e) => setFormData({ ...formData, outcome: e.target.value as TradeOutcome })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640] bg-white"
              >
                <option value="W">Win (W)</option>
                <option value="L">Loss (L)</option>
                <option value="B.E">Break Even (B.E)</option>
                <option value="SP">Sortie de Position (SP)</option>
              </select>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-sm font-bold text-[#021640] mb-3">Price & Risk Management</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#021640] mb-2">
                  Entry
                </label>
                <input
                  type="number"
                  step="0.000001"
                  value={formData.entry_price || ''}
                  onChange={(e) => setFormData({ ...formData, entry_price: parseFloat(e.target.value) || undefined })}
                  placeholder="0.000000"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#021640] mb-2">
                  SL (Stop Loss)
                </label>
                <input
                  type="number"
                  step="0.000001"
                  value={formData.sl || ''}
                  onChange={(e) => setFormData({ ...formData, sl: parseFloat(e.target.value) || undefined })}
                  placeholder="0.000000"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#021640] mb-2">
                  TP (Take Profit)
                </label>
                <input
                  type="number"
                  step="0.000001"
                  value={formData.tp || ''}
                  onChange={(e) => setFormData({ ...formData, tp: parseFloat(e.target.value) || undefined })}
                  placeholder="0.000000"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640]"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-sm font-bold text-[#021640] mb-3">Time & Duration</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#021640] mb-2">
                  Opening Time (OT)
                </label>
                <input
                  type="time"
                  value={formData.opening_time || ''}
                  onChange={(e) => setFormData({ ...formData, opening_time: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#021640] mb-2">
                  Closing Time (CT)
                </label>
                <input
                  type="time"
                  value={formData.closing_time || ''}
                  onChange={(e) => setFormData({ ...formData, closing_time: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#021640] mb-2">
                  Duration (Auto)
                </label>
                <input
                  type="text"
                  value={formData.duration || ''}
                  readOnly
                  placeholder="HH:MM"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#021640] mb-2">
                Model *
              </label>
              <select
                required
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value as TradeModel })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640] bg-white"
              >
                <option value="Gibier">Gibier</option>
                <option value="CDI">CDI</option>
                <option value="Silver Bullet">Silver Bullet</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#021640] mb-2">
                Session *
              </label>
              <select
                required
                value={formData.session}
                onChange={(e) => setFormData({ ...formData, session: e.target.value as TradeSession })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640] bg-white"
              >
                <option value="AS">AS</option>
                <option value="LOKZ">LOKZ</option>
                <option value="NYOKZ">NYOKZ</option>
                <option value="LCKZ">LCKZ</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#021640] mb-2">
                RR (Auto-calculated)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.rr || ''}
                onChange={(e) => setFormData({ ...formData, rr: parseFloat(e.target.value) || 0 })}
                placeholder="Auto-calculated from Entry, SL, TP"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640] bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#021640] mb-2">
                Screenshot Link
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={formData.screenshot_link || ''}
                  onChange={(e) => setFormData({ ...formData, screenshot_link: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 pr-10 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640]"
                />
                {formData.screenshot_link && (
                  <a
                    href={formData.screenshot_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7485f5] hover:text-[#6371e8]"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#021640] mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              placeholder="Trade notes..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#7485f5] focus:border-transparent outline-none transition-all text-[#021640] resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-[#7485f5] to-[#6371e8] text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Adding...' : 'Add Trade'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
