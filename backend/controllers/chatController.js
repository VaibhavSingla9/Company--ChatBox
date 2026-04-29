// const PlantData     = require("../models/PlantData");
// const UploadSession = require("../models/UploadSession");

// // ════════════════════════════════════════════════════════════════
// // HELPER: Find best matching column using scoring
// // ════════════════════════════════════════════════════════════════
// function findMatchingColumn(userInput, columns) {
//   const input = userInput.toLowerCase().trim();
//   let bestMatch = null, bestScore = 0;

//   for (const col of columns) {
//     const colLower = col.toLowerCase().trim();
//     let score = 0;
//     if (colLower === input) return col;
//     if (input.includes(colLower))  score = Math.max(score, 50 + colLower.length);
//     if (colLower.includes(input))  score = Math.max(score, 40 + input.length);
//     const cw = colLower.split(/[\s_()%/,.-]+/).filter((w) => w.length > 1);
//     const iw = input.split(/[\s_()%/,.-]+/).filter((w) => w.length > 1);
//     let matched = 0;
//     for (const w of cw) { if (iw.includes(w)) matched++; }
//     if (matched > 0) score = Math.max(score, (matched / cw.length) * 30 + matched * 5);
//     if (score > bestScore) { bestScore = score; bestMatch = col; }
//   }
//   return bestScore > 0 ? bestMatch : null;
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Find best matching sheet name
// // ════════════════════════════════════════════════════════════════
// function findMatchingSheet(userInput, sheets) {
//   const input = userInput.toLowerCase().trim();
//   let bestMatch = null, bestScore = 0;

//   for (const sheet of sheets) {
//     const name = sheet.sheetName.toLowerCase().trim();
//     let score = 0;
//     if (name === input) return sheet;
//     if (input.includes(name)) score = Math.max(score, 50 + name.length);
//     if (name.includes(input)) score = Math.max(score, 40 + input.length);
//     const sw = name.split(/[\s_\-]+/).filter((w) => w.length > 1);
//     const iw = input.split(/[\s_\-]+/).filter((w) => w.length > 1);
//     let matched = 0;
//     for (const w of sw) {
//       if (iw.some((i) => i.includes(w) || w.includes(i))) matched++;
//     }
//     if (matched > 0) score = Math.max(score, (matched / sw.length) * 30 + matched * 5);
//     if (score > bestScore) { bestScore = score; bestMatch = sheet; }
//   }
//   return bestScore > 0 ? bestMatch : null;
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Normalize for comparison (strips separators)
// // ════════════════════════════════════════════════════════════════
// function normalize(str) {
//   return String(str ?? "").trim().toLowerCase().replace(/[.\-\/\s:]/g, "");
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Find a row by matching a value across all columns
// // ════════════════════════════════════════════════════════════════
// function findRowByValue(searchValue, rows, columns) {
//   const searchNorm  = normalize(searchValue);
//   const searchLower = String(searchValue).toLowerCase().trim();

//   for (const row of rows) {
//     for (const col of columns) {
//       const cell = String(row.data[col] ?? "").trim();
//       if (!cell) continue;
//       if (normalize(cell) === searchNorm)            return { row, matchedCol: col, matchedVal: cell };
//       if (cell.toLowerCase() === searchLower)        return { row, matchedCol: col, matchedVal: cell };
//       if (searchLower.includes(cell.toLowerCase()) && cell.length > 3)
//         return { row, matchedCol: col, matchedVal: cell };
//     }
//   }
//   return null;
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Extract date / time / number from question
// // ════════════════════════════════════════════════════════════════
// function extractLookupValue(userInput, columns, rows) {
//   // 1. Date pattern first
//   const dateMatch = userInput.match(/\d{1,2}[./\-]\d{1,2}[./\-]\d{2,4}|\d{4}[./\-]\d{1,2}[./\-]\d{1,2}/);
//   if (dateMatch) return dateMatch[0];

//   // 2. Time pattern
//   const timeMatch = userInput.match(/\b\d{1,2}:\d{2}(:\d{2})?\b/);
//   if (timeMatch) return timeMatch[0];

//   // 3. Number that exists in data
//   const numMatch = userInput.match(/\b\d+(\.\d+)?\b/);
//   if (numMatch) {
//     const num = numMatch[0];
//     for (const row of rows) {
//       for (const col of columns) {
//         if (normalize(String(row.data[col] ?? "")) === normalize(num)) return num;
//       }
//     }
//   }

//   // 4. Any actual cell value mentioned verbatim (longest first)
//   const allVals = [];
//   for (const row of rows) {
//     for (const col of columns) {
//       const v = String(row.data[col] ?? "").trim();
//       if (v && v.length > 1) allVals.push(v);
//     }
//   }
//   allVals.sort((a, b) => b.length - a.length);
//   for (const val of allVals) {
//     if (userInput.toLowerCase().includes(val.toLowerCase())) return val;
//   }

