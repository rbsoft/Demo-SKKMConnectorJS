import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Поля панели подключения, использование которых определяется автоматически по коду примера (как в ExampleHost.cs). */
export const PANEL_FIELDS = [
    "cashierName",
    "cashierVatin",
    "documentId",
    "fromDate",
    "toDate",
    "filePath",
    "pool",
    "checkNumber",
    "cashAmount",
    "guid",
    "confirmationType",
    "codes",
    "shiftNumber",
    "isProcessed",
    "markingCode",
    "markingQuantity",
    "measureOfQuantity",
    "fractionalQuantityNumerator",
    "fractionalQuantityDenominator",
    "plannedStatus",
    "notSendToServer",
    "waitForResult",
];

const RBSOFT_EXPORTS = [
    "Position",
    "PositionTable",
    "CodeMarkInfo",
    "Counter",
    "DeviceListResponse",
    "KktLicense",
    "ReportValue",
    "AgentType",
    "BarcodeType",
    "CheckTimeZone",
    "CheckType",
    "CorrectionTypes",
    "DeviceClass",
    "DeviceType",
    "ElectronicPaymentMethod",
    "KmConfirmationType",
    "LicenseStatus",
    "LineStyle",
    "LocalModuleStatus",
    "MarkingPlannedStatus",
    "MeasureOfQuantity",
    "PictureAlignment",
    "PrintAlignment",
    "PrintFont",
    "QueueTaskStatus",
    "ShiftState",
    "SignCalculationObject",
    "SignMethodCalculation",
    "TaxRate",
    "TaxRateJsonConverter",
    "TaxSystem",
];

function skipQuoted(text, start) {
    const quote = text[start];
    let i = start + 1;
    while (i < text.length) {
        if (text[i] === "\\") {
            i += 2;
            continue;
        }
        if (quote === "`" && text[i] === "$" && text[i + 1] === "{") {
            i += 2;
            let depth = 1;
            while (i < text.length && depth > 0) {
                if (text[i] === "'" || text[i] === '"' || text[i] === "`") {
                    i = skipQuoted(text, i);
                    continue;
                }
                if (text[i] === "/" && text[i + 1] === "/") {
                    while (i < text.length && text[i] !== "\n") i++;
                    continue;
                }
                if (text[i] === "/" && text[i + 1] === "*") {
                    i += 2;
                    while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++;
                    i += 2;
                    continue;
                }
                if (text[i] === "{") depth++;
                else if (text[i] === "}") depth--;
                i++;
            }
            continue;
        }
        if (text[i] === quote) {
            return i + 1;
        }
        i++;
    }
    return i;
}

/**
 * Удаляет комментарии и строковые литералы (сохраняя выражения внутри `${...}`),
 * чтобы поиск полей и импортов не срабатывал на текст комментариев и строк.
 */
export function stripCommentsAndStrings(code) {
    let out = "";
    let i = 0;

    function scanRange(endOnClosingBrace) {
        let braceDepth = 1;
        while (i < code.length) {
            const c = code[i];
            if (c === "/" && code[i + 1] === "/") {
                out += " ";
                while (i < code.length && code[i] !== "\n") i++;
                continue;
            }
            if (c === "/" && code[i + 1] === "*") {
                out += " ";
                i += 2;
                while (i < code.length && !(code[i] === "*" && code[i + 1] === "/")) i++;
                i += 2;
                continue;
            }
            if (c === "'" || c === '"') {
                out += '""';
                i = skipQuoted(code, i);
                continue;
            }
            if (c === "`") {
                out += "`";
                i++;
                while (i < code.length && code[i] !== "`") {
                    if (code[i] === "\\") {
                        i += 2;
                        continue;
                    }
                    if (code[i] === "$" && code[i + 1] === "{") {
                        out += "${";
                        i += 2;
                        scanRange(true);
                        out += "}";
                        continue;
                    }
                    i++;
                }
                if (i < code.length) i++;
                out += "`";
                continue;
            }
            if (endOnClosingBrace) {
                if (c === "{") {
                    braceDepth++;
                } else if (c === "}") {
                    braceDepth--;
                    if (braceDepth === 0) {
                        i++;
                        return;
                    }
                }
            }
            out += c;
            i++;
        }
    }

    scanRange(false);
    return out;
}

function unindent(text) {
    const lines = text.replace(/\r\n/g, "\n").split("\n");
    const nonEmpty = lines.filter((l) => l.trim().length > 0);
    if (nonEmpty.length === 0) {
        return "";
    }
    const pad = Math.min(...nonEmpty.map((l) => l.length - l.trimStart().length));
    if (!Number.isFinite(pad) || pad <= 0) {
        return lines.join("\n");
    }
    return lines.map((l) => (l.length >= pad ? l.slice(pad) : l)).join("\n");
}

