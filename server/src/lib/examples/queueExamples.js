const GROUP = "Работа с ККМ|Очередь";
/** Группа "Очередь" */
class QueueExamples {
    async getQueue({ kkm }) {
        await kkm.GetQueue();
    }
    async getQueueTask({ kkm, documentId }) {
        kkm.QueueTaskId = documentId;
        await kkm.GetQueueTask();
    }
    async getQueueTaskHistory({ kkm, documentId }) {
        kkm.QueueTaskId = documentId;
        await kkm.GetQueueTaskHistory();
    }
    async cancelQueueTask({ kkm, documentId }) {
        kkm.QueueTaskId = documentId;
        await kkm.CancelQueueTask();
    }
}
const examples = new QueueExamples();
const definitions = [
    { id: "getQueue", group: GROUP, title: "Состояние очереди", method: "GET", needDevice: false, run: (s) => examples.getQueue(s) },
    { id: "getQueueTask", group: GROUP, title: "Актуальный статус задачи", method: "GET", needDevice: false, needDocumentId: true, run: (s) => examples.getQueueTask(s) },
    { id: "getQueueTaskHistory", group: GROUP, title: "История обработки задания", method: "GET", needDevice: false, needDocumentId: true, run: (s) => examples.getQueueTaskHistory(s) },
    { id: "cancelQueueTask", group: GROUP, title: "Удаление задания из очереди", method: "DELETE", needDevice: false, needDocumentId: true, run: (s) => examples.cancelQueueTask(s) },
];
export default definitions;