//   return null;
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Format full row as bullet list
// // ════════════════════════════════════════════════════════════════
// function formatRow(data) {
//   return Object.entries(data)
//     .filter(([, v]) => v !== null && v !== undefined && v !== "")
//     .map(([k, v]) => `• **${k}**: ${v}`)
//     .join("\n");
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Find highest or lowest value row
// // ════════════════════════════════════════════════════════════════
// function findExtreme(rows, column, firstCol, type = "highest") {
//   let bestRow = null, bestVal = type === "highest" ? -Infinity : Infinity, bestId = null;
//   for (const row of rows) {
//     const val = parseFloat(row.data[column]);
//     if (isNaN(val)) continue;
//     const id = row.data[firstCol] ?? `Row ${row.rowIndex}`;
//     if (type === "highest" ? val > bestVal : val < bestVal) {
//       bestVal = val; bestRow = row; bestId = id;
//     }
//   }
//   return { row: bestRow, id: bestId, value: bestVal };
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Calculate average of a column
// // ════════════════════════════════════════════════════════════════
// function calcAverage(rows, column) {
//   const nums = rows.map((r) => parseFloat(r.data[column])).filter((v) => !isNaN(v));
//   if (!nums.length) return null;
//   return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2);
// }

// // ════════════════════════════════════════════════════════════════
// // MAIN HANDLER — POST /api/chat
// // ════════════════════════════════════════════════════════════════
// const handleChat = async (req, res) => {
//   try {
//     const { message } = req.body;
//     if (!message?.trim()) {
//       return res.status(400).json({ error: "Message cannot be empty" });
//     }

//     const session = await UploadSession.findOne({ isActive: true }).sort({ createdAt: -1 });
//     if (!session) {
//       return res.json({ reply: "No Excel data uploaded yet. Please upload the plant data Excel file first." });
//     }

//     const userInput  = message.trim();
//     const inputLower = userInput.toLowerCase();
//     const sheets     = session.sheets ?? [];

//     // ── List all sheets ──────────────────────────────────────
//     if (
//       (inputLower.includes("sheet") || inputLower.includes("tab")) &&
//       (inputLower.includes("list") || inputLower.includes("show") ||
//        inputLower.includes("what") || inputLower.includes("available") ||
//        inputLower.includes("all"))
//     ) {
//       const list = sheets.map((s, i) =>
//         `${i + 1}. **${s.sheetName}** — ${s.totalRows} rows, ${s.columns.length} columns`
//       ).join("\n");
//       return res.json({
//         reply: `The file **"${session.fileName}"** has **${sheets.length} sheets**:\n\n${list}\n\nExample queries:\n• *"In [sheet name], what is [column] on [date]"*\n• *"In [sheet name], what columns are available?"*`,
//       });
//     }

//     // ── Summary ──────────────────────────────────────────────
//     if (inputLower.includes("summary") || inputLower.includes("overview")) {
//       const list = sheets.map((s) => `• **${s.sheetName}** — ${s.totalRows} rows`).join("\n");
//       return res.json({ reply: `**File:** ${session.fileName}\n**Total sheets:** ${sheets.length}\n\n${list}` });
//     }

//     // ── Detect which sheet the user is asking about ──────────
//     const matchedSheet = findMatchingSheet(inputLower, sheets);

//     if (!matchedSheet) {
//       const sheetNames = sheets.map((s) => `• ${s.sheetName}`).join("\n");
//       return res.json({
//         reply: `Please specify which sheet you want to query.\n\nAvailable sheets:\n${sheetNames}\n\nExample:\n*"In Inv Gen sheet, what is EP on 25.01.2026"*`,
//       });
//     }

//     const sheetName    = matchedSheet.sheetName;
//     const sheetColumns = matchedSheet.columns ?? [];

//     // ── List columns of this sheet ───────────────────────────
//     if (
//       inputLower.includes("column") || inputLower.includes("field") ||
//       inputLower.includes("what data") || inputLower.includes("available") ||
//       inputLower.includes("headers")
//     ) {
//       return res.json({
//         reply: `**${sheetName}** has **${sheetColumns.length}** columns:\n\n${sheetColumns.map((c, i) => `${i + 1}. ${c}`).join("\n")}`,
//       });
//     }

//     // ── Load rows for this specific sheet ────────────────────
//     const sheetRows = await PlantData.find({
//       uploadId:  session.uploadId,
//       sheetName: sheetName,
//     }).lean();

