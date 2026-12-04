const MONTHS = {
    Jan: "01",
    Feb: "02",
    Mar: "03",
    Apr: "04",
    May: "05",
    Jun: "06",
    Jul: "07",
    Aug: "08",
    Sep: "09",
    Oct: "10",
    Nov: "11",
    Dec: "12",
};

const JS_DATE_STR_RE =
    /\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{2}) (\d{4}) (\d{2}:\d{2}:\d{2}) GMT[+-]\d{4}(?: \([^)]*\))?/g;

function formatArg(arg) {
    if (arg instanceof Date) {
        if (Number.isNaN(arg.getTime())) return "";
        const pad = (n, len = 2) => String(n).padStart(len, "0");
        return `${pad(arg.getDate())}.${pad(arg.getMonth() + 1)}.${pad(arg.getFullYear(), 4)} ${pad(arg.getHours())}:${pad(arg.getMinutes())}:${pad(arg.getSeconds())}`;
    }
    if (arg === null || arg === undefined) {
        return "";
    }
    if (typeof arg === "string") {
        return arg
            .replace(JS_DATE_STR_RE, (_m, mon, day, year, time) => `${day}.${MONTHS[mon]}.${year} ${time}`)
            .replace(/: (?:null|undefined)(?=\r?\n|$)/g, ": ")
            .replace(/ с null по null /g, " с  по  ");
    }
    return String(arg);
}

/**
 * Перехватывает вывод `console.log` во время выполнения примера (аналог перехвата Console.Out в MainWindow.axaml.cs).
 */
export async function runWithConsoleCapture(fn) {
    const lines = [];
    const originalLog = console.log;
    console.log = (...args) => {
        lines.push(args.map(formatArg).join(" "));
    };
    try {
        await fn();
    } finally {
        console.log = originalLog;
    }
    return lines.join("\n").trimEnd();
}