function extractFunctionBodyAfter(text, fnStart) {
    const parenStart = text.indexOf("(", fnStart);
    if (parenStart < 0) return null;

    let i = parenStart;
    let parenDepth = 0;
    let afterParams = -1;
    while (i < text.length) {
        const c = text[i];
        if (c === "'" || c === '"' || c === "`") {
            i = skipQuoted(text, i);
            continue;
        }
        if (c === "(") parenDepth++;
        else if (c === ")") {
            parenDepth--;
            if (parenDepth === 0) {
                afterParams = i + 1;
                break;
            }
        }
        i++;
    }
    if (afterParams < 0) return null;

    const bodyStart = text.indexOf("{", afterParams);
    if (bodyStart < 0) return null;

    i = bodyStart;
    let braceDepth = 0;
    let bodyEnd = -1;
    while (i < text.length) {
        const c = text[i];
        if (c === "/" && text[i + 1] === "/") {
            while (i < text.length && text[i] !== "\n") i++;
            continue;
        }
        if (c === "/" && text[i + 1] === "*") {
            i += 2;
            while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++;
            i += 2;
            continue;
        }
        if (c === "'" || c === '"' || c === "`") {
            i = skipQuoted(text, i);
            continue;
        }
        if (c === "{") braceDepth++;
        else if (c === "}") {
            braceDepth--;
            if (braceDepth === 0) {
                bodyEnd = i;
                break;
            }
        }
        i++;
    }
    if (bodyEnd < 0) return null;

    const rawBody = text.slice(bodyStart + 1, bodyEnd);
    return unindent(rawBody.replace(/^\s*\r?\n/, "").replace(/\s+$/, ""));
}

/**
 * Находит тело метода `run(...)` примера по его `id`.
 */
export function readRawExampleBody(id) {
    const dir = join(process.cwd(), "src", "lib", "examples");
    const files = readdirSync(dir).filter((f) => f.endsWith(".js"));
    const idRe = new RegExp(`\\bid:\\s*["']${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`);

    for (const file of files) {
        let text;
        try {
            text = readFileSync(join(dir, file), "utf-8");
        } catch {
            continue;
        }

        const idMatch = idRe.exec(text);
        if (!idMatch) continue;

        const tail = text.slice(idMatch.index);
        const delegateMatch = tail.match(/run:\s*\([^)]*\)\s*=>\s*examples\.(\w+)\s*\(/);
        if (delegateMatch) {
            const methodRe = new RegExp(`(?:async\\s+)?${delegateMatch[1]}\\s*\\(`);
            const m = methodRe.exec(text);
            if (m) {
                const body = extractFunctionBodyAfter(text, m.index);
                if (body !== null) return body;
            }
        }

        const inlineRunMatch = /(?:async\s+)?run\s*\(/.exec(tail);
        if (inlineRunMatch) {
            const body = extractFunctionBodyAfter(text, idMatch.index + inlineRunMatch.index);
            if (body !== null) return body;
        }
    }
    return "";
}

/**
 * Определяет имя вызываемого метода коннектора (последний `await connector.X(...)`) — аналог ExampleSource.ConnectorMethod.
 */
export function detectConnectorMethod(body, fallback) {
    const stripped = stripCommentsAndStrings(body);
    const matches = [...stripped.matchAll(/await\s+(?:connector|kkm)\.([A-Za-z0-9_]+)\s*\(/g)];
    return matches.length > 0 ? matches[matches.length - 1][1] : fallback;
}

/**
 * Определяет список полей панели, используемых в теле примера — аналог ExampleHost.From в C#-демо.
 */
export function detectPanelFields(body, needGuid = false) {
    const stripped = stripCommentsAndStrings(body);
    const used = new Set();
    for (const field of PANEL_FIELDS) {
        const re = new RegExp(`(?<![.\\w])${field}\\b`);
        if (re.test(stripped)) {
            used.add(field);
        }
    }
    if (needGuid) {
        used.add("guid");
    }
    return [...used];
}

/**
 * Форматирует тело примера как готовый к копированию код с import и созданием SkkmConnector —
 * полный аналог ExampleSource.FormatForDisplay в C#-демо.
 */
export function readExampleSource(id) {
    const body = readRawExampleBody(id);
    if (!body) {
        return "";
    }
    const cleanBody = body.replace(/\r?\n\s*return\s+(?:connector|kkm)\s*;?\s*$/, "").trimEnd();
    const stripped = stripCommentsAndStrings(cleanBody);
    const imports = ["SkkmConnector"];
    for (const sym of RBSOFT_EXPORTS) {
        if (new RegExp(`(?<![.\\w])${sym}\\b`).test(stripped)) {
            imports.push(sym);
        }
    }
    return `import { ${imports.join(", ")} } from "RBSoftSkkm";\n\nconst connector = new SkkmConnector();\n\n${cleanBody}\n`;
}