//     if (!sheetRows.length) {
//       return res.json({ reply: `The sheet **${sheetName}** has no data rows.` });
//     }

//     // ── Highest ──────────────────────────────────────────────
//     if (
//       inputLower.includes("highest") || inputLower.includes("maximum") ||
//       inputLower.includes("most") || inputLower.includes("max ")
//     ) {
//       const col = findMatchingColumn(inputLower, sheetColumns);
//       if (col) {
//         const result = findExtreme(sheetRows, col, sheetColumns[0], "highest");
//         if (result.row) return res.json({
//           reply: `In **${sheetName}**, the **highest ${col}** is **${result.value}** — at **${result.id}**`,
//         });
//       }
//     }

//     // ── Lowest ───────────────────────────────────────────────
//     if (
//       inputLower.includes("lowest") || inputLower.includes("minimum") ||
//       inputLower.includes("least") || inputLower.includes("min ")
//     ) {
//       const col = findMatchingColumn(inputLower, sheetColumns);
//       if (col) {
//         const result = findExtreme(sheetRows, col, sheetColumns[0], "lowest");
//         if (result.row) return res.json({
//           reply: `In **${sheetName}**, the **lowest ${col}** is **${result.value}** — at **${result.id}**`,
//         });
//       }
//     }

//     // ── Average ──────────────────────────────────────────────
//     if (inputLower.includes("average") || inputLower.includes("avg") || inputLower.includes("mean")) {
//       const col = findMatchingColumn(inputLower, sheetColumns);
//       if (col) {
//         const avg = calcAverage(sheetRows, col);
//         if (avg !== null) return res.json({
//           reply: `In **${sheetName}**, the **average ${col}** is: **${avg}**`,
//         });
//       }
//     }

//     // ════════════════════════════════════════════════════════
//     // CORE: Condition-based row lookup
//     // "In Inv Gen, what is EP on 25.01.2026"
//     //   → find row where date = 25.01.2026
//     //   → return EP value from that row
//     // ════════════════════════════════════════════════════════
//     const targetColumn = findMatchingColumn(inputLower, sheetColumns);
//     const lookupValue  = extractLookupValue(userInput, sheetColumns, sheetRows);

//     if (lookupValue) {
//       const match = findRowByValue(lookupValue, sheetRows, sheetColumns);

//       if (match) {
//         if (targetColumn && targetColumn !== match.matchedCol) {
//           // Return specific column value for matched row
//           const result = match.row.data[targetColumn];
//           return res.json({
//             reply: `In **${sheetName}**, the **${targetColumn}** for **${match.matchedVal}** is: **${result ?? "N/A"}**`,
//           });
//         } else {
//           // Return full row
//           return res.json({
//             reply: `In **${sheetName}**, all details for **${match.matchedVal}**:\n\n${formatRow(match.row.data)}`,
//           });
//         }
//       }

//       return res.json({
//         reply: `I couldn't find **"${lookupValue}"** in the **${sheetName}** sheet.\n\nMake sure the value matches exactly as it appears in your Excel.`,
//       });
//     }

//     // ── Show full column if no specific row mentioned ────────
//     if (targetColumn) {
//       const results = sheetRows.map((row, i) => {
//         const id  = row.data[sheetColumns[0]] ?? `Row ${i + 1}`;
//         const val = row.data[targetColumn];
//         return `• **${id}**: ${val ?? "N/A"}`;
//       }).join("\n");
//       return res.json({
//         reply: `In **${sheetName}**, all **${targetColumn}** values:\n\n${results}`,
//       });
//     }

//     // ── Fallback ─────────────────────────────────────────────
//     return res.json({
//       reply: `I found sheet **${sheetName}** but couldn't understand what you need.\n\nAvailable columns:\n${sheetColumns.map((c) => `• ${c}`).join("\n")}\n\nTry:\n• *"In ${sheetName}, what is ${sheetColumns[0]} on [date]"*\n• *"In ${sheetName}, highest ${sheetColumns[0]}"*\n• *"In ${sheetName}, what columns are available?"*`,
//     });

//   } catch (error) {
//     console.error("Chat error:", error.message);
//     res.status(500).json({ error: "Something went wrong: " + error.message });
//   }
// };

// module.exports = { handleChat };



// new chat controller ---2

// const PlantData     = require("../models/PlantData");
// const UploadSession = require("../models/UploadSession");

// // ════════════════════════════════════════════════════════════════
// // HELPER: Find best matching column using scoring
// // ════════════════════════════════════════════════════════════════
// function findMatchingColumn(userInput, columns) {
//   const input = userInput.toLowerCase().trim();
//   let bestMatch = null, bestScore = 0;

