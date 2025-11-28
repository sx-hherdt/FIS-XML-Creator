import React, { useState } from 'react';
import { FIS_SX_FIELDS, ColumnMapping } from '../types';
import { suggestMapping } from '../services/geminiService';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

interface StepMappingProps {
  excelHeaders: string[];
  mapping: ColumnMapping;
  onUpdateMapping: (newMapping: ColumnMapping) => void;
  onNext: () => void;
  onBack: () => void;
}

const StepMapping: React.FC<StepMappingProps> = ({ 
  excelHeaders, 
  mapping, 
  onUpdateMapping, 
  onNext,
  onBack
}) => {
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleAutoMap = async () => {
    setIsAiLoading(true);
    const suggestion = await suggestMapping(excelHeaders);
    if (suggestion) {
      onUpdateMapping(suggestion);
    }
    setIsAiLoading(false);
  };

  const handleSelectChange = (fisKey: string, header: string) => {
    onUpdateMapping({
      ...mapping,
      [fisKey]: header
    });
  };

  const isFormValid = FIS_SX_FIELDS
    .filter(f => f.required)
    .every(f => mapping[f.key] && mapping[f.key] !== '');

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Map Columns</h2>
          <p className="text-slate-500">Match your Excel headers to the required FIS XML fields.</p>
        </div>
        <button
          onClick={handleAutoMap}
          disabled={isAiLoading}
          className={`
            flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all
            ${isAiLoading 
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
              : 'bg-purple-100 text-purple-700 hover:bg-purple-200 border border-purple-200'}
          `}
        >
          {isAiLoading ? (
            <div className="animate-spin h-4 w-4 border-2 border-purple-500 border-t-transparent rounded-full" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {isAiLoading ? 'Analyzing...' : 'AI Auto-Map'}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-12 gap-4 bg-slate-50 p-4 border-b border-slate-200 text-sm font-semibold text-slate-600">
          <div className="col-span-5">FIS Field</div>
          <div className="col-span-2 text-center">Required</div>
          <div className="col-span-5">Excel Column</div>
        </div>

        <div className="divide-y divide-slate-100">
          {FIS_SX_FIELDS.map((field) => (
            <div key={field.key} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-50 transition-colors">
              <div className="col-span-5">
                <div className="font-medium text-slate-900">{field.label}</div>
                <div className="text-xs text-slate-500">{field.description}</div>
              </div>
              <div className="col-span-2 flex justify-center">
                {field.required ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                    Required
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">
                    Optional
                  </span>
                )}
              </div>
              <div className="col-span-5">
                <select
                  value={mapping[field.key] || ''}
                  onChange={(e) => handleSelectChange(field.key, e.target.value)}
                  className={`
                    w-full rounded-lg border text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500
                    ${!mapping[field.key] && field.required 
                      ? 'border-red-200 bg-red-50 focus:border-red-500' 
                      : 'border-slate-300 hover:border-slate-400'}
                  `}
                >
                  <option value="">-- Select Column --</option>
                  {excelHeaders.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          onClick={onBack}
          className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={onNext}
          disabled={!isFormValid}
          className={`
            flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium text-white transition-all
            ${!isFormValid 
              ? 'bg-slate-300 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20'}
          `}
        >
          Next Step
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default StepMapping;