import methodDocs from "./docs/methodDocs.json";
import typeDocs from "./docs/typeDocs.json";
import fieldDocs from "./docs/fieldDocs.json";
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
const METHOD_DOCS = methodDocs;
const TYPE_DOCS = typeDocs;
const FIELD_DOCS = fieldDocs;
const TOKEN_RE = /(\/\/.*$)|(`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][A-Za-z0-9_$]*\b)/gm;
/** true, если следующий не-пробельный символ после позиции end — открывающая скобка вызова. */
function isFollowedByCall(code, end) {
    let i = end;
    while (i < code.length && /\s/.test(code[i]))
        i++;
    return code[i] === "(";
}
/** true, если непосредственно перед позицией start стоит точка (значит, это доступ к полю/методу через объект). */
function isPrecededByDot(code, start) {
    let i = start - 1;
    while (i >= 0 && /\s/.test(code[i]))
        i--;
    return code[i] === ".";
}
export function highlightTs(code) {
    const tokens = [];
    let lastIndex = 0;
    let match;
    let previousWasNew = false;
    TOKEN_RE.lastIndex = 0;
    while ((match = TOKEN_RE.exec(code)) !== null) {
        if (match.index > lastIndex) {
            tokens.push({ text: code.slice(lastIndex, match.index), kind: "plain" });
        }
        const [full, comment, str, num, ident] = match;
        if (comment) {
            tokens.push({ text: comment, kind: "comment" });
            previousWasNew = false;
        }
        else if (str) {
            tokens.push({ text: str, kind: "string" });
            previousWasNew = false;
        }
        else if (num) {
            tokens.push({ text: num, kind: "number" });
            previousWasNew = false;
        }
        else if (ident) {
            const isType = TYPES.has(ident) || previousWasNew || /^[A-Z]/.test(ident);
            const kind = KEYWORDS.has(ident) ? "keyword" : isType ? "type" : "plain";
            const end = match.index + full.length;
            const isCall = isFollowedByCall(code, end);
            let doc;
            if (kind !== "keyword") {
                if (isCall) {
                    // Вызов метода: kkm.PrintCheck(), examples.checkSample01(...).
                    doc = METHOD_DOCS[ident];
                }
                if (!doc && isType) {
                    // Имя типа (DTO/enum/interface), в т.ч. как аннотация или "new X()".
                    doc = TYPE_DOCS[ident];
                }
                if (!doc && !isCall && isPrecededByDot(code, match.index)) {
                    // Доступ к полю через точку: kkm.DeviceName, line.Price — не вызов, не тип.
                    doc = FIELD_DOCS[ident];
                }
            }
            tokens.push({ text: ident, kind, ...(doc ? { doc } : {}) });
            previousWasNew = ident === "new";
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