//   for (const col of columns) {
//     const colLower = col.toLowerCase().trim();
//     let score = 0;
//     if (colLower === input) return col;
//     if (input.includes(colLower))  score = Math.max(score, 50 + colLower.length);
//     if (colLower.includes(input))  score = Math.max(score, 40 + input.length);
//     const cw = colLower.split(/[\s_()%/,.-]+/).filter((w) => w.length > 1);
//     const iw = input.split(/[\s_()%/,.-]+/).filter((w) => w.length > 1);
//     let matched = 0;
//     for (const w of cw) { if (iw.includes(w)) matched++; }
//     if (matched > 0) score = Math.max(score, (matched / cw.length) * 30 + matched * 5);
//     if (score > bestScore) { bestScore = score; bestMatch = col; }
//   }
//   return bestScore > 0 ? bestMatch : null;
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Normalize for comparison (strips separators)
// // "30.01.2026" → "30012026"
// // ════════════════════════════════════════════════════════════════
// function normalize(str) {
//   return String(str ?? "").trim().toLowerCase().replace(/[.\-\/\s:]/g, "");
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Find a row by matching a value across all columns
// // ════════════════════════════════════════════════════════════════
// function findRowByValue(searchValue, rows, columns) {
//   const searchNorm  = normalize(searchValue);
//   const searchLower = String(searchValue).toLowerCase().trim();

//   for (const row of rows) {
//     for (const col of columns) {
//       const cell = String(row.data[col] ?? "").trim();
//       if (!cell) continue;
//       if (normalize(cell) === searchNorm)            return { row, matchedCol: col, matchedVal: cell };
//       if (cell.toLowerCase() === searchLower)        return { row, matchedCol: col, matchedVal: cell };
//       if (searchLower.includes(cell.toLowerCase()) && cell.length > 3)
//         return { row, matchedCol: col, matchedVal: cell };
//     }
//   }
//   return null;
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Extract date / time / number / name from question
// // ════════════════════════════════════════════════════════════════
// function extractLookupValue(userInput, columns, rows) {
//   // 1. Date pattern
//   const dateMatch = userInput.match(/\d{1,2}[./\-]\d{1,2}[./\-]\d{2,4}|\d{4}[./\-]\d{1,2}[./\-]\d{1,2}/);
//   if (dateMatch) return dateMatch[0];

//   // 2. Time pattern
//   const timeMatch = userInput.match(/\b\d{1,2}:\d{2}(:\d{2})?\b/);
//   if (timeMatch) return timeMatch[0];

//   // 3. Number that actually exists in data
//   const numMatch = userInput.match(/\b\d+(\.\d+)?\b/);
//   if (numMatch) {
//     const num = numMatch[0];
//     for (const row of rows) {
//       for (const col of columns) {
//         if (normalize(String(row.data[col] ?? "")) === normalize(num)) return num;
//       }
//     }
//   }

//   // 4. Any cell value mentioned verbatim (longest first = most specific)
//   const allVals = [];
//   for (const row of rows) {
//     for (const col of columns) {
//       const v = String(row.data[col] ?? "").trim();
//       if (v && v.length > 1) allVals.push(v);
//     }
//   }
//   allVals.sort((a, b) => b.length - a.length);
//   for (const val of allVals) {
//     if (userInput.toLowerCase().includes(val.toLowerCase())) return val;
//   }

//   return null;
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Format full row as bullet list
// // ════════════════════════════════════════════════════════════════
// function formatRow(data) {
//   return Object.entries(data)
//     .filter(([, v]) => v !== null && v !== undefined && v !== "")
//     .map(([k, v]) => `• **${k}**: ${v}`)
//     .join("\n");
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Find highest or lowest value
// // ════════════════════════════════════════════════════════════════
// function findExtreme(rows, column, firstCol, type = "highest") {
//   let bestRow = null, bestVal = type === "highest" ? -Infinity : Infinity, bestId = null;
//   for (const row of rows) {
//     const val = parseFloat(row.data[column]);
//     if (isNaN(val)) continue;
//     const id = row.data[firstCol] ?? `Row ${row.rowIndex}`;
//     if (type === "highest" ? val > bestVal : val < bestVal) {
//       bestVal = val; bestRow = row; bestId = id;
//     }
//   }
//   return { row: bestRow, id: bestId, value: bestVal };
// }

// // ════════════════════════════════════════════════════════════════
// // HELPER: Calculate average
// // ════════════════════════════════════════════════════════════════
// function calcAverage(rows, column) {
//   const nums = rows.map((r) => parseFloat(r.data[column])).filter((v) => !isNaN(v));
//   if (!nums.length) return null;
//   return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2);
// }

