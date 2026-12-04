"use client";
import { CodeViewer } from "./CodeViewer";

export function ResponsePanel({ response }) {
    return (
        <div className="flex h-full flex-col bg-[#1b1b1f]">
            <div className="flex h-[38px] shrink-0 items-center border-b border-[#2c2c32] bg-[#232327] px-[12px]">
                <span className="text-[11px] leading-[15px] font-semibold text-[#7e7e86] uppercase select-none">Ответ</span>
            </div>
            <div className="min-h-0 flex-1">
                <CodeViewer code={response} mode="response" />
            </div>
        </div>
    );
}
