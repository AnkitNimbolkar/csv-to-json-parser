const fs = require('fs');
const readline = require('readline');
const { setNested } = require('./utils');

async function* parseCSVStream(filePath) {
  const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
  let buffer = '';
  for await (const chunk of stream) {
    buffer += chunk;
    let pos = 0;
    while (pos < buffer.length) {
      // find newline, but only accept newline if outside quotes
      let inQuotes = false;
      let lineEnd = -1;
      for (let i = pos; i < buffer.length; i++) {
        const ch = buffer[i];
        if (ch === '"') {
          if (inQuotes && buffer[i + 1] === '"') {
            i++; 
            continue;
          }
          inQuotes = !inQuotes;
        } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
          lineEnd = i;
          break;
        }
      }
      if (lineEnd === -1) break; 
      const line = buffer.slice(pos, lineEnd);
      let advance = 1;
      if (buffer[lineEnd] === '\r' && buffer[lineEnd + 1] === '\n') advance = 2;
      pos = lineEnd + advance;
      yield* processLine(line);
    }
    buffer = buffer.slice(pos);
  }
  if (buffer.length > 0) {
    yield* processLine(buffer);
  }

  function* processLine(line) {
    processedLines.push(line);
  }
}


async function* parseFileRows(filePath) {
  const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
  let leftover = '';
  const lines = [];
  function extractCompleteRecords(buf) {
    const records = [];
    let start = 0;
    let inQuotes = false;
    for (let i = 0; i < buf.length; i++) {
      const ch = buf[i];
      if (ch === '"') {
        if (inQuotes && buf[i + 1] === '"') {
          i++;
          continue;
        }
        inQuotes = !inQuotes;
      } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
        const rec = buf.slice(start, i);
        records.push(rec);
        if (ch === '\r' && buf[i + 1] === '\n') i++;
        start = i + 1;
      }
    }
    return { records, remainder: buf.slice(start) };
  }

  // transform a single record string into array of fields
  function parseRecordToFields(record) {
    const fields = [];
    let cur = '';
    let i = 0;
    const n = record.length;
    let inQuotes = false;
    while (i < n) {
      const ch = record[i];
      if (ch === '"') {
        if (inQuotes && record[i + 1] === '"') {
          cur += '"';
          i += 2;
          continue;
        }
        inQuotes = !inQuotes;
        i++;
        continue;
      }
      if (ch === ',' && !inQuotes) {
        fields.push(cur);
        cur = '';
        i++;
        continue;
      }
      cur += ch;
      i++;
    }
    fields.push(cur);
    // trim whitespace around unquoted fields
    return fields.map(f => f.trim());
  }

  // streaming read
  for await (const chunk of stream) {
    leftover += chunk;
    const { records, remainder } = extractCompleteRecords(leftover);
    for (const rec of records) lines.push(rec);
    leftover = remainder;
    while (lines.length > 0) {
      const rec = lines.shift();
      const fields = parseRecordToFields(rec);
      yield fields;
    }
  }
  // leftover final record
  if (leftover.length > 0) {
    const fields = parseRecordToFields(leftover);
    yield fields;
  }
}

async function* buildObjectsFromCsv(filePath) {
  const rows = parseFileRows(filePath);
  let header = null;
  for await (const fields of rows) {
    if (!header) {
      header = fields.map(h => h.trim());
      continue;
    }
    // map header -> field value
    const obj = {};
    for (let i = 0; i < header.length; i++) {
      const key = header[i];
      const value = i < fields.length ? fields[i] : '';
      if (key.includes('.')) {
        const path = key.split('.');
        setNested(obj, path, value === '' ? null : value);
      } else {
        obj[key] = value === '' ? null : value;
      }
    }
    yield obj;
  }
}

module.exports = { buildObjectsFromCsv };
