import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Entrypoint per the bounty kit: read the single .in file from the input
// directory and write the matching .out file to the output directory.
const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const fileName = readdirSync(inputDir).find((f) => f.endsWith('.in'));
const records = JSON.parse(readFileSync(inputDir + '/' + fileName, 'utf8'));

// A field is quoted exactly when it holds a comma, a double quote, an LF
// or a CR; inner quotes are doubled. Everything else is written as-is.
function csvField(text) {
  if (text.indexOf(',') < 0 && text.indexOf('"') < 0 && text.indexOf('\n') < 0 && text.indexOf('\r') < 0) {
    return text;
  }
  return '"' + text.replaceAll('"', '""') + '"';
}

// One flattening pass over the parsed input. Each row becomes a flat
// [column, cell, column, cell, ...] pair list with cells already escaped,
// so writing the table is just placing cells by column index and joining:
// no lookup of every column in every row, which matters on wide sparse
// tables. The column set is a null-prototype object, so column names like
// __proto__ or constructor, and dotted keys that collide with a nested
// path, are all recorded as ordinary names.
const columnSet = Object.create(null);
const flatRows = new Array(records.length);

function flatten(obj, prefix, pairs) {
  for (const key in obj) {
    const value = obj[key];
    const column = prefix === '' ? key : prefix + '.' + key;
    if (value === null) {
      columnSet[column] = 1;
      pairs.push(column, '');
    } else if (typeof value === 'object') {
      if (Array.isArray(value)) {
        columnSet[column] = 1;
        pairs.push(column, csvField(JSON.stringify(value)));
      } else {
        flatten(value, column, pairs);
      }
    } else if (typeof value === 'string') {
      columnSet[column] = 1;
      pairs.push(column, csvField(value));
    } else {
      columnSet[column] = 1;
      pairs.push(column, String(value));
    }
  }
}

for (let i = 0; i < records.length; i++) {
  const pairs = [];
  flatten(records[i], '', pairs);
  flatRows[i] = pairs;
}

const header = Object.keys(columnSet).sort();
const width = header.length;
const columnIndex = Object.create(null);
for (let i = 0; i < width; i++) columnIndex[header[i]] = i;
const lines = new Array(flatRows.length + 1);
const headerCells = new Array(width);
for (let i = 0; i < width; i++) headerCells[i] = csvField(header[i]);
lines[0] = headerCells.join(',');
for (let r = 0; r < flatRows.length; r++) {
  const pairs = flatRows[r];
  const cells = new Array(width).fill('');
  for (let i = 0; i < pairs.length; i += 2) cells[columnIndex[pairs[i]]] = pairs[i + 1];
  lines[r + 1] = cells.join(',');
}

writeFileSync(outputDir + '/' + fileName.slice(0, -3) + '.out', lines.join('\n') + '\n');
