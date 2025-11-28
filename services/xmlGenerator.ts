
import { ColumnMapping, ExcelDataRow, RaceHeaderData } from "../types";

const escapeXml = (unsafe: string | number | undefined): string => {
  if (unsafe === undefined || unsafe === null) return '';
  const str = String(unsafe);
  return str.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
};

const formatFisTime = (val: string | number | undefined): string => {
    if (!val) return '';
    let str = String(val).trim();
    
    // If it looks like a number (e.g. 32.45), ensure 2 decimals and use comma
    // If it has a dot, replace with comma
    if (!isNaN(Number(str)) && str !== '') {
        return Number(str).toFixed(2).replace('.', ',');
    }
    
    // If it is already a string like "32.45" or "1:02.30"
    // FIS requires mm:ss,hh or ss,hh.
    // Replace dots with commas for the hundreds separator
    return str.replace('.', ',');
};

export const generateFisXml = (
  data: ExcelDataRow[],
  mapping: ColumnMapping,
  header: RaceHeaderData
): string => {
  // Structure matches FIS XML Schema for Ski Cross / Freestyle
  
  let xml = `<?xml version="1.0" encoding="utf-8" standalone="yes"?>
<Fisresults>
  <Raceheader Gender="${escapeXml(header.gender)}" Sector="FS">
    <Season>${escapeXml(header.season)}</Season>
    <Codex>${escapeXml(header.codex)}</Codex>
    <Nation>${escapeXml(header.nation)}</Nation>
    <Discipline>${escapeXml(header.discipline)}</Discipline>
    <Category>${escapeXml(header.category)}</Category>
    <Eventname>${escapeXml(header.eventname)}</Eventname>
    <Place>${escapeXml(header.place)}</Place>
    <Racedate>
      <Day>${escapeXml(header.raceDateDay)}</Day>
      <Month>${escapeXml(header.raceDateMonth)}</Month>
      <Year>${escapeXml(header.raceDateYear)}</Year>
    </Racedate>
  </Raceheader>
  <FS_race>
    <FS_raceinfo>
      <!-- Format information for Ski Cross, required from 2023 -->
      <Qualificationformat Format="${escapeXml(header.qualificationFormat)}" Type="${escapeXml(header.qualificationType)}"/>
      <Finalformat Perheat="4" Phase="sixteenfinal"/>
    </FS_raceinfo>
`;

  // Separate data into classified and not classified
  const classified: string[] = [];
  const notClassified: string[] = [];
  const IRM_CODES = ['DNS', 'DNF', 'NPS', 'DSQ', 'DQB'];

  data.forEach((row) => {
    const bib = mapping['bib'] ? row[mapping['bib']] : '';
    // We check rank column for IRMs as requested
    const rankRaw = mapping['rank'] ? row[mapping['rank']] : '';
    const rankStr = String(rankRaw || '').trim().toUpperCase();
    
    // We process the row if it has a Bib. 
    if (!bib) return;

    const competitorXml = `        <Competitor>
          <Fiscode>${escapeXml(mapping['fiscode'] ? row[mapping['fiscode']] : '')}</Fiscode>
          <Lastname>${escapeXml(mapping['lastname'] ? row[mapping['lastname']] : '')}</Lastname>
          <Firstname>${escapeXml(mapping['firstname'] ? row[mapping['firstname']] : '')}</Firstname>
          <Nation>${escapeXml(mapping['nation'] ? row[mapping['nation']] : '')}</Nation>
          <YearOfBirth>${escapeXml(mapping['year'] ? row[mapping['year']] : '')}</YearOfBirth>
${(mapping['level'] && row[mapping['level']]) ? `          <Level>${escapeXml(row[mapping['level']])}</Level>\n` : ''}        </Competitor>`;

    if (IRM_CODES.includes(rankStr)) {
      // Add to Not Classified
      let entry = `      <FS_notranked>
        <Bib>${escapeXml(bib)}</Bib>
${competitorXml}
        <IRM>${escapeXml(rankStr)}</IRM>
      </FS_notranked>`;
      notClassified.push(entry);
    } else {
      // Add to Classified
      let entry = `      <FS_ranked Status="${escapeXml(header.status)}">
        <Rank>${escapeXml(rankRaw)}</Rank>
        <Bib>${escapeXml(bib)}</Bib>
${competitorXml}`;

      // Add result details if they exist
      if (mapping['result'] && row[mapping['result']]) {
          entry += `\n        <FS_result>`;
          entry += `\n          <Totaltime>${formatFisTime(row[mapping['result']])}</Totaltime>`;
          entry += `\n        </FS_result>`;
      }
      if (mapping['diff'] && row[mapping['diff']]) {
          entry += `\n        <TimeDiff>${formatFisTime(row[mapping['diff']])}</TimeDiff>`;
      }

      entry += `\n      </FS_ranked>`;
      classified.push(entry);
    }
  });

  // Append Classified
  xml += `    <FS_classified>\n`;
  xml += classified.join('\n');
  xml += `\n    </FS_classified>\n`;

  // Append Not Classified if any exist
  if (notClassified.length > 0) {
    xml += `    <FS_notclassified>\n`;
    xml += notClassified.join('\n');
    xml += `\n    </FS_notclassified>\n`;
  }

  xml += `  </FS_race>
</Fisresults>`;

  return xml;
};
