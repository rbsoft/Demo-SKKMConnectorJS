export default [
    {
        id: "GetQueueTask",
        group: "Работа с ККМ|Очередь",
        title: "Актуальный статус задачи",
        async run({ connector, documentId }) {
            // Идентификатор документа
            connector.DocId = documentId;

            if (await connector.GetQueueTask()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
                for (const report of connector.ReportValues) {
                    console.log(`${report.Key}: ${report.Value} — ${report.Description}`);
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
];
