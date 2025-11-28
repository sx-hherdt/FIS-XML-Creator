
import React, { useEffect, useState } from 'react';
import { ColumnMapping, ExcelDataRow, RaceHeaderData } from '../types';
import { generateFisXml } from '../services/xmlGenerator';
import { Download, Check, Copy } from 'lucide-react';

interface StepPreviewProps {
  data: ExcelDataRow[];
  mapping: ColumnMapping;
  raceHeader: RaceHeaderData;
  onBack: () => void;
  onReset: () => void;
}

const StepPreview: React.FC<StepPreviewProps> = ({ 
  data, 
  mapping, 
  raceHeader,
  onBack,
  onReset
}) => {
  const [xmlContent, setXmlContent] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const xml = generateFisXml(data, mapping, raceHeader);
    setXmlContent(xml);
  }, [data, mapping, raceHeader]);

  const handleDownload = () => {
    const blob = new Blob([xmlContent], { type: 'text/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    // Filename format: Nation + Codex (e.g., SUI8094.xml)
    a.download = `${raceHeader.nation}${raceHeader.codex}.xml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(xmlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto h-[calc(100vh-200px)] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Review & Download</h2>
          <p className="text-slate-500">Your XML file is ready.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy Code'}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium shadow-lg shadow-green-600/20 transition-all"
          >
            <Download className="w-4 h-4" />
            Download XML
          </button>
        </div>
      </div>

      <div className="flex-1 bg-slate-900 rounded-xl shadow-inner overflow-hidden flex flex-col">
        <div className="bg-slate-800 px-4 py-2 flex items-center gap-2 border-b border-slate-700">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <span className="ml-2 text-xs font-mono text-slate-400">output.xml</span>
        </div>
        <div className="flex-1 overflow-auto p-4 custom-scrollbar">
          <pre className="text-sm font-mono text-blue-100 whitespace-pre">
            {xmlContent}
          </pre>
        </div>
      </div>

      <div className="flex justify-start mt-6">
        <button
          onClick={onBack}
          className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition-colors mr-auto"
        >
          Back to Edit
        </button>
        <button
            onClick={onReset}
            className="px-6 py-2.5 rounded-lg text-red-600 font-medium hover:bg-red-50 transition-colors"
        >
            Start Over
        </button>
      </div>
    </div>
  );
};

export default StepPreview;
