"use client";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { highlightJs, highlightResponse } from "../lib/highlighter.js";

const COLOR_BY_KIND = {
    keyword: "text-[#569CD6]",
    type: "text-[#4EC9B0]",
    string: "text-[#CE9178]",
    comment: "text-[#6A9955]",
    number: "text-[#B5CEA8]",
    key: "text-[#9CDCFE]",
    plain: "text-[#DCDCDC]",
};

const CODE_FONT = {
    fontFamily: '"Cascadia Code", Consolas, "Courier New", monospace',
};

/** Всплывающая подсказка DocTip — точный аналог PlaceDocTip и Border#DocTip в MainWindow.axaml. */
function DocTip({ tip }) {
    const ref = useRef(null);
    const [pos, setPos] = useState({ x: tip.x + 14, y: tip.y + 18 });

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const bw = window.innerWidth;
        const bh = window.innerHeight;
        let x = tip.x + 14;
        let y = tip.y + 18;
        if (bw > 0 && x + w > bw) {
            x = Math.max(0, bw - w - 4);
        }
        if (bh > 0 && y + h > bh) {
            y = Math.max(0, tip.y - h - 8);
        }
        setPos({ x, y });
    }, [tip.x, tip.y, tip.doc]);

    return (
        <div
            ref={ref}
            className="pointer-events-none fixed z-50 max-w-[440px] rounded-[4px] border border-[#454545] bg-[#252526] px-[8px] py-[6px] text-[12px] leading-[17px] whitespace-pre-wrap text-[#D4D4D4]"
            style={{ left: pos.x, top: pos.y }}
        >
            {tip.doc}
        </div>
    );
}

/** Подсвеченный текст с всплывающими подсказками. mode: "code" | "response". */
export function CodeViewer({ code, mode = "code" }) {
    const tokens = useMemo(() => (mode === "code" ? highlightJs(code) : highlightResponse(code)), [code, mode]);
    const [tip, setTip] = useState(null);
    const preRef = useRef(null);

    useLayoutEffect(() => {
        if (preRef.current) {
            preRef.current.scrollTop = 0;
            preRef.current.scrollLeft = 0;
        }
    }, [code]);

    function handleMove(e, doc) {
        setTip({ x: e.clientX, y: e.clientY, doc, forCode: code });
    }

    const activeTip = tip && tip.forCode === code ? tip : null;

    return (
        <div className="relative h-full" onMouseLeave={() => setTip(null)}>
            <pre
                ref={preRef}
                style={CODE_FONT}
                className="m-0 h-full overflow-x-auto overflow-y-scroll px-[16px] py-[12px] text-[13px] leading-[20px] whitespace-pre text-[#DCDCDC] select-text"
            >
                <code>
                    {tokens.map((t, i) =>
                        t.doc ? (
                            <span
                                key={i}
                                className={COLOR_BY_KIND[t.kind]}
                                onMouseEnter={(e) => handleMove(e, t.doc)}
                                onMouseMove={(e) => handleMove(e, t.doc)}
                                onMouseLeave={() => setTip(null)}
                            >
                                {t.text}
                            </span>
                        ) : (
                            <span key={i} className={COLOR_BY_KIND[t.kind]}>
                                {t.text}
                            </span>
                        )
                    )}
                </code>
            </pre>
            {activeTip && <DocTip tip={activeTip} />}
        </div>
    );
}
