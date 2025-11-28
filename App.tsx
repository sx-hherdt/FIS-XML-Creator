
import React, { useState } from 'react';
import { AppStep, ExcelDataRow, ColumnMapping, RaceHeaderData } from './types';
import StepUpload from './components/StepUpload';
import StepMapping from './components/StepMapping';
import StepDetails from './components/StepDetails';
import StepPreview from './components/StepPreview';
import { Snowflake, ChevronRight } from 'lucide-react';

const INITIAL_RACE_HEADER: RaceHeaderData = {
  eventname: '',
  place: '',
  raceDateDay: new Date().getDate().toString(),
  raceDateMonth: (new Date().getMonth() + 1).toString(),
  raceDateYear: new Date().getFullYear().toString(),
  season: new Date().getMonth() > 5 ? (new Date().getFullYear() + 1).toString() : new Date().getFullYear().toString(),
  codex: '',
  gender: 'M',
  category: 'WC',
  discipline: 'SX',
  nation: '',
  status: 'QLF',
  qualificationFormat: 'qualification',
  qualificationType: 'single-run'
};

function App() {
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD);
  const [excelData, setExcelData] = useState<ExcelDataRow[]>([]);
  const [excelHeaders, setExcelHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [raceHeader, setRaceHeader] = useState<RaceHeaderData>(INITIAL_RACE_HEADER);

  const handleDataLoaded = (data: ExcelDataRow[], headers: string[]) => {
    setExcelData(data);
    setExcelHeaders(headers);
    setStep(AppStep.MAPPING);
  };

  const renderStep = () => {
    switch (step) {
      case AppStep.UPLOAD:
        return <StepUpload onDataLoaded={handleDataLoaded} />;
      case AppStep.MAPPING:
        return (
          <StepMapping 
            excelHeaders={excelHeaders}
            mapping={mapping}
            onUpdateMapping={setMapping}
            onNext={() => setStep(AppStep.DETAILS)}
            onBack={() => setStep(AppStep.UPLOAD)}
          />
        );
      case AppStep.DETAILS:
        return (
            <StepDetails
                data={raceHeader}
                onChange={setRaceHeader}
                onNext={() => setStep(AppStep.PREVIEW)}
                onBack={() => setStep(AppStep.MAPPING)}
            />
        );
      case AppStep.PREVIEW:
        return (
          <StepPreview 
            data={excelData}
            mapping={mapping}
            raceHeader={raceHeader}
            onBack={() => setStep(AppStep.DETAILS)}
            onReset={() => {
                setStep(AppStep.UPLOAD);
                setExcelData([]);
                setMapping({});
            }}
          />
        );
    }
  };

  const steps = [
    { id: AppStep.UPLOAD, label: 'Upload' },
    { id: AppStep.MAPPING, label: 'Map Columns' },
    { id: AppStep.DETAILS, label: 'Race Details' },
    { id: AppStep.PREVIEW, label: 'Review' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Snowflake className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              FIS SX <span className="text-blue-600">Converter</span>
            </h1>
          </div>
          <div className="text-sm text-slate-500 hidden sm:block">
            Standard Data Exchange for Ski Cross
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex items-center justify-center">
            {steps.map((s, index) => (
              <div key={s.id} className="flex items-center">
                <div className={`flex flex-col items-center relative z-10 ${index <= step ? 'text-blue-600' : 'text-slate-400'}`}>
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300
                    ${step === s.id ? 'bg-blue-600 text-white ring-4 ring-blue-100' : 
                      index < step ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'}
                  `}>
                    {index + 1}
                  </div>
                  <span className={`absolute -bottom-8 text-xs font-medium whitespace-nowrap transition-colors duration-300
                     ${step === s.id ? 'text-blue-700' : 'text-slate-500'}`}>
                    {s.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-12 sm:w-24 h-0.5 mx-2 ${index < step ? 'bg-blue-600' : 'bg-slate-200'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="animate-fade-in">
          {renderStep()}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-slate-400">
          &copy; {new Date().getFullYear()} FIS SX Converter Tool.
        </div>
      </footer>
    </div>
  );
}

export default App;