// // ════════════════════════════════════════════════════════════════
// // MAIN HANDLER — POST /api/chat
// // ════════════════════════════════════════════════════════════════
// const handleChat = async (req, res) => {
//   try {
//     const { message } = req.body;
//     if (!message?.trim()) {
//       return res.status(400).json({ error: "Message cannot be empty" });
//     }

//     // ── Get active session ────────────────────────────────────
//     const session = await UploadSession.findOne({ isActive: true }).sort({ createdAt: -1 });
//     if (!session) {
//       return res.json({ reply: "No Excel data uploaded yet. Please upload the plant data Excel file first." });
//     }

//     const userInput  = message.trim();
//     const inputLower = userInput.toLowerCase();

//     // Use columns directly from session (single-sheet model)
//     const columns = session.columns ?? [];

//     // ── Load all rows ─────────────────────────────────────────
//     const allRows = await PlantData.find({ uploadId: session.uploadId }).lean();

//     if (!allRows.length) {
//       return res.json({ reply: "No data found. Please re-upload your Excel file." });
//     }

//     // ── INTENT: List columns ──────────────────────────────────
//     if (
//       inputLower.includes("column") || inputLower.includes("field") ||
//       inputLower.includes("what data") || inputLower.includes("available") ||
//       inputLower.includes("headers") || inputLower.includes("what can")
//     ) {
//       return res.json({
//         reply: `The sheet has **${columns.length}** columns:\n\n${columns.map((c, i) => `${i + 1}. ${c}`).join("\n")}`,
//       });
//     }

//     // ── INTENT: Summary ───────────────────────────────────────
//     if (inputLower.includes("summary") || inputLower.includes("overview")) {
//       return res.json({
//         reply: `**File:** ${session.fileName}\n**Total rows:** ${allRows.length}\n**Total columns:** ${columns.length}\n\n**Columns:**\n${columns.map((c) => `• ${c}`).join("\n")}`,
//       });
//     }

//     // ── INTENT: Highest ───────────────────────────────────────
//     if (
//       inputLower.includes("highest") || inputLower.includes("maximum") ||
//       inputLower.includes("max ") || inputLower.includes("most")
//     ) {
//       const col = findMatchingColumn(inputLower, columns);
//       if (col) {
//         const result = findExtreme(allRows, col, columns[0], "highest");
//         if (result.row) return res.json({
//           reply: `The **highest ${col}** is **${result.value}** — at **${result.id}**`,
//         });
//       }
//     }

//     // ── INTENT: Lowest ────────────────────────────────────────
//     if (
//       inputLower.includes("lowest") || inputLower.includes("minimum") ||
//       inputLower.includes("min ") || inputLower.includes("least")
//     ) {
//       const col = findMatchingColumn(inputLower, columns);
//       if (col) {
//         const result = findExtreme(allRows, col, columns[0], "lowest");
//         if (result.row) return res.json({
//           reply: `The **lowest ${col}** is **${result.value}** — at **${result.id}**`,
//         });
//       }
//     }

//     // ── INTENT: Average ───────────────────────────────────────
//     if (inputLower.includes("average") || inputLower.includes("avg") || inputLower.includes("mean")) {
//       const col = findMatchingColumn(inputLower, columns);
//       if (col) {
//         const avg = calcAverage(allRows, col);
//         if (avg !== null) return res.json({
//           reply: `The **average ${col}** is: **${avg}**`,
//         });
//       }
//     }

//     // ════════════════════════════════════════════════════════════
//     // CORE: Condition-based row lookup
//     //
//     // "What is PPA for Plant Punjab 1"
//     //   → targetColumn = "PPA"
//     //   → lookupValue  = "Plant Punjab 1"  (found as cell value)
//     //   → find row where any cell = "Plant Punjab 1"
//     //   → return PPA value from that row
//     //
//     // "What is EP on 25.01.2026"
//     //   → targetColumn = "EP"
//     //   → lookupValue  = "25.01.2026"
//     //   → find row where date cell = 25.01.2026
//     //   → return EP value
//     // ════════════════════════════════════════════════════════════
//     const targetColumn = findMatchingColumn(inputLower, columns);
//     const lookupValue  = extractLookupValue(userInput, columns, allRows);

//     if (lookupValue) {
//       const match = findRowByValue(lookupValue, allRows, columns);

//       if (match) {
//         if (targetColumn && targetColumn !== match.matchedCol) {
//           // ✅ Return specific column value for matched row
//           const result = match.row.data[targetColumn];
//           return res.json({
//             reply: `The **${targetColumn}** for **${match.matchedVal}** is: **${result ?? "N/A"}**`,
//           });
//         } else {
//           // No specific target — show full row
//           return res.json({
//             reply: `Here are all details for **${match.matchedVal}**:\n\n${formatRow(match.row.data)}`,
//           });
//         }
//       }

