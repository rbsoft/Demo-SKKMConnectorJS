const KEYWORDS = new Set([
    "import", "export", "from", "const", "let", "var", "async", "await",
    "function", "return", "if", "else", "for", "of", "in", "while", "throw",
    "try", "catch", "finally", "true", "false", "null", "undefined", "this",
    "new", "typeof", "instanceof", "class", "interface", "type", "extends",
    "implements", "public", "private", "protected", "readonly", "static",
    "as", "void", "never", "unknown", "any",
]);

const TYPES = new Set([
    "SkkmConnector", "Promise", "Error",
    "FiscalLine", "TextLine", "BarcodeLine", "SeparatorLine", "PictureLine",
    "Payments", "Vendor", "Agent", "Marking", "Industry", "UserAttribute",
    "OperationalAttribute", "ElectronicPayment", "FractionalQuantity",
    "CorrectionData", "Correction105Taxes", "CorrectionTypes", "LineStyle",
    "CheckType", "TaxSystem", "Cashier", "Customer",
]);

import methodDocs from "../docs/methodDocs.json";
import typeDocs from "../docs/typeDocs.json";
import fieldDocs from "../docs/fieldDocs.json";

const TOKEN_RE = /(\/\/.*$)|(`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][A-Za-z0-9_$]*\b)/gm;
export function highlightTs(code) {
    const tokens = [];
    let lastIndex = 0;
    let match;
    let previousWasNew = false;
    let previousWasDot = false;
    TOKEN_RE.lastIndex = 0;
    while ((match = TOKEN_RE.exec(code)) !== null) {
        if (match.index > lastIndex) {
            const between = code.slice(lastIndex, match.index);
            tokens.push({ text: between, kind: "plain" });
            previousWasDot = /\.\s*$/.test(between) ? true : (between.trim() ? false : previousWasDot);
        }
        const [full, comment, str, num, ident] = match;
        if (comment) {
            tokens.push({ text: comment, kind: "comment" });
            previousWasNew = false;
            previousWasDot = false;
        }
        else if (str) {
            tokens.push({ text: str, kind: "string" });
            previousWasNew = false;
            previousWasDot = false;
        }
        else if (num) {
            tokens.push({ text: num, kind: "number" });
            previousWasNew = false;
            previousWasDot = false;
        }
        else if (ident) {
            const isCall = code[match.index + full.length] === "(";
            const isDotAccess = previousWasDot;

            if (KEYWORDS.has(ident)) {
                tokens.push({ text: ident, kind: "keyword" });
            }
            else if (isCall && methodDocs[ident]) {
                tokens.push({ text: ident, kind: "plain", doc: `${ident}()\n${methodDocs[ident]}` });
            }
            else if (isDotAccess && !isCall) {
                if (fieldDocs[ident]) {
                    tokens.push({ text: ident, kind: "type", doc: `${ident}\n${fieldDocs[ident]}` });
                } else {
                    tokens.push({ text: ident, kind: "type" });
                }
            }
            else if (TYPES.has(ident) || previousWasNew || /^[A-Z]/.test(ident)) {
                if (typeDocs[ident]) {
                    tokens.push({ text: ident, kind: "type", doc: `${ident}\n${typeDocs[ident]}` });
                } else {
                    tokens.push({ text: ident, kind: "type" });
                }
            }
            else {
                tokens.push({ text: ident, kind: "plain" });
            }
            previousWasNew = ident === "new";
            previousWasDot = false;
        }
        else {
            tokens.push({ text: full, kind: "plain" });
        }
        lastIndex = match.index + full.length;
    }
    if (lastIndex < code.length) {
        tokens.push({ text: code.slice(lastIndex), kind: "plain" });
    }
    return tokens;
}
