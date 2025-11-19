"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseOCRText = exports.runOCR = void 0;
const tesseract_js_1 = require("tesseract.js");
/**
 * runOCR: runs tesseract OCR on local image path and returns raw text
 */
const runOCR = async (imagePath) => {
    // ✅ Correct async creation of worker
    const worker = await (0, tesseract_js_1.createWorker)("eng", 1, {
        logger: (m) => {
            // console.log("Tesseract progress:", m);
        },
    });
    try {
        // ✅ Directly recognize (no need for manual loadLanguage/initialize)
        const { data } = await worker.recognize(imagePath);
        const text = data.text || "";
        await worker.terminate();
        return text.trim();
    }
    catch (err) {
        try {
            await worker.terminate();
        }
        catch { }
        throw err;
    }
};
exports.runOCR = runOCR;
/**
 * parseOCRText: tries to extract structured rows from OCR text.
 * This is a heuristic parser — adjust per invoice format.
 */
const parseOCRText = (text) => {
    const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
    const items = [];
    // Detect header line (like "Item", "Qty", etc.)
    const headerIndex = lines.findIndex((l) => /item|description|qty|quantity|unit cost|unit|cost/i.test(l));
    const candidateLines = headerIndex >= 0 ? lines.slice(headerIndex + 1) : lines;
    let subTotal = 0;
    for (const line of candidateLines) {
        // 🧠 Skip lines like "Total", "Sub Total", etc.
        if (/sub\s*total|grand\s*total|total/i.test(line)) {
            const match = line.match(/(\d+(\.\d+)?)/);
            if (match)
                subTotal = parseFloat(match[1]);
            continue;
        }
        const cols = line.split(/\s{2,}|\t/).filter(Boolean);
        if (cols.length >= 3) {
            const last = cols[cols.length - 1].replace(/[^\d.-]/g, "");
            const secondLast = cols[cols.length - 2].replace(/[^\d.-]/g, "");
            const name = cols.slice(0, cols.length - 2).join(" ");
            const qty = parseFloat(secondLast) || 1;
            const cost = parseFloat(last) || 0;
            items.push({
                name: name || cols[0],
                qty,
                cost,
                unitCost: qty ? Math.round((cost / qty) * 100) / 100 : undefined,
            });
            continue;
        }
        // fallback (for irregular spacing)
        const tokens = line.split(/\s+/);
        const numbers = tokens.filter((t) => /[0-9]/.test(t));
        if (numbers.length >= 1) {
            const costToken = numbers[numbers.length - 1].replace(/[^\d.-]/g, "");
            const cost = parseFloat(costToken) || 0;
            let qty = 1;
            if (numbers.length >= 2) {
                const qtyToken = numbers[0].replace(/[^\d.-]/g, "");
                qty = parseFloat(qtyToken) || 1;
            }
            const firstNumIndex = tokens.findIndex((t) => /[0-9]/.test(t));
            const name = tokens.slice(0, firstNumIndex).join(" ") || tokens[0];
            items.push({
                name,
                qty,
                cost,
                unitCost: qty ? Math.round((cost / qty) * 100) / 100 : undefined,
            });
        }
    }
    // 🧾 If no subtotal found, calculate from items
    if (!subTotal) {
        subTotal = items.reduce((s, it) => s + (it.cost || 0), 0);
    }
    return { parsedItems: items, subTotal };
};
exports.parseOCRText = parseOCRText;