//       // Value not found
//       return res.json({
//         reply: `I couldn't find **"${lookupValue}"** in the data.\n\nMake sure the value matches exactly as it appears in your Excel sheet.`,
//       });
//     }

//     // ── Show full column if no specific row mentioned ─────────
//     if (targetColumn) {
//       const results = allRows.map((row, i) => {
//         const id  = row.data[columns[0]] ?? `Row ${i + 1}`;
//         const val = row.data[targetColumn];
//         return `• **${id}**: ${val ?? "N/A"}`;
//       }).join("\n");
//       return res.json({
//         reply: `**${targetColumn}** values for all rows:\n\n${results}`,
//       });
//     }

//     // ── List all rows ─────────────────────────────────────────
//     if (
//       inputLower.includes("list") || inputLower.includes("all rows") ||
//       inputLower.includes("how many") || inputLower.includes("show all")
//     ) {
//       const ids = allRows
//         .map((row, i) => `${i + 1}. ${row.data[columns[0]] ?? `Row ${i + 1}`}`)
//         .join("\n");
//       return res.json({
//         reply: `There are **${allRows.length}** rows:\n\n${ids}`,
//       });
//     }

//     // ── Fallback ──────────────────────────────────────────────
//     return res.json({
//       reply: `I couldn't understand that. Try:\n\n` +
//         `• *"What is [column] for [value]?"* — e.g. "What is PPA for Plant Punjab 1"\n` +
//         `• *"What is [column] on [date]?"* — e.g. "What is EP on 25.01.2026"\n` +
//         `• *"What is [column] at [time]?"* — e.g. "What is output at 15:00"\n` +
//         `• *"Highest [column]"* / *"Lowest [column]"*\n` +
//         `• *"Average [column]"*\n` +
//         `• *"What columns are available?"*\n\n` +
//         `Available columns: ${columns.slice(0, 5).join(", ")}${columns.length > 5 ? `... (${columns.length} total)` : ""}`,
//     });

//   } catch (error) {
//     console.error("Chat error:", error.message);
//     res.status(500).json({ error: "Something went wrong: " + error.message });
//   }
// };

// module.exports = { handleChat };





// new chat controller ----3 

const PlantData     = require("../models/PlantData");
const UploadSession = require("../models/UploadSession");

// ════════════════════════════════════════════════════════════════
// HELPER: Find best matching column using scoring
// ════════════════════════════════════════════════════════════════
function findMatchingColumn(userInput, columns) {
  const input = userInput.toLowerCase().trim();
  let bestMatch = null, bestScore = 0;

  for (const col of columns) {
    const colLower = col.toLowerCase().trim();
    let score = 0;
    if (colLower === input) return col;
    if (input.includes(colLower))  score = Math.max(score, 50 + colLower.length);
    if (colLower.includes(input))  score = Math.max(score, 40 + input.length);
    const cw = colLower.split(/[\s_()%/,.-]+/).filter((w) => w.length > 1);
    const iw = input.split(/[\s_()%/,.-]+/).filter((w) => w.length > 1);
    let matched = 0;
    for (const w of cw) { if (iw.includes(w)) matched++; }
    if (matched > 0) score = Math.max(score, (matched / cw.length) * 30 + matched * 5);
    if (score > bestScore) { bestScore = score; bestMatch = col; }
  }
  return bestScore > 0 ? bestMatch : null;
}

// ════════════════════════════════════════════════════════════════
// HELPER: Normalize for comparison (strips separators)
// "30.01.2026" → "30012026"
// ════════════════════════════════════════════════════════════════
function normalize(str) {
  return String(str ?? "").trim().toLowerCase().replace(/[.\-\/\s:]/g, "");
}

// ════════════════════════════════════════════════════════════════
// HELPER: Find a row by matching a value across all columns
// ════════════════════════════════════════════════════════════════
function findRowByValue(searchValue, rows, columns) {
  const searchNorm  = normalize(searchValue);
  const searchLower = String(searchValue).toLowerCase().trim();

  for (const row of rows) {
    for (const col of columns) {
      const cell = String(row.data[col] ?? "").trim();
      if (!cell) continue;
      // Exact normalized match (handles date separators)
      if (normalize(cell) === searchNorm) return { row, matchedCol: col, matchedVal: cell };
      // Exact case-insensitive match
      if (cell.toLowerCase() === searchLower) return { row, matchedCol: col, matchedVal: cell };
    }
  }
  return null;
}

