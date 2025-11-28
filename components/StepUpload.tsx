import React, { useCallback, useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { ExcelDataRow } from '../types';

interface StepUploadProps {
  onDataLoaded: (data: ExcelDataRow[], headers: string[]) => void;
}

const StepUpload: React.FC<StepUploadProps> = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const processFile = useCallback((file: File) => {
    setError(null);
    setIsLoading(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Parse data to JSON
        const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (rawData.length < 2) {
          throw new Error("File appears to be empty or missing headers.");
        }

        const headers = rawData[0] as string[];
        // Filter out empty rows
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as ExcelDataRow[];

        onDataLoaded(jsonData, headers);
      } catch (err) {
        console.error(err);
        setError("Failed to parse Excel file. Please ensure it is a valid .xlsx or .xls file.");
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsBinaryString(file);
  }, [onDataLoaded]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div 
        className={`relative border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center transition-all duration-300
          ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white'}
          ${isLoading ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <div className="bg-blue-100 p-4 rounded-full mb-4">
          <FileSpreadsheet className="w-10 h-10 text-blue-600" />
        </div>
        
        <h3 className="text-xl font-semibold text-slate-800 mb-2">Upload your Excel File</h3>
        <p className="text-slate-500 text-center mb-6 max-w-sm">
          Drag and drop your race results spreadsheet here, or click to browse.
          Supports .xlsx and .xls
        </p>

        <label className="relative">
          <input 
            type="file" 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept=".xlsx, .xls"
            onChange={handleChange}
          />
          <span className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-lg transition-colors cursor-pointer shadow-sm flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Select File
          </span>
        </label>

        {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-xl">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 text-sm border border-red-100">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
};

export default StepUpload;