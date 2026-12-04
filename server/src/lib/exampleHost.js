import { readdirSync } from "node:fs";
import { join } from "node:path";
import { SkkmConnector } from "RBSoftSkkm";
import { detectConnectorMethod, detectPanelFields, readRawExampleBody } from "./exampleSource.js";

const ROOT_ORDER = ["Авторизация", "Служебные", "Администрирование", "Работа с ККМ"];

const FOLDER_ORDER = {
    "ККТ": 0,
    "Служба": 1,
    "Кассовые смены": 0,
    "Отчеты": 1,
    "Печать чеков": 2,
    "Примеры чеков": 0,
    "Корректировочные чеки": 3,
    "Корректировки ФФД 1.0.5": 0,
    "Корректировки ФФД 1.2": 1,
    "Денежный ящик": 4,
    "Нефискальные чеки": 5,
    "Очередь": 6,
    "Работа с маркировкой": 7,
};

function isExampleDefinition(value) {
    return (
        typeof value === "object" &&
        value !== null &&
        typeof value.id === "string" &&
        typeof value.run === "function"
    );
}

function ordinalCompare(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
}

let cachedExamples = null;

export async function loadExamples() {
    if (cachedExamples) {
        return cachedExamples;
    }

    const dir = join(process.cwd(), "src", "lib", "examples");
    const files = readdirSync(dir).filter((f) => f.endsWith(".js"));
    const examples = [];

    for (const file of files) {
        const mod = await import(`./examples/${file}`);
        const exported = mod.default;
        const list = Array.isArray(exported) ? exported : isExampleDefinition(exported) ? [exported] : [];

        for (const raw of list) {
            if (!isExampleDefinition(raw)) continue;
            const body = readRawExampleBody(raw.id);
            const methodName = raw.methodName ?? detectConnectorMethod(body, raw.id);
            const fields = raw.fields ?? detectPanelFields(body, Boolean(raw.needGuid));
            const groupPath = String(raw.group ?? "Прочее")
                .split("|")
                .map((s) => s.trim())
                .filter((s) => s.length > 0);

            examples.push({
                id: raw.id,
                groupPath: groupPath.length > 0 ? groupPath : ["Прочее"],
                title: raw.title ?? raw.id,
                methodName,
                documentIdOptional: Boolean(raw.documentIdOptional),
                guidOptional: Boolean(raw.guidOptional),
                sortOrder: Number.isInteger(raw.sortOrder) ? raw.sortOrder : Number.MAX_SAFE_INTEGER,
                fields,
                run: raw.run,
            });
        }
    }

    cachedExamples = examples;
    return examples;
}

export async function findExample(id) {
    const examples = await loadExamples();
    return examples.find((e) => e.id === id) ?? null;
}

/**
 * Строит дерево примеров по тем же правилам сортировки, что и Examples.BuildTree / SortNode в C#-демо:
 * вложенные папки идут перед примерами и сортируются по FOLDER_ORDER, а примеры — по sortOrder и названию.
 */
export async function groupedExamples() {
    const examples = await loadExamples();
    const roots = new Map();

    function ensureFolder(parentChildren, title) {
        let folder = parentChildren.find((c) => c.type === "folder" && c.title === title);
        if (!folder) {
            folder = { type: "folder", title, children: [] };
            parentChildren.push(folder);
        }
        return folder;
    }

    for (const item of examples) {
        const [rootTitle, ...rest] = item.groupPath;
        let folder = roots.get(rootTitle);
        if (!folder) {
            folder = { type: "folder", title: rootTitle, children: [] };
            roots.set(rootTitle, folder);
        }
        for (const part of rest) {
            folder = ensureFolder(folder.children, part);
        }
        folder.children.push({
            type: "item",
            id: item.id,
            title: item.title,
            methodName: item.methodName,
            fields: item.fields,
            documentIdOptional: item.documentIdOptional,
            guidOptional: item.guidOptional,
            sortOrder: item.sortOrder,
        });
    }

    function sortFolder(node) {
        node.children.sort((a, b) => {
            if (a.type === "folder" && b.type === "folder") {
                const oa = FOLDER_ORDER[a.title] ?? Number.MAX_SAFE_INTEGER;
                const ob = FOLDER_ORDER[b.title] ?? Number.MAX_SAFE_INTEGER;
                return oa - ob || ordinalCompare(a.title, b.title);
            }
            if (a.type === "folder") return -1;
            if (b.type === "folder") return 1;
            const byOrder = a.sortOrder - b.sortOrder;
            return byOrder !== 0 ? byOrder : ordinalCompare(a.title, b.title);
        });

        for (const child of node.children) {
            if (child.type === "folder") {
                sortFolder(child);
            } else {
                delete child.sortOrder;
            }
        }
        return node;
    }

    return [...roots.values()]
        .sort((a, b) => {
            const ia = ROOT_ORDER.indexOf(a.title);
            const ib = ROOT_ORDER.indexOf(b.title);
            const oa = ia < 0 ? Number.MAX_SAFE_INTEGER : ia;
            const ob = ib < 0 ? Number.MAX_SAFE_INTEGER : ib;
            return oa - ob || ordinalCompare(a.title, b.title);
        })
        .map(sortFolder);
}

/** Единый экземпляр коннектора сессии демо-приложения (аналог Connector.Instance в C#-демо). */
export function getSession() {
    if (!globalThis.__skkmSession) {
        globalThis.__skkmSession = new SkkmConnector();
    }
    return globalThis.__skkmSession;
}
