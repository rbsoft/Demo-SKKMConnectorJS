"use client";
import { useEffect, useRef, useState } from "react";
import { Calendar, Check as CheckIcon, ChevronDown } from "lucide-react";
import { CONFIRMATION_TYPES, IS_PROCESSED_OPTIONS, MEASURES, PLANNED_STATUSES } from "../lib/enumChoices.js";

const INPUT =
    "min-h-[32px] w-full rounded-[4px] border border-[#2c2c32] bg-[#1b1b1f] px-[10px] py-[5px] text-[14px] leading-[20px] text-[#e6e6ea] placeholder:text-[#8a8a92] outline-none hover:border-[#45454d] focus:border-[#0078d4]";

function parseRuDate(text) {
    const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec((text ?? "").trim());
    if (!m) return null;
    const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    return d.getDate() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 ? d : null;
}

const pad = (n) => String(n).padStart(2, "0");
const toRu = (d) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function Field({ value, onChange, className = "", ...rest }) {
    return (
        <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`${INPUT} ${className}`}
            {...rest}
        />
    );
}

/** Выпадающий список в стиле Avalonia Fluent ComboBox (единый вид для списков и выбора ККТ). */
function ComboBox({ value, onChange, options, placeholder = "", title, onOpen, emptyText = "" }) {
    const [open, setOpen] = useState(false);
    const boxRef = useRef(null);

    const selectedOption = options.find((o) => String(o.value) === String(value));
    const displayLabel = selectedOption ? selectedOption.label : value ? String(value) : "";

    useEffect(() => {
        if (!open) return;
        const onDown = (e) => {
            if (boxRef.current && !boxRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const onKey = (e) => {
            if (e.key === "Escape") {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    function handleToggle() {
        if (open) {
            setOpen(false);
            return;
        }
        setOpen(true);
        onOpen?.();
    }

    function handleKeyDown(e) {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) {
                setOpen(true);
                onOpen?.();
                return;
            }
            if (options.length === 0) return;
            const idx = options.findIndex((o) => String(o.value) === String(value));
            const nextIdx =
                e.key === "ArrowDown"
                    ? idx < options.length - 1
                        ? idx + 1
                        : 0
                    : idx > 0
                      ? idx - 1
                      : options.length - 1;
            onChange(options[nextIdx].value);
        }
    }

    return (
        <div ref={boxRef} className="relative" title={title}>
            <button
                type="button"
                onClick={handleToggle}
                onKeyDown={handleKeyDown}
                aria-haspopup="listbox"
                aria-expanded={open}
                className="flex min-h-[32px] w-full cursor-pointer items-center justify-between rounded-[4px] border border-[#2c2c32] bg-[#1b1b1f] py-[5px] pr-[8px] pl-[10px] text-left text-[14px] leading-[20px] outline-none hover:border-[#45454d] focus-visible:border-[#0078d4]"
            >
                <span className={`min-w-0 truncate ${displayLabel ? "text-[#e6e6ea]" : "text-[#8a8a92]"}`}>
                    {displayLabel || placeholder}
                </span>
                <ChevronDown size={16} strokeWidth={1.75} className="ml-2 shrink-0 text-[#9e9ea6]" />
            </button>
            {open && (
                <div
                    role="listbox"
                    className="absolute right-0 left-0 z-50 mt-1 max-h-[320px] overflow-y-auto rounded-[6px] border border-[#3a3a42] bg-[#2b2b30] p-1 shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
                >
                    {options.length === 0 && emptyText && (
                        <div className="px-2.5 py-1.5 text-[13px] text-[#9e9ea6]">{emptyText}</div>
                    )}
                    {options.map((o) => {
                        const active = String(o.value) === String(value) && displayLabel !== "";
                        return (
                            <button
                                key={String(o.value)}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                    onChange(o.value);
                                    setOpen(false);
                                }}
                                className={`relative flex w-full cursor-pointer items-center rounded-[4px] px-3 py-1.5 text-left text-[14px] leading-[20px] text-[#f0f0f4] hover:bg-[#38383f] ${
                                    active
                                        ? "bg-[#35353c] before:absolute before:top-1.5 before:bottom-1.5 before:left-1 before:w-[3px] before:rounded-full before:bg-[#0078d4]"
                                        : ""
                                }`}
                            >
                                <span className="truncate">{o.label}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function Select({ value, onChange, options, title }) {
    return <ComboBox value={value} onChange={onChange} options={options} title={title} />;
}

function Check({ checked, onChange, label, title }) {
    return (
        <label title={title} className="flex min-h-[26px] cursor-pointer items-center gap-2 select-none text-[14px] leading-[20px] text-[#e6e6ea]">
            <span className="relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center">
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                    className="peer sr-only"
                />
                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[4px] border border-[#7e7e86] bg-[#1b1b1f] transition-colors peer-hover:border-[#a0a0a8] peer-checked:border-[#0078d4] peer-checked:bg-[#0078d4] peer-focus-visible:ring-2 peer-focus-visible:ring-[#0078d4]/60">
                    {checked && <CheckIcon size={13} strokeWidth={3} className="text-white" />}
                </span>
            </span>
            <span className="truncate">{label}</span>
        </label>
    );
}

function DateBox({ value, onChange, placeholder, title, min, max }) {
    const ref = useRef(null);
    const parsed = parseRuDate(value);
    const iso = parsed ? toIso(parsed) : "";
    return (
        <div className="relative" title={title}>
            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className={`${INPUT} pr-8`}
            />
            <button
                type="button"
                title={title || "Календарь"}
                onClick={() => ref.current?.showPicker?.()}
                className="absolute top-1/2 right-[4px] flex h-[24px] w-[28px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-[3px] text-[#7e7e86] hover:text-[#e6e6ea] focus-visible:outline-1 focus-visible:outline-[#0078d4]"
            >
                <Calendar size={16} strokeWidth={1.75} />
            </button>
            <input
                ref={ref}
                type="date"
                tabIndex={-1}
                value={iso}
                min={min}
                max={max}
                onChange={(e) => onChange(e.target.value ? toRu(new Date(`${e.target.value}T00:00:00`)) : "")}
                className="pointer-events-none absolute right-0 bottom-0 h-0 w-0 opacity-0"
            />
        </div>
    );
}

function DeviceBox({ value, onChange, address, token }) {
    const [devices, setDevices] = useState(() => (value ? [value] : []));
    const [emptyText, setEmptyText] = useState("");
    const [tip, setTip] = useState("Нажмите, чтобы получить список ККТ с сервера");
    const loadVersion = useRef(0);

    async function loadDevices() {
        const ver = ++loadVersion.current;
        setEmptyText("Загрузка…");
        try {
            const res = await fetch("/api/devices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ address, token }),
            });
            const data = await res.json();
            if (ver !== loadVersion.current) return;
            if (data.error) {
                setDevices(value ? [value] : []);
                setEmptyText(`Не удалось получить список ККТ: ${data.error}`);
                setTip(`Не удалось получить список ККТ: ${data.error}`);
            } else {
                const list = data.devices ?? [];
                setDevices(list);
                setEmptyText(list.length ? "" : "Список ККТ пуст");
                setTip("Нажмите, чтобы получить список ККТ с сервера");
                if (value && !list.includes(value)) {
                    onChange("");
                }
            }
        } catch (err) {
            if (ver !== loadVersion.current) return;
            const msg = err instanceof Error ? err.message : String(err);
            setDevices(value ? [value] : []);
            setEmptyText(`Не удалось получить список ККТ: ${msg}`);
            setTip(`Не удалось получить список ККТ: ${msg}`);
        }
    }

    const options = devices.map((d) => ({ value: d, label: d }));

    return (
        <ComboBox
            value={value}
            onChange={onChange}
            options={options}
            placeholder="Имя ККТ"
            title={tip}
            onOpen={loadDevices}
            emptyText={emptyText}
        />
    );
}

function FilePicker({ value, onPick }) {
    const ref = useRef(null);
    function onFile(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => onPick(file.name, String(reader.result).split(",")[1] ?? "");
        reader.readAsDataURL(file);
    }
    return (
        <div className="flex gap-[6px]">
            <input readOnly value={value} placeholder="Картинка (BMP/PNG)" className={INPUT} />
            <button
                type="button"
                onClick={() => ref.current?.click()}
                className="shrink-0 cursor-pointer rounded-[4px] border border-[#3e3e44] bg-[#323236] px-[10px] text-[14px] text-[#f0f0f4] hover:bg-[#3d3d42] active:bg-[#2b2b2f] focus-visible:outline-1 focus-visible:outline-[#0078d4]"
            >
                Обзор…
            </button>
            <input ref={ref} type="file" accept=".bmp,.png" onChange={onFile} className="hidden" />
        </div>
    );
}

export function ConnectionPanel({ value, onChange, item }) {
    const fields = new Set(item?.fields ?? []);
    const uses = (f) => fields.has(f);
    const set = (patch) => onChange({ ...value, ...patch });

    // LimitPeriod из MainWindow.axaml.cs: «с» <= min(сегодня, «по»); «по» >= «с», будущие даты разрешены.
    const today = new Date();
    const from = parseRuDate(value.fromText);
    const to = parseRuDate(value.toText);
    const fromMax = toIso(to && to < today ? to : today);
    const toMin = from ? toIso(from) : undefined;

    const docPlaceholder = item?.documentIdOptional
        ? "Id документа для повторной печати (необязательно)"
        : "Id документа (DocId / taskId)";
    const guidPlaceholder = item?.guidOptional
        ? "Guid (создаётся при RequestKM)"
        : "Guid из проверки КМ (RequestKM)";

    return (
        <div className="space-y-[6px]">
            <p className="text-[11px] leading-[15px] font-semibold text-[#7e7e86] uppercase select-none">Подключение</p>
            <Field value={value.address} onChange={(v) => set({ address: v })} placeholder="Адрес сервера, напр. localhost:4398" />
            <Field value={value.token} onChange={(v) => set({ token: v })} placeholder="Токен (api_key)" />
            <DeviceBox value={value.device} onChange={(v) => set({ device: v })} address={value.address} token={value.token} />

            {(uses("cashierName") || uses("cashierVatin")) && (
                <div className="grid grid-cols-[1fr_122px] gap-[6px]">
                    <Field value={value.cashier} onChange={(v) => set({ cashier: v })} placeholder="Кассир, напр. Иванов А.И." />
                    <Field value={value.cashierVatin} onChange={(v) => set({ cashierVatin: v })} placeholder="ИНН кассира" />
                </div>
            )}
            {uses("documentId") && <Field value={value.documentId} onChange={(v) => set({ documentId: v })} placeholder={docPlaceholder} />}
            {(uses("fromDate") || uses("toDate")) && (
                <div className="grid grid-cols-2 gap-[6px]">
                    <DateBox
                        value={value.fromText}
                        onChange={(v) => set({ fromText: v })}
                        placeholder="С (необяз.)"
                        title="from — пусто: параметр не отправляется"
                        max={fromMax}
                    />
                    <DateBox
                        value={value.toText}
                        onChange={(v) => set({ toText: v })}
                        placeholder="По (необяз.)"
                        title="to — пусто: параметр не отправляется"
                        min={toMin}
                    />
                </div>
            )}
            {uses("filePath") && <FilePicker value={value.filePath} onPick={(name, b64) => set({ filePath: name, fileBase64: b64 })} />}
            {uses("pool") && <Field value={value.pool} onChange={(v) => set({ pool: v })} placeholder="Имя пула (Pool)" />}
            {uses("checkNumber") && (
                <Field value={value.checkNumberText} onChange={(v) => set({ checkNumberText: v })} placeholder="Номер ФД (CheckNumber), напр. 1" />
            )}
            {uses("cashAmount") && (
                <Field value={value.cashAmountText} onChange={(v) => set({ cashAmountText: v })} placeholder="Сумма (CashAmount), напр. 1000" />
            )}
            {uses("guid") && <Field value={value.guid} onChange={(v) => set({ guid: v })} placeholder={guidPlaceholder} />}
            {uses("confirmationType") && (
                <Select
                    value={value.confirmationType}
                    onChange={(v) => set({ confirmationType: Number(v) })}
                    options={CONFIRMATION_TYPES}
                    title="Признак подтверждения кода маркировки (ConfirmationType)"
                />
            )}
            {uses("codes") && (
                <textarea
                    value={value.codes}
                    onChange={(e) => set({ codes: e.target.value })}
                    placeholder="Коды маркировки (Codes) — несколько через запятую"
                    rows={3}
                    className={`${INPUT} min-h-[64px] max-h-[120px] resize-none whitespace-pre-wrap`}
                />
            )}
            {uses("shiftNumber") && (
                <Field
                    value={value.shiftNumberText}
                    onChange={(v) => set({ shiftNumberText: v })}
                    placeholder="Смена (необяз.), напр. 1"
                    title="shift — пусто: параметр не отправляется"
                />
            )}
            {uses("isProcessed") && (
                <Select
                    value={value.isProcessed}
                    onChange={(v) => set({ isProcessed: v })}
                    options={IS_PROCESSED_OPTIONS}
                    title="isProcessed — «не задано»: параметр не отправляется"
                />
            )}
            {uses("markingCode") && (
                <Field value={value.markingCode} onChange={(v) => set({ markingCode: v })} placeholder="Код маркировки в Base64 (MarkingCode)" />
            )}
            {(uses("markingQuantity") || uses("measureOfQuantity")) && (
                <div className="grid grid-cols-2 gap-[6px]">
                    {uses("markingQuantity") && (
                        <Field value={value.markingQuantityText} onChange={(v) => set({ markingQuantityText: v })} placeholder="Количество (Quantity)" />
                    )}
                    {uses("measureOfQuantity") && (
                        <Select
                            value={value.measureOfQuantity}
                            onChange={(v) => set({ measureOfQuantity: Number(v) })}
                            options={MEASURES}
                            title="Мера количества (MeasureOfQuantity), таблица 114 ФФД"
                        />
                    )}
                </div>
            )}
            {(uses("fractionalQuantityNumerator") || uses("fractionalQuantityDenominator")) && (
                <div className="grid grid-cols-2 gap-[6px]">
                    <Field value={value.fractionalNumeratorText} onChange={(v) => set({ fractionalNumeratorText: v })} placeholder="Числитель дроби" />
                    <Field value={value.fractionalDenominatorText} onChange={(v) => set({ fractionalDenominatorText: v })} placeholder="Знаменатель дроби" />
                </div>
            )}
            {uses("plannedStatus") && (
                <Select
                    value={value.plannedStatus}
                    onChange={(v) => set({ plannedStatus: Number(v) })}
                    options={PLANNED_STATUSES}
                    title="Планируемый статус товара (PlannedStatus), таблица 105 ФФД"
                />
            )}
            {uses("notSendToServer") && (
                <Check
                    checked={value.notSendToServer}
                    onChange={(v) => set({ notSendToServer: v })}
                    label="Не отправлять в ОИСМ (NotSendToServer)"
                    title="Результат проверки не отправлять на сервер ОИСМ"
                />
            )}
            {uses("waitForResult") && (
                <Check
                    checked={value.waitForResult}
                    onChange={(v) => set({ waitForResult: v })}
                    label="Ждать ответа ОИСМ (WaitForResult)"
                    title="Признак ожидания ответа ОИСМ"
                />
            )}
        </div>
    );
}