// ════════════════════════════════════════════════════════════════
// HELPER: Extract date / time / number / name from question
// ════════════════════════════════════════════════════════════════
function extractLookupValue(userInput, columns, rows) {
  // 1. Date pattern
  const dateMatch = userInput.match(/\d{1,2}[./\-]\d{1,2}[./\-]\d{2,4}|\d{4}[./\-]\d{1,2}[./\-]\d{1,2}/);
  if (dateMatch) return dateMatch[0];

  // 2. Time pattern
  const timeMatch = userInput.match(/\b\d{1,2}:\d{2}(:\d{2})?\b/);
  if (timeMatch) return timeMatch[0];

  // 3. Number that actually exists in data
  const numMatch = userInput.match(/\b\d+(\.\d+)?\b/);
  if (numMatch) {
    const num = numMatch[0];
    for (const row of rows) {
      for (const col of columns) {
        if (normalize(String(row.data[col] ?? "")) === normalize(num)) return num;
      }
    }
  }

  // 4. Any cell value mentioned — EXACT match only (no substring)
  // Collect unique values, sort longest first (most specific wins)
  const allVals = new Set();
  for (const row of rows) {
    for (const col of columns) {
      const v = String(row.data[col] ?? "").trim();
      if (v && v.length > 1) allVals.add(v);
    }
  }

  const sortedVals = [...allVals].sort((a, b) => b.length - a.length);
  const inputLower = userInput.toLowerCase();

  for (const val of sortedVals) {
    const valLower = val.toLowerCase();
    // Must be an EXACT word-boundary match — not just a substring
    // e.g. "Punjab 1" should NOT match when user says "Punjab 2"
    // Build a regex that matches the value as a whole phrase
    const escaped = valLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex   = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i");
    if (regex.test(userInput)) return val;
  }

  return null;
}

// ════════════════════════════════════════════════════════════════
// HELPER: Format full row as bullet list
// ════════════════════════════════════════════════════════════════
function formatRow(data) {
  return Object.entries(data)
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([k, v]) => `• **${k}**: ${v}`)
    .join("\n");
}

// ════════════════════════════════════════════════════════════════
// HELPER: Find highest or lowest value
// ════════════════════════════════════════════════════════════════
function findExtreme(rows, column, firstCol, type = "highest") {
  let bestRow = null, bestVal = type === "highest" ? -Infinity : Infinity, bestId = null;
  for (const row of rows) {
    const val = parseFloat(row.data[column]);
    if (isNaN(val)) continue;
    const id = row.data[firstCol] ?? `Row ${row.rowIndex}`;
    if (type === "highest" ? val > bestVal : val < bestVal) {
      bestVal = val; bestRow = row; bestId = id;
    }
  }
  return { row: bestRow, id: bestId, value: bestVal };
}

// ════════════════════════════════════════════════════════════════
// HELPER: Calculate average
// ════════════════════════════════════════════════════════════════
function calcAverage(rows, column) {
  const nums = rows.map((r) => parseFloat(r.data[column])).filter((v) => !isNaN(v));
  if (!nums.length) return null;
  return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2);
}

