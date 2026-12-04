import methodDocs from "../docs/methodDocs.json";
import typeDocs from "../docs/typeDocs.json";
import fieldDocs from "../docs/fieldDocs.json";
import memberDocs from "../docs/memberDocs.json";

const KEYWORDS = new Set([
    "import", "export", "from", "const", "let", "var", "async", "await", "function", "return",
    "if", "else", "for", "of", "in", "while", "throw", "try", "catch", "finally",
    "true", "false", "null", "undefined", "this", "new", "typeof", "instanceof", "class",
]);

const PUBLIC_TYPE_DOCS = Object.fromEntries(
    Object.entries(typeDocs).filter(([name]) => /^[A-Z]/.test(name))
);

const isIdStart = (c) => /[A-Za-z_$]/.test(c);
const isIdPart = (c) => /[A-Za-z0-9_$]/.test(c);

/** Линейный разбор JS без регулярных выражений на всю строку — безопасен для строк в сотни КБ. */
export function highlightJs(code) {
    const tokens = [];
    const push = (text, kind, doc) => {
        const last = tokens[tokens.length - 1];
        if (!doc && last && !last.doc && last.kind === kind) {
            last.text += text;
        } else {
            tokens.push({ text, kind, doc });
        }
    };

    const n = code.length;
    let i = 0;
    let afterDot = false;
    let afterNew = false;
    let prevIdent = "";
    let dotOwner = "";

    function scanRange(stopAtBrace) {
        let braceDepth = 1;
        while (i < n) {
            const c = code[i];
            const start = i;

            if (c === "/" && code[i + 1] === "/") {
                while (i < n && code[i] !== "\n") i++;
                push(code.slice(start, i), "comment");
                afterDot = false;
                afterNew = false;
                prevIdent = "";
            } else if (c === "/" && code[i + 1] === "*") {
                i += 2;
                while (i < n && !(code[i] === "*" && code[i + 1] === "/")) i++;
                i = Math.min(n, i + 2);
                push(code.slice(start, i), "comment");
                afterDot = false;
                afterNew = false;
                prevIdent = "";
            } else if (c === '"' || c === "'") {
                i++;
                while (i < n && code[i] !== c) {
                    if (code[i] === "\\") i++;
                    i++;
                }
                i = Math.min(n, i + 1);
                push(code.slice(start, i), "string");
                afterDot = false;
                afterNew = false;
                prevIdent = "";
            } else if (c === "`") {
                let segStart = i;
                i++;
                while (i < n && code[i] !== "`") {
                    if (code[i] === "\\") {
                        i += 2;
                        continue;
                    }
                    if (code[i] === "$" && code[i + 1] === "{") {
                        push(code.slice(segStart, i), "string");
                        push("${", "plain");
                        i += 2;
                        afterDot = false;
                        afterNew = false;
                        prevIdent = "";
                        scanRange(true);
                        push("}", "plain");
                        segStart = i;
                        continue;
                    }
                    i++;
                }
                i = Math.min(n, i + 1);
                push(code.slice(segStart, i), "string");
                afterDot = false;
                afterNew = false;
                prevIdent = "";
            } else if (isIdStart(c)) {
                while (i < n && isIdPart(code[i])) i++;
                const word = code.slice(start, i);
                const isCall = code[i] === "(";
                if (KEYWORDS.has(word)) {
                    push(word, "keyword");
                    afterNew = word === "new";
                } else if (afterDot) {
                    const ownerKey = dotOwner ? `${dotOwner}.${word}` : "";
                    const inferredOwner =
                        dotOwner === "connector" || dotOwner === "kkm"
                            ? `SkkmConnector.${word}`
                            : /^(?:row|line\d*)$/.test(dotOwner)
                              ? `Position.${word}`
                              : dotOwner === "kkt"
                                ? `DeviceListResponse.${word}`
                                : dotOwner === "license"
                                  ? `KktLicense.${word}`
                                  : dotOwner === "counter"
                                    ? `Counter.${word}`
                                    : dotOwner === "report"
                                      ? `ReportValue.${word}`
                                      : dotOwner === "CodeMarkInfo"
                                        ? `CodeMarkInfo.${word}`
                                        : "";
                    const text =
                        memberDocs[ownerKey] ??
                        (inferredOwner ? memberDocs[inferredOwner] : undefined) ??
                        (isCall ? methodDocs[word] : fieldDocs[word] ?? memberDocs[`SkkmConnector.${word}`]);
                    push(word, "plain", text || undefined);
                    afterNew = false;
                } else if (afterNew || PUBLIC_TYPE_DOCS[word] || /^[A-Z]/.test(word)) {
                    push(word, "type", PUBLIC_TYPE_DOCS[word] || undefined);
                    afterNew = false;
                } else {
                    const text = isCall ? methodDocs[word] : fieldDocs[word];
                    push(word, "plain", text || undefined);
                    afterNew = false;
                }
                prevIdent = word;
                afterDot = false;
            } else if (c >= "0" && c <= "9") {
                while (i < n && /[0-9._]/.test(code[i])) i++;
                push(code.slice(start, i), "number");
                afterDot = false;
                afterNew = false;
                prevIdent = "";
            } else {
                if (stopAtBrace) {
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
                i++;
                push(c, "plain");
                if (!/\s/.test(c)) {
                    if (c === ".") {
                        afterDot = true;
                        dotOwner = prevIdent;
                    } else {
                        afterDot = false;
                        dotOwner = "";
                    }
                    afterNew = false;
                    prevIdent = "";
                }
            }
        }
    }

    scanRange(false);
    return tokens;
}

/** Вывод примера: строки «Ключ: значение» — как CSharpHighlighter.ApplyResponse. */
export function highlightResponse(text) {
    if (!text) return [];
    const tokens = [];
    const push = (t, kind, doc) => {
        const last = tokens[tokens.length - 1];
        if (!doc && last && !last.doc && last.kind === kind) last.text += t;
        else tokens.push({ text: t, kind, doc });
    };
    for (const line of text.split(/(?<=\n)/)) {
        const idx = line.indexOf(": ");
        const colon = idx >= 0 ? idx + 2 : 0;
        const keyPart = line.slice(0, colon);
        if (colon > 0) {
            const rawKey = line
                .slice(0, idx)
                .trim()
                .replace(/^\[\d+\]\s*/, "");
            const parts = rawKey.split(/[\s.]+/).filter(Boolean);
            const lastWord = (parts[parts.length - 1] ?? rawKey).replace(/\[\d+\]$/, "");
            const docText =
                fieldDocs[lastWord] ??
                memberDocs[`SkkmConnector.${lastWord}`] ??
                PUBLIC_TYPE_DOCS[lastWord];
            if (docText) {
                push(line.slice(0, idx), "key", docText);
                push(": ", "key");
            } else {
                push(keyPart, "key");
            }
        }
        const value = line.slice(colon).trimEnd();
        const kind =
            value === "True" || value === "False" || value === "true" || value === "false"
                ? "keyword"
                : /^[+-]?\d+(?:[.,]\d+)?$/.test(value)
                  ? "number"
                  : "string";
        push(line.slice(colon), kind);
    }
    return tokens;
}
