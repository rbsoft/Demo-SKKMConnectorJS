"use client";
import { useEffect, useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { ConnectionPanel } from "./components/ConnectionPanel";
import { ExampleTree } from "./components/ExampleTree";
import { CodeViewer } from "./components/CodeViewer";
import { ResponsePanel } from "./components/ResponsePanel";

const STORAGE_KEY = "skkm-demo-connection-v2";

const DEFAULT_CONNECTION = {
    address: "localhost",
    token: "",
    device: "",
    cashier: "",
    cashierVatin: "",
    documentId: "",
    fromText: "",
    toText: "",
    filePath: "",
    fileBase64: "",
    pool: "",
    checkNumberText: "",
    cashAmountText: "",
    guid: "",
    confirmationType: 0,
    codes: "",
    shiftNumberText: "",
    isProcessed: "",
    markingCode: "",
    markingQuantityText: "1",
    measureOfQuantity: 0,
    fractionalNumeratorText: "",
    fractionalDenominatorText: "",
    plannedStatus: 1,
    notSendToServer: false,
    waitForResult: true,
};

const STATUS_COLOR = { OK: "#62C073", Error: "#E06C75" };
const MUTED = "#7E7E86";

function loadConnection() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
        return { ...DEFAULT_CONNECTION, ...saved };
    } catch {
        return DEFAULT_CONNECTION;
    }
}

/** Иконка MaterialDesign ContentCopy (16x16), как в MainWindow.axaml. */
function ContentCopyIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z" />
        </svg>
    );
}