// ════════════════════════════════════════════════════════════════
// MAIN HANDLER — POST /api/chat
// ════════════════════════════════════════════════════════════════
const handleChat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ error: "Message cannot be empty" });
    }

    // ── Get active session ────────────────────────────────────
    const session = await UploadSession.findOne({ isActive: true }).sort({ createdAt: -1 });
    if (!session) {
      return res.json({ reply: "No Excel data uploaded yet. Please upload the plant data Excel file first." });
    }

    const userInput  = message.trim();
    const inputLower = userInput.toLowerCase();

    // Use columns directly from session (single-sheet model)
    const columns = session.columns ?? [];

    // ── Load all rows ─────────────────────────────────────────
    const allRows = await PlantData.find({ uploadId: session.uploadId }).lean();

    if (!allRows.length) {
      return res.json({ reply: "No data found. Please re-upload your Excel file." });
    }

    // ── INTENT: List columns ──────────────────────────────────
    if (
      inputLower.includes("column") || inputLower.includes("field") ||
      inputLower.includes("what data") || inputLower.includes("available") ||
      inputLower.includes("headers") || inputLower.includes("what can")
    ) {
      return res.json({
        reply: `The sheet has **${columns.length}** columns:\n\n${columns.map((c, i) => `${i + 1}. ${c}`).join("\n")}`,
      });
    }

    // ── INTENT: Summary ───────────────────────────────────────
    if (inputLower.includes("summary") || inputLower.includes("overview")) {
      return res.json({
        reply: `**File:** ${session.fileName}\n**Total rows:** ${allRows.length}\n**Total columns:** ${columns.length}\n\n**Columns:**\n${columns.map((c) => `• ${c}`).join("\n")}`,
      });
    }

    // ── INTENT: Highest ───────────────────────────────────────
    if (
      inputLower.includes("highest") || inputLower.includes("maximum") ||
      inputLower.includes("max ") || inputLower.includes("most")
    ) {
      const col = findMatchingColumn(inputLower, columns);
      if (col) {
        const result = findExtreme(allRows, col, columns[0], "highest");
        if (result.row) return res.json({
          reply: `The **highest ${col}** is **${result.value}** — at **${result.id}**`,
        });
      }
    }

    // ── INTENT: Lowest ────────────────────────────────────────
    if (
      inputLower.includes("lowest") || inputLower.includes("minimum") ||
      inputLower.includes("min ") || inputLower.includes("least")
    ) {
      const col = findMatchingColumn(inputLower, columns);
      if (col) {
        const result = findExtreme(allRows, col, columns[0], "lowest");
        if (result.row) return res.json({
          reply: `The **lowest ${col}** is **${result.value}** — at **${result.id}**`,
        });
      }
    }

    // ── INTENT: Average ───────────────────────────────────────
    if (inputLower.includes("average") || inputLower.includes("avg") || inputLower.includes("mean")) {
      const col = findMatchingColumn(inputLower, columns);
      if (col) {
        const avg = calcAverage(allRows, col);
        if (avg !== null) return res.json({
          reply: `The **average ${col}** is: **${avg}**`,
        });
      }
    }

    // ════════════════════════════════════════════════════════════
    // CORE: Condition-based row lookup
    //
    // "What is PPA for Plant Punjab 1"
    //   → targetColumn = "PPA"
    //   → lookupValue  = "Plant Punjab 1"  (found as cell value)
    //   → find row where any cell = "Plant Punjab 1"
    //   → return PPA value from that row
    //
    // "What is EP on 25.01.2026"
    //   → targetColumn = "EP"
    //   → lookupValue  = "25.01.2026"
    //   → find row where date cell = 25.01.2026
    //   → return EP value
    // ════════════════════════════════════════════════════════════
    const targetColumn = findMatchingColumn(inputLower, columns);
    const lookupValue  = extractLookupValue(userInput, columns, allRows);

    if (lookupValue) {
      const match = findRowByValue(lookupValue, allRows, columns);

      if (match) {
        if (targetColumn && targetColumn !== match.matchedCol) {
          // ✅ Return specific column value for matched row
          const result = match.row.data[targetColumn];
          return res.json({
            reply: `The **${targetColumn}** for **${match.matchedVal}** is: **${result ?? "N/A"}**`,
          });
        } else {
          // No specific target — show full row
          return res.json({
            reply: `Here are all details for **${match.matchedVal}**:\n\n${formatRow(match.row.data)}`,
          });
        }
      }

      // Value not found
      return res.json({
        reply: `I couldn't find **"${lookupValue}"** in the data.\n\nMake sure the value matches exactly as it appears in your Excel sheet.`,
      });
    }

    // ── Show full column if no specific row mentioned ─────────
    if (targetColumn) {
      const results = allRows.map((row, i) => {
        const id  = row.data[columns[0]] ?? `Row ${i + 1}`;
        const val = row.data[targetColumn];
        return `• **${id}**: ${val ?? "N/A"}`;
      }).join("\n");
      return res.json({
        reply: `**${targetColumn}** values for all rows:\n\n${results}`,
      });
    }

    // ── List all rows ─────────────────────────────────────────
    if (
      inputLower.includes("list") || inputLower.includes("all rows") ||
      inputLower.includes("how many") || inputLower.includes("show all")
    ) {
      const ids = allRows
        .map((row, i) => `${i + 1}. ${row.data[columns[0]] ?? `Row ${i + 1}`}`)
        .join("\n");
      return res.json({
        reply: `There are **${allRows.length}** rows:\n\n${ids}`,
      });
    }

    // ── Fallback ──────────────────────────────────────────────
    return res.json({
      reply: `I couldn't understand that. Try:\n\n` +
        `• *"What is [column] for [value]?"* — e.g. "What is PPA for Plant Punjab 1"\n` +
        `• *"What is [column] on [date]?"* — e.g. "What is EP on 25.01.2026"\n` +
        `• *"What is [column] at [time]?"* — e.g. "What is output at 15:00"\n` +
        `• *"Highest [column]"* / *"Lowest [column]"*\n` +
        `• *"Average [column]"*\n` +
        `• *"What columns are available?"*\n\n` +
        `Available columns: ${columns.slice(0, 5).join(", ")}${columns.length > 5 ? `... (${columns.length} total)` : ""}`,
    });

  } catch (error) {
    console.error("Chat error:", error.message);
    res.status(500).json({ error: "Something went wrong: " + error.message });
  }
};

module.exports = { handleChat };

