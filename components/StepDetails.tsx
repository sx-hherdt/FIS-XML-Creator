
import React, { useEffect } from 'react';
import { RaceHeaderData } from '../types';
import { ArrowRight } from 'lucide-react';

interface StepDetailsProps {
  data: RaceHeaderData;
  onChange: (data: RaceHeaderData) => void;
  onNext: () => void;
  onBack: () => void;
}

const StepDetails: React.FC<StepDetailsProps> = ({ data, onChange, onNext, onBack }) => {
  const handleChange = (field: keyof RaceHeaderData, value: string) => {
    onChange({ ...data, [field]: value });
  };

  // Auto-calculate season when month/year changes if season is empty or looks like default
  useEffect(() => {
    if (data.raceDateMonth && data.raceDateYear) {
        const month = parseInt(data.raceDateMonth, 10);
        const year = parseInt(data.raceDateYear, 10);
        
        if (!isNaN(month) && !isNaN(year)) {
             // FIS Season usually starts July 1st. 
            // e.g. Nov 2022 is Season 2023. Feb 2022 is Season 2022.
            const season = month >= 7 ? year + 1 : year;
            
            // Only update if current season is empty or doesn't match calculation (to prevent overwriting manual edits if logic differs)
            if (!data.season || Math.abs(parseInt(data.season) - season) <= 1) {
                handleChange('season', season.toString());
            }
        }
    }
  }, [data.raceDateMonth, data.raceDateYear]);

  // Handle format change to ensure type is valid
  const handleFormatChange = (newFormat: string) => {
    let newType = data.qualificationType;
    
    if (newFormat === 'round-robin') {
        // Default to single-panel if switching to round-robin
        if (newType !== 'single-panel' && newType !== 'double-panel') {
            newType = 'single-panel';
        }
    } else {
        // Default to single-run if switching away from round-robin
        if (newType === 'single-panel' || newType === 'double-panel') {
            newType = 'single-run';
        }
    }

    onChange({
        ...data,
        qualificationFormat: newFormat,
        qualificationType: newType
    });
  };

  const isFormValid = Object.values(data).every(val => (val as string).trim() !== '');

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Race Information</h2>
      <p className="text-slate-500 mb-8">Enter the race details for the XML header.</p>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
        
        <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Event Name</label>
                <input
                type="text"
                value={data.eventname}
                onChange={(e) => handleChange('eventname', e.target.value)}
                className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="e.g. Men's Ski Cross"
                />
            </div>
            
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Place / Resort</label>
                <input
                type="text"
                value={data.place}
                onChange={(e) => handleChange('place', e.target.value)}
                className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="e.g. Beijing (CHN)"
                />
            </div>
            
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nation (Host)</label>
                <input
                type="text"
                maxLength={3}
                value={data.nation}
                onChange={(e) => handleChange('nation', e.target.value.toUpperCase())}
                className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="CHN"
                />
            </div>

            <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Race Date</label>
                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <input
                            type="number"
                            min="1"
                            max="31"
                            value={data.raceDateDay}
                            onChange={(e) => handleChange('raceDateDay', e.target.value)}
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="Day (DD)"
                        />
                    </div>
                    <div>
                        <input
                            type="number"
                            min="1"
                            max="12"
                            value={data.raceDateMonth}
                            onChange={(e) => handleChange('raceDateMonth', e.target.value)}
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="Month (MM)"
                        />
                    </div>
                    <div>
                        <input
                            type="number"
                            min="2000"
                            value={data.raceDateYear}
                            onChange={(e) => handleChange('raceDateYear', e.target.value)}
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="Year (YYYY)"
                        />
                    </div>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Season</label>
                <input
                type="number"
                value={data.season}
                onChange={(e) => handleChange('season', e.target.value)}
                className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="2022"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Codex</label>
                <input
                type="text"
                value={data.codex}
                onChange={(e) => handleChange('codex', e.target.value)}
                className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="e.g. 8094"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                <select
                value={data.gender}
                onChange={(e) => handleChange('gender', e.target.value as any)}
                className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                <option value="M">Men (M)</option>
                <option value="W">Women (W)</option>
                <option value="X">Mixed (X)</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select
                    value={data.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                    className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                    <option value="WC">World Cup (WC)</option>
                    <option value="COC">Continental Cup (COC)</option>
                    <option value="FIS">FIS Race (FIS)</option>
                    <option value="WJC">Junior World Champ (WJC)</option>
                    <option value="WSC">World Championships (WSC)</option>
                    <option value="OWG">Olympic Winter Games (OWG)</option>
                    <option value="NC">National Champs (NC)</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Discipline</label>
                <input
                type="text"
                value={data.discipline}
                readOnly
                className="w-full rounded-lg border-slate-300 border px-3 py-2 bg-slate-100 text-slate-500 focus:outline-none cursor-not-allowed"
                />
            </div>

             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select
                    value={data.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                    <option value="QLF">Qualification (QLF)</option>
                    <option value="FN">Final (FN)</option>
                    <option value="RL">Unofficial (RL)</option>
                    <option value="OFF">Official (OFF)</option>
                </select>
            </div>
        </div>

        <div className="border-t border-slate-200 pt-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Format Configuration</h3>
            <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Qualification Format</label>
                    <select
                        value={data.qualificationFormat}
                        onChange={(e) => handleFormatChange(e.target.value)}
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                        <option value="qualification">Qualification</option>
                        <option value="seeding">Seeding</option>
                        <option value="qualification-heat">Qualification Heat</option>
                        <option value="round-robin">Round Robin</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                    <select
                        value={data.qualificationType}
                        onChange={(e) => handleChange('qualificationType', e.target.value)}
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                        {data.qualificationFormat === 'round-robin' ? (
                            <>
                                <option value="single-panel">Single Panel</option>
                                <option value="double-panel">Double Panel</option>
                            </>
                        ) : (
                            <option value="single-run">Single Run</option>
                        )}
                    </select>
                </div>
            </div>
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

export default StepDetails;