function ResizeHandle() {
    return (
        <PanelResizeHandle className="group relative w-[6px] shrink-0 outline-none">
            <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-transparent group-hover:bg-[#3e3e46] group-data-[resize-handle-active]:bg-[#0078d4]" />
        </PanelResizeHandle>
    );
}

function flatten(nodes) {
    return nodes.flatMap((n) => (n.type === "folder" ? flatten(n.children) : [n]));
}

export function App() {
    const [connection, setConnection] = useState(loadConnection);
    const [groups, setGroups] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [source, setSource] = useState("");
    const [resultsById, setResultsById] = useState({});
    const [idleStatus, setIdleStatus] = useState("");
    const [runningId, setRunningId] = useState(null);
    const [copied, setCopied] = useState(false);

    const items = useMemo(() => flatten(groups), [groups]);
    const item = items.find((i) => i.id === selectedId) ?? null;
    const result = selectedId
        ? (resultsById[selectedId] ?? { output: "", status: "", statusText: "" })
        : (resultsById._error ?? { output: "", status: "", statusText: idleStatus });
    const running = runningId !== null;

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(connection));
    }, [connection]);

    useEffect(() => {
        fetch("/api/examples")
            .then((r) => r.json())
            .then((data) => {
                setGroups(data);
            })
            .catch((err) => setResultsById({ _error: { output: String(err), status: "Error", statusText: "Error" } }));
    }, []);

    useEffect(() => {
        if (!selectedId) return;
        let alive = true;
        fetch(`/api/source?id=${encodeURIComponent(selectedId)}`)
            .then((r) => r.json())
            .then((data) => alive && setSource(data.source ?? ""));
        return () => {
            alive = false;
        };
    }, [selectedId]);

    const displayedSource = selectedId ? source : "";

    function handleSelect(id) {
        setSelectedId(id);
        setIdleStatus("");
        setCopied(false);
    }

    function store(id, patch) {
        setResultsById((m) => ({ ...m, [id]: { ...(m[id] ?? {}), ...patch } }));
    }

    async function handleRun() {
        if (running) return;
        if (!item) {
            setIdleStatus("Выберите пример");
            return;
        }
        const id = item.id;
        setRunningId(id);
        store(id, { output: "", status: "running", statusText: "Выполняется…" });
        try {
            const res = await fetch("/api/run", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ exampleId: id, connection }),
            });
            const data = await res.json();
            if (data.invalid || res.status === 400 || res.status === 404) {
                store(id, { output: data.error ?? "Ошибка запроса", status: "invalid", statusText: "Проверьте подключение" });
                return;
            }
            if (data.cancelled) {
                store(id, { output: data.output ?? "", status: "cancelled", statusText: "Отменено" });
            } else {
                store(id, { output: data.output ?? "", status: data.ok ? "ok" : "error", statusText: data.ok ? "OK" : "Error" });
            }
            // Guid из RequestKM / GetProcessingKMResult подставляется автоматически (как в C#-демо; documentId не перезаписываем).
            if (data.ok && data.guid) {
                setConnection((c) => ({ ...c, guid: data.guid }));
            }
        } catch (err) {
            store(id, { output: String(err), status: "error", statusText: "Error" });
        } finally {
            setRunningId(null);
        }
    }

    // Отмена не обрывает fetch /api/run: сервер вызывает Cancel(), и /api/run возвращается с ErrorCode === -3 («Отменено»).
    function handleCancel() {
        fetch("/api/cancel", { method: "POST" }).catch(() => {});
    }

    function handleCopy() {
        if (!displayedSource) return;
        navigator.clipboard.writeText(displayedSource);
        setCopied(true);
    }

    const statusColor = STATUS_COLOR[result.statusText] ?? MUTED;

    return (
        <div className="h-screen bg-[#17171a] p-[10px] text-[#e6e6ea]">
            <PanelGroup direction="horizontal" autoSaveId="skkm-demo-layout-v3">
                <Panel defaultSize={25} minSize={19} maxSize={38}>
                    <div className="flex h-full flex-col gap-[6px]">
                        <div className="flex min-h-[38px] shrink-0 items-center justify-between rounded-[6px] border border-[#2c2c32] bg-[#1e1e22] px-[12px] py-[5px]">
                            <span className="text-[11px] leading-[15px] font-semibold text-[#7e7e86] uppercase select-none">О программе</span>
                            <button
                                type="button"
                                title="Открыть справку"
                                onClick={() => window.open("/api/help", "_blank")}
                                className="flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[4px] border border-[#3e3e44] bg-[#323236] text-[#f0f0f4] hover:bg-[#3d3d42] active:bg-[#2b2b2f] focus-visible:outline-1 focus-visible:outline-[#0078d4]"
                            >
                                <AlertCircle size={16} strokeWidth={1.85} />
                            </button>
                        </div>
                        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-[6px] border border-[#2c2c32] bg-[#1e1e22] p-[12px]">
                            <ConnectionPanel value={connection} onChange={setConnection} item={item} />
                            <ExampleTree groups={groups} selectedId={selectedId} onSelect={handleSelect} />
                        </div>
                    </div>
                </Panel>

                <ResizeHandle />

                <Panel minSize={42}>
                    <div className="flex h-full min-w-0 flex-col gap-[10px]">
                        <div className="flex shrink-0 items-center rounded-[6px] border border-[#2c2c32] bg-[#1e1e22] px-[12px] py-[8px]">
                            <span className="min-w-0 flex-1 truncate pr-3 text-[14px] leading-[20px] font-semibold text-[#e6e6ea]">
                                {item ? `${item.methodName}()` : "Выберите запрос"}
                            </span>
                            <span
                                className="mr-[14px] min-w-[48px] shrink-0 text-right text-[14px] leading-[20px] font-bold select-none"
                                style={{ color: statusColor }}
                            >
                                {result.statusText}
                            </span>
                            <button
                                type="button"
                                onClick={handleRun}
                                disabled={running}
                                className={`shrink-0 rounded-[4px] px-[18px] py-[7px] text-[14px] leading-[18px] select-none ${
                                    running
                                        ? "cursor-default bg-[#36363a] text-[#8a8a8e]"
                                        : "cursor-pointer bg-[#0078d4] text-white hover:bg-[#1984d8] active:bg-[#006cbe] focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-[#4cc2ff]"
                                }`}
                            >
                                Выполнить
                            </button>
                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={!running}
                                className={`ml-[8px] shrink-0 rounded-[4px] px-[18px] py-[7px] text-[14px] leading-[18px] select-none ${
                                    !running
                                        ? "cursor-default bg-[#36363a] text-[#8a8a8e]"
                                        : "cursor-pointer border border-[#3e3e44] bg-[#323236] text-[#f0f0f4] hover:bg-[#3d3d42] active:bg-[#2b2b2f] focus-visible:outline-1 focus-visible:outline-[#0078d4]"
                                }`}
                            >
                                Отменить
                            </button>
                        </div>

                        <PanelGroup direction="horizontal" autoSaveId="skkm-demo-request-response-v3" className="min-h-0 flex-1">
                            <Panel defaultSize={50} minSize={20}>
                                <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-[6px] border border-[#2c2c32] bg-[#1b1b1f]">
                                    <div className="flex h-[38px] shrink-0 items-center justify-between border-b border-[#2c2c32] bg-[#232327] px-[12px]">
                                        <span className="text-[11px] leading-[15px] font-semibold text-[#7e7e86] uppercase select-none">Запрос</span>
                                        <button
                                            type="button"
                                            onClick={handleCopy}
                                            title={copied ? "Скопировано" : "Копировать"}
                                            className="flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[4px] border border-[#3e3e44] bg-[#35353a] text-[#f0f0f4] hover:bg-[#404046] active:bg-[#2d2d32] focus-visible:outline-1 focus-visible:outline-[#0078d4]"
                                        >
                                            <ContentCopyIcon />
                                        </button>
                                    </div>
                                    <div className="min-h-0 flex-1">
                                        <CodeViewer code={displayedSource} />
                                    </div>
                                </div>
                            </Panel>
                            <ResizeHandle />
                            <Panel minSize={20}>
                                <div className="h-full overflow-hidden rounded-[6px] border border-[#2c2c32] bg-[#1b1b1f]">
                                    <ResponsePanel response={result.output} />
                                </div>
                            </Panel>
                        </PanelGroup>
                    </div>
                </Panel>
            </PanelGroup>
        </div>
    );
}
