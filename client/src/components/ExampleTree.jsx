"use client";
import { useRef, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

function Folder({ node, depth, selectedId, onSelect }) {
    const [open, setOpen] = useState(true);
    return (
        <div>
            <button
                type="button"
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setOpen((v) => !v)}
                className="flex min-h-[28px] w-full cursor-pointer items-center gap-[6px] py-[3px] pr-[8px] text-left text-[14px] leading-[20px] font-semibold text-[#f0f0f4] select-none hover:bg-[#25252b]"
                style={{ paddingLeft: `${8 + depth * 16}px` }}
            >
                <span className="flex w-[18px] shrink-0 items-center justify-center text-[#b4b4bc]">
                    {open ? <ChevronDown size={16} strokeWidth={1.75} /> : <ChevronRight size={16} strokeWidth={1.75} />}
                </span>
                <span className="truncate">{node.title}</span>
            </button>
            {open &&
                node.children.map((child, i) => (
                    <Node
                        key={child.id ?? `${child.title}-${i}`}
                        node={child}
                        depth={depth + 1}
                        selectedId={selectedId}
                        onSelect={onSelect}
                    />
                ))}
        </div>
    );
}

function Node({ node, depth, selectedId, onSelect }) {
    if (node.type === "folder") {
        return <Folder node={node} depth={depth} selectedId={selectedId} onSelect={onSelect} />;
    }
    const active = node.id === selectedId;
    return (
        <button
            type="button"
            data-leaf-id={node.id}
            onClick={() => onSelect(node.id)}
            className={`flex min-h-[44px] w-full cursor-pointer flex-col items-start justify-center py-[4px] pr-[8px] text-left select-none focus-visible:ring-1 focus-visible:ring-[#4cc2ff] focus-visible:outline-none focus-visible:ring-inset ${
                active ? "bg-[#155995] hover:bg-[#1964a6]" : "hover:bg-[#25252b]"
            }`}
            style={{ paddingLeft: `${8 + depth * 16 + 24}px` }}
        >
            <span className="max-w-full truncate text-[14px] leading-[19px] text-[#f0f0f4]">{node.methodName}()</span>
            <span className={`max-w-full truncate text-[14px] leading-[19px] ${active ? "text-[#9cb2c9]" : "text-[#7e7e86]"}`}>
                {node.title}
            </span>
        </button>
    );
}

export function ExampleTree({ groups, selectedId, onSelect }) {
    const listRef = useRef(null);

    function handleKeyDown(e) {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        const container = listRef.current;
        if (!container) return;
        const leaves = [...container.querySelectorAll("button[data-leaf-id]")];
        if (leaves.length === 0) return;
        e.preventDefault();
        const currentIdx = leaves.findIndex((el) => el.getAttribute("data-leaf-id") === selectedId);
        const nextIdx =
            e.key === "ArrowDown"
                ? currentIdx < leaves.length - 1
                    ? currentIdx + 1
                    : 0
                : currentIdx > 0
                  ? currentIdx - 1
                  : leaves.length - 1;
        const next = leaves[nextIdx];
        if (next) {
            next.focus();
            onSelect(next.getAttribute("data-leaf-id"));
        }
    }

    return (
        <div className="flex min-h-[140px] flex-1 flex-col pt-[14px]">
            <p className="pb-[10px] text-[11px] leading-[15px] font-semibold text-[#7e7e86] uppercase select-none">Коллекция</p>
            <div
                ref={listRef}
                onKeyDown={handleKeyDown}
                className="min-h-0 flex-1 overflow-x-hidden overflow-y-scroll rounded-[4px] border border-[#2c2c32] bg-[#1b1b1f]"
            >
                {groups.map((node) => (
                    <Node key={node.title} node={node} depth={0} selectedId={selectedId} onSelect={onSelect} />
                ))}
            </div>
        </div>
    );
}
