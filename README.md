# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/shincanx/nested-json-flattener-b9vigm/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/shincanx/nested-json-flattener-b9vigm/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty [Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce). Least CPU time wins among entries that pass every hidden test.

## Approach

`main.ts` (plain JavaScript, Node.js standard library only) reads the single `.in` file from `$MAKEFUN_INPUT_DIR` (falling back to `/input`) and writes the matching `.out` file to `$MAKEFUN_OUTPUT_DIR` (falling back to `/output`).

- One `JSON.parse`, then one recursive flattening pass per row. Nested plain objects are flattened with dotted keys (`a.b.c`); arrays stay as compact `JSON.stringify` text; `null` and missing fields are empty cells; an empty object names no column.
- Each row is kept as a flat `[column, cell, column, cell, ...]` pair list with cells already CSV-escaped, so the output pass only places cells by column index and joins — no per-row lookup of every column, which matters on wide sparse tables. Locally this layout beat a per-row object map by about 15% on the practice test.
- Column names live in a null-prototype object (safe for `__proto__`, `constructor`, and dotted keys that collide with nested paths) and are sorted with JavaScript's default string order.
- Quoting is exact: a field is quoted only when it holds a comma, double quote, LF or CR, with inner quotes doubled; every line ends with one LF, including the last.

## Local results

- All 5 public examples from the bounty kit pass byte-for-byte, including the practice test (about 0.8 MB, about 1,000 rows, about 900 columns) at a median of about 260 ms per run locally, Node.js start included.
- 18 additional edge checks pass: empty input, empty objects, deep nesting, arrays of objects, quote/newline/comma/CR cells, exponent numbers, booleans, nulls, late-appearing columns, dotted keys sharing a column with nested paths, `__proto__`/`constructor` keys, header quoting and sort order, unquoted padded fields, mixed shapes for one key, decoded JSON escapes, unicode, and empty strings.
- Stress: 50,000 nested rows flatten in about 0.6 s locally (Node.js start included), producing about 3.0 MB of CSV.

## License

MIT, see [LICENSE](LICENSE).
