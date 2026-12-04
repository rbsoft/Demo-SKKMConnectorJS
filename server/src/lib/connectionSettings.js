import { KmConfirmationType, MarkingPlannedStatus, MeasureOfQuantity } from "RBSoftSkkm";
import { createSample } from "./sample.js";

function parseStrictPositiveInt(text) {
    const trimmed = String(text ?? "").trim();
    if (!/^\d+$/.test(trimmed)) {
        return null;
    }
    const num = Number.parseInt(trimmed, 10);
    return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function parseOptionalNonNegativeInt(text) {
    const trimmed = String(text ?? "").trim();
    if (trimmed.length === 0) {
        return 0;
    }
    if (!/^\d+$/.test(trimmed)) {
        return null;
    }
    const num = Number.parseInt(trimmed, 10);
    return Number.isSafeInteger(num) && num >= 0 ? num : null;
}

function parseDecimal(text) {
    const normalized = String(text ?? "").trim().replace(/\s+/g, "").replace(",", ".");
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) {
        return null;
    }
    const num = Number(normalized);
    return Number.isFinite(num) ? num : null;
}

function makeValidDate(year, month, day) {
    if (year < 1900 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) {
        return null;
    }
    const d = new Date(year, month - 1, day);
    if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
        return null;
    }
    return d;
}

/**
 * Разбирает необязательную дату в формате дд.мм.гггг, д.м.гггг или гггг-мм-дд.
 * Пустая строка — null (параметр не уходит в запрос).
 */
function tryParseOptionalDate(text, label) {
    const value = String(text ?? "").trim();
    if (value.length === 0) {
        return { ok: true, date: null, error: "" };
    }

    const ruMatch = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value);
    if (ruMatch) {
        const date = makeValidDate(
            Number.parseInt(ruMatch[3], 10),
            Number.parseInt(ruMatch[2], 10),
            Number.parseInt(ruMatch[1], 10)
        );
        if (date) {
            return { ok: true, date, error: "" };
        }
    }

    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (isoMatch) {
        const date = makeValidDate(
            Number.parseInt(isoMatch[1], 10),
            Number.parseInt(isoMatch[2], 10),
            Number.parseInt(isoMatch[3], 10)
        );
        if (date) {
            return { ok: true, date, error: "" };
        }
    }

    return {
        ok: false,
        date: null,
        error: `Укажите дату «${label}» в формате дд.мм.гггг (или оставьте пустым).`,
    };
}

function normalizeIsProcessed(value) {
    if (value === true || value === "true") {
        return true;
    }
    if (value === false || value === "false") {
        return false;
    }
    return null;
}

/**
 * Проверяет поля панели, которые нужны запросу example, и разбирает числа и даты.
 * Полный аналог ConnectionSettings.TryRead из C#-демо.
 */
