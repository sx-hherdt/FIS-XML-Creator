
export interface FISField {
  key: string;
  label: string;
  required: boolean;
  description: string;
  example: string;
}

export interface ExcelDataRow {
  [key: string]: string | number | undefined;
}

export interface ColumnMapping {
  [fisFieldKey: string]: string; // Maps FIS Field Key -> Excel Column Header
}

export interface RaceHeaderData {
  eventname: string;
  place: string;
  raceDateDay: string;
  raceDateMonth: string;
  raceDateYear: string;
  season: string;
  codex: string;
  gender: 'M' | 'W' | 'X'; // M=Men, W=Women, X=Mixed
  category: string; // e.g., WC, COC, FIS
  discipline: string; // SX
  nation: string; // Host nation
  status: string; // QLF or FN
  qualificationFormat: string;
  qualificationType: string;
}

export const FIS_SX_FIELDS: FISField[] = [
  { key: 'rank', label: 'Rank', required: true, description: 'Final position', example: '1' },
  { key: 'bib', label: 'Bib Number', required: true, description: 'Bib number', example: '12' },
  { key: 'fiscode', label: 'FIS Code', required: true, description: 'Unique FIS ID', example: '2534567' },
  { key: 'lastname', label: 'Last Name', required: true, description: 'Competitor surname', example: 'Smith' },
  { key: 'firstname', label: 'First Name', required: true, description: 'Competitor given name', example: 'John' },
  { key: 'nation', label: 'Nation', required: true, description: '3-letter country code', example: 'SUI' },
  { key: 'year', label: 'Year of Birth', required: true, description: 'YYYY', example: '1998' },
  { key: 'result', label: 'Race Result', required: false, description: 'Time or Points', example: '32.45' },
  { key: 'diff', label: 'Difference', required: false, description: 'Time difference', example: '+0.12' },
  { key: 'level', label: 'Phase/Level', required: false, description: 'Round reached (Big Final, etc)', example: 'Big Final' },
];

export enum AppStep {
  UPLOAD,
  MAPPING,
  DETAILS,
  PREVIEW
}
