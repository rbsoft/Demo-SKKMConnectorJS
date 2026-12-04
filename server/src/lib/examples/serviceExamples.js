export default [
    {
        id: "Ping",
        group: "Служебные",
        title: "Проверка доступности сервера",
        sortOrder: 0,
        async run({ connector }) {
            if (await connector.Ping()) {
                console.log(`Название продукта: ${connector.Product}`);
                console.log(`Версия Сервера ККМ: ${connector.ServerVersion}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetVersion",
        group: "Служебные",
        title: "Текущая версия сервера",
        sortOrder: 1,
        async run({ connector }) {
            if (await connector.GetVersion()) {
                console.log(`Версия Сервера ККМ: ${connector.ServerVersion}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetTaskStatus",
        group: "Служебные",
        title: "Статус задания",
        sortOrder: 2,
        async run({ connector, documentId }) {
            // DocId задания
            connector.DocId = documentId;

            if (await connector.GetTaskStatus()) {
                console.log(`Имя устройства: ${connector.DeviceName}`);
                console.log(`Идентификатор документа: ${connector.DocId}`);
                console.log(`Дата и время постановки задания в обработку: ${connector.DateTime}`);
                console.log(`Статус отправки: ${connector.SentToPrint}`);
                console.log(`Позиция задания в очереди на момент запроса: ${connector.NumberInQueue}`);
                console.log(`Размер очереди: ${connector.QueueSize}`);
                console.log(`Идентификатор пула: ${connector.PoolId}`);
                console.log(`Номер смены: ${connector.ShiftNumber}`);
                console.log(`Номер чека: ${connector.CheckNumber}`);
                console.log(`Тип чека: ${connector.TaskType}`);
                console.log(`Фискальный признак чека: ${connector.FiscalSign}`);
                console.log(`Название организации: ${connector.OrganizationInfo}`);
                console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
                console.log(`ИНН организации: ${connector.FnVatin}`);
                console.log(`ФИО кассира: ${connector.CashierName}`);
                console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
                console.log(`Фискальный накопитель: ${connector.FnSerialNumber}`);
                console.log(`Адрес сайта уполномоченного органа (ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
                console.log(`Наименование провайдера ОФД: ${connector.FnOfdName}`);
                console.log(`ИНН провайдера ОФД: ${connector.FnOfdVatin}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
];