export function validateAndParseConnection(raw = {}, example) {
    const uses = (field) => example.fields.includes(field);

    const address = String(raw.address ?? "").trim();
    if (address.length === 0) {
        return { error: "Укажите адрес сервера ККМ (хост:порт).", parsed: null };
    }

    const documentId = String(raw.documentId ?? "").trim();
    if (uses("documentId") && !example.documentIdOptional && documentId.length === 0) {
        return { error: "Укажите Id документа.", parsed: null };
    }

    const filePath = String(raw.filePath ?? "").trim();
    if (uses("filePath") && filePath.length === 0) {
        return { error: "Укажите путь к файлу картинки (BMP/PNG).", parsed: null };
    }

    const pool = String(raw.pool ?? "").trim();
    if (uses("pool") && pool.length === 0) {
        return { error: "Укажите имя пула.", parsed: null };
    }

    let checkNumber = 0;
    if (uses("checkNumber")) {
        const parsedCheck = parseStrictPositiveInt(raw.checkNumberText);
        if (parsedCheck === null) {
            return { error: "Укажите номер фискального документа — целое число больше 0.", parsed: null };
        }
        checkNumber = parsedCheck;
    }

    // Сумму не блокируем при пустом значении: пустая/нулевая уйдёт на Сервер ККМ, ошибку смотрим в ErrorCode.
    let cashAmount = 0;
    const cashAmountText = String(raw.cashAmountText ?? "").trim();
    if (uses("cashAmount") && cashAmountText.length > 0) {
        const parsedAmount = parseDecimal(cashAmountText);
        if (parsedAmount === null) {
            return { error: "Сумма должна быть числом, напр. 1000 или 150,50.", parsed: null };
        }
        cashAmount = parsedAmount;
    }

    // Guid обязателен только там, где его передают в запрос (ConfirmKM). После RequestKM поле заполняется само.
    const guid = String(raw.guid ?? "").trim();
    if (uses("guid") && !example.guidOptional && guid.length === 0) {
        return { error: "Укажите Guid из проверки кода маркировки (RequestKM).", parsed: null };
    }

    // shift необязателен для списков: пусто — не передаём.
    let shiftNumber = 0;
    const shiftNumberText = String(raw.shiftNumberText ?? "").trim();
    if (uses("shiftNumber") && shiftNumberText.length > 0) {
        const parsedShift = parseStrictPositiveInt(shiftNumberText);
        if (parsedShift === null) {
            return {
                error: "Номер смены — целое число больше 0 (или пусто, чтобы не фильтровать).",
                parsed: null,
            };
        }
        shiftNumber = parsedShift;
    }

    // Код маркировки и количество не блокируем: пустые значения проверит Сервер ККМ.
    let markingQuantity = 1;
    const markingQuantityText = String(raw.markingQuantityText ?? "").trim();
    if (uses("markingQuantity") && markingQuantityText.length > 0) {
        const parsedQty = parseDecimal(markingQuantityText);
        if (parsedQty === null) {
            return { error: "Количество должно быть числом, напр. 1 или 0,5.", parsed: null };
        }
        markingQuantity = parsedQty;
    }

    let fractionalQuantityNumerator = 0;
    let fractionalQuantityDenominator = 0;
    if (uses("fractionalQuantityNumerator") || uses("fractionalQuantityDenominator")) {
        const num = parseOptionalNonNegativeInt(raw.fractionalNumeratorText);
        const den = parseOptionalNonNegativeInt(raw.fractionalDenominatorText);
        if (num === null || den === null) {
            return {
                error: "Числитель и знаменатель дробного количества — целые числа от 0 (или пусто).",
                parsed: null,
            };
        }
        fractionalQuantityNumerator = num;
        fractionalQuantityDenominator = den;
    }

    let fromDate = null;
    let toDate = null;
    if (uses("fromDate") || uses("toDate")) {
        const fromRes = tryParseOptionalDate(raw.fromText, "с");
        if (!fromRes.ok) {
            return { error: fromRes.error, parsed: null };
        }
        const toRes = tryParseOptionalDate(raw.toText, "по");
        if (!toRes.ok) {
            return { error: toRes.error, parsed: null };
        }
        if (fromRes.date && toRes.date && fromRes.date.getTime() > toRes.date.getTime()) {
            return { error: "Дата «с» позже даты «по».", parsed: null };
        }
        fromDate = fromRes.date;
        toDate = toRes.date;
    }

    const confirmationType =
        Number(raw.confirmationType) === KmConfirmationType.NotIncluded
            ? KmConfirmationType.NotIncluded
            : KmConfirmationType.Included;

    const measureVal = Number(raw.measureOfQuantity);
    const measureOfQuantity = Number.isInteger(measureVal) ? measureVal : MeasureOfQuantity.Piece;

    const plannedVal = Number(raw.plannedStatus);
    const plannedStatus = Number.isInteger(plannedVal) ? plannedVal : MarkingPlannedStatus.Sold;

    return {
        error: null,
        parsed: {
            address,
            token: String(raw.token ?? "").trim(),
            deviceName: String(raw.device ?? "").trim(),
            cashierName: String(raw.cashier ?? "").trim(),
            cashierVatin: String(raw.cashierVatin ?? "").trim(),
            documentId,
            filePath,
            fileBase64: String(raw.fileBase64 ?? "").trim(),
            pool,
            checkNumber,
            cashAmount,
            guid,
            confirmationType,
            codes: String(raw.codes ?? "").trim(),
            shiftNumber,
            isProcessed: normalizeIsProcessed(raw.isProcessed),
            markingCode: String(raw.markingCode ?? "").trim(),
            markingQuantity,
            measureOfQuantity,
            fractionalQuantityNumerator,
            fractionalQuantityDenominator,
            plannedStatus,
            notSendToServer: Boolean(raw.notSendToServer),
            waitForResult: raw.waitForResult === undefined ? true : Boolean(raw.waitForResult),
            fromDate,
            toDate,
        },
    };
}

/**
 * Подставляет проверенные параметры панели в коннектор и возвращает Sample.
 * Полный аналог ConnectionSettings.ApplyTo из C#-демо.
 */
export function applyToConnector(parsed, connector) {
    connector.Clear();
    connector.Text = "";
    connector.Address = parsed.address;
    connector.Token = parsed.token;
    connector.FromDate = parsed.fromDate;
    connector.ToDate = parsed.toDate;
    connector.IsProcessed = parsed.isProcessed;

    const sample = createSample(connector);
    sample.deviceName = parsed.deviceName;
    sample.cashierName = parsed.cashierName;
    sample.cashierVatin = parsed.cashierVatin;
    sample.documentId = parsed.documentId;
    sample.filePath = parsed.fileBase64 || parsed.filePath;
    sample.pool = parsed.pool;
    sample.checkNumber = parsed.checkNumber;
    sample.cashAmount = parsed.cashAmount;
    sample.guid = parsed.guid;
    sample.confirmationType = parsed.confirmationType;
    sample.codes = parsed.codes;
    sample.shiftNumber = parsed.shiftNumber;
    sample.isProcessed = parsed.isProcessed;
    sample.markingCode = parsed.markingCode;
    sample.markingQuantity = parsed.markingQuantity;
    sample.measureOfQuantity = parsed.measureOfQuantity;
    sample.fractionalQuantityNumerator = parsed.fractionalQuantityNumerator;
    sample.fractionalQuantityDenominator = parsed.fractionalQuantityDenominator;
    sample.plannedStatus = parsed.plannedStatus;
    sample.notSendToServer = parsed.notSendToServer;
    sample.waitForResult = parsed.waitForResult;
    sample.fromDate = parsed.fromDate;
    sample.toDate = parsed.toDate;
    return sample;
}
