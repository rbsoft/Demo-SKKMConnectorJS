export default [
    {
        id: "OpenShift",
        group: "Работа с ККМ|Кассовые смены",
        title: "Открыть смену",
        sortOrder: 0,
        async run({ connector, deviceName, cashierName, cashierVatin }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира:
            connector.CashierVatin = cashierVatin;
            if (await connector.OpenShift()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
                console.log(`Адрес сайта уполномоченного органа(ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
                console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
                console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
                console.log(`Номер смены: ${connector.ShiftNumber}`);
                console.log(`Время на сервере ККМ: ${connector.ServerTime}`);
                console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
                console.log(`Версия ФФД: ${connector.DeviceFfdVersion}`);
                console.log(`Версия ФФД ФН: ${connector.DeviceFnFfdVersion}`);
                console.log(`Часовая зона: ${connector.DeviceTimeZone}`);
                console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
                console.log(`Ширина чековой ленты: ${connector.DeviceLineLength}`);
                console.log(`Ширина чековой ленты в пикселях: ${connector.DeviceLineLengthPixels}`);
                console.log(`Тип устройства: ${connector.DeviceClass}`);
                console.log(`Название модели ККТ: ${connector.DeviceModel}`);
                console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
                console.log(`Версия прошивки: ${connector.DeviceFirmwareVersion}`);
                console.log(`Версия конфигурации прошивки устройства: ${connector.DeviceConfigurationVersion}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetOpenShiftResult",
        group: "Работа с ККМ|Кассовые смены",
        title: "Результат открытия смены",
        sortOrder: 1,
        async run({ connector, documentId }) {
            // Идентификатор документа открытия смены:
            connector.DocId = documentId;
            if (await connector.GetOpenShiftResult()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
                console.log(`Тип документа (чека): ${connector.TaskType}`);
                console.log(`Время на сервере ККМ: ${connector.ServerTime}`);
                console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
                console.log(`Номер смены: ${connector.ShiftNumber}`);
                console.log(`Номер чека: ${connector.CheckNumber}`);
                console.log(`Номер чека за смену: ${connector.CheckNumberInShift}`);
                console.log(`Фискальный признак чека: ${connector.FiscalSign}`);
                console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
                console.log(`Версия ФФД документа: ${connector.FnFFDVersion}`);
                console.log(`Адрес проведения расчётов: ${connector.FnSaleAddress}`);
                console.log(`Место проведения расчётов: ${connector.FnSaleLocation}`);
                console.log(`Организация: ${connector.OrganizationInfo}`);
                console.log(`ИНН организации: ${connector.FnVatin}`);
                console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
                console.log(`Адрес сайта уполномоченного органа (ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
                console.log(`Наименование провайдера ОФД: ${connector.FnOfdName}`);
                console.log(`ИНН провайдера ОФД: ${connector.FnOfdVatin}`);
                console.log(`ФИО кассира: ${connector.CashierName}`);
                console.log(`ИНН кассира: ${connector.CashierVatin}`);
                console.log(`Имя устройства: ${connector.DeviceName}`);
                console.log(`Идентификатор рабочего места (терминала): ${connector.TerminalId}`);
                console.log(`Идентификатор пула: ${connector.PoolId}`);
                console.log(`Код результата: ${connector.ResultCode}`);
                console.log(`Описание результата: ${connector.ResultDescription}`);
                console.log(`Признак успешного завершения операции: ${connector.IsProcessed}`);
                console.log(`Версия Сервера ККМ: ${connector.ServerVersion}`);
                console.log(`Название модели ККТ: ${connector.DeviceModel}`);
                console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
                console.log(`Версия прошивки: ${connector.DeviceFirmwareVersion}`);
                console.log(`Версия конфигурации прошивки устройства: ${connector.DeviceConfigurationVersion}`);
                console.log(`Версия ФФД ККТ: ${connector.DeviceFfdVersion}`);
                console.log(`Версия ФФД ФН: ${connector.DeviceFnFfdVersion}`);
                console.log(`Тип устройства: ${connector.DeviceClass}`);
                console.log(`Часовая зона ККТ: ${connector.DeviceTimeZone}`);
                console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
                console.log(`Ширина строки чека (в символах): ${connector.DeviceLineLength}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetOpenShiftList",
        group: "Работа с ККМ|Кассовые смены",
        title: "Список открытий смен",
        sortOrder: 2,
        async run({ connector, deviceName, fromDate, toDate, shiftNumber, isProcessed }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Период необязателен (пусто в панели — from/to не уходят):
            connector.FromDate = fromDate;
            connector.ToDate = toDate;
            // Смена и признак обработки необязательны:
            connector.ShiftNumber = shiftNumber;
            connector.IsProcessed = isProcessed;

            if (await connector.GetOpenShiftList()) {
                for (const report of connector.ReportValues) {
                    console.log(`${report.Key}: ${report.Value} — ${report.Description}`);
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "OpenShiftAsync",
        group: "Работа с ККМ|Кассовые смены",
        title: "Открыть смену (async)",
        sortOrder: 3,
        async run({ connector, deviceName, cashierName, cashierVatin }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира:
            connector.CashierVatin = cashierVatin;
            if (await connector.OpenShiftAsync()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "CloseShift",
        group: "Работа с ККМ|Кассовые смены",
        title: "Закрыть смену",
        sortOrder: 4,
        async run({ connector, deviceName, cashierName, cashierVatin }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира:
            connector.CashierVatin = cashierVatin;
            if (await connector.CloseShift()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
                console.log(`Адрес сайта уполномоченного органа(ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
                console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
                console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
                console.log(`Номер смены: ${connector.ShiftNumber}`);
                console.log(`Время на сервере ККМ: ${connector.ServerTime}`);
                console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
                console.log(`Сумма внесений: ${connector.ShiftIncomeSum}`);
                console.log(`Кол-во внесений: ${connector.ShiftIncomeCount}`);
                console.log(`Сумма выемок: ${connector.ShiftOutcomeSum}`);
                console.log(`Кол-во выемок: ${connector.ShiftOutcomeCount}`);
                for (const counter of connector.Counter) {
                    console.log(`Операция: ${counter.Operation} кол-во: ${counter.Count} сумма: ${counter.Sum} корр. кол-во: ${counter.SalesCorrectionCount} корр. сумма: ${counter.SalesCorrectionSum} наличные: ${counter.Cash} безнал: ${counter.Electronically} аванс: ${counter.Prepaid} кредит: ${counter.Credit} бартер: ${counter.Barter} скидка сумма: ${counter.DiscountSum} скидка кол-во: ${counter.DiscountCount} надбавка сумма: ${counter.AddingSum} надбавка кол-во: ${counter.AddingCount}`);
                }
                console.log(`Версия ФФД: ${connector.DeviceFfdVersion}`);
                console.log(`Версия ФФД ФН: ${connector.DeviceFnFfdVersion}`);
                console.log(`Часовая зона: ${connector.DeviceTimeZone}`);
                console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
                console.log(`Ширина чековой ленты: ${connector.DeviceLineLength}`);
                console.log(`Ширина чековой ленты в пикселях: ${connector.DeviceLineLengthPixels}`);
                console.log(`Тип устройства: ${connector.DeviceClass}`);
                console.log(`Название модели ККТ: ${connector.DeviceModel}`);
                console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
                console.log(`Версия прошивки: ${connector.DeviceFirmwareVersion}`);
                console.log(`Версия конфигурации прошивки устройства: ${connector.DeviceConfigurationVersion}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "CloseShiftAsync",
        group: "Работа с ККМ|Кассовые смены",
        title: "Асинхронное закрытие смены",
        sortOrder: 5,
        async run({ connector, deviceName, cashierName, cashierVatin }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира:
            connector.CashierVatin = cashierVatin;
            if (await connector.CloseShiftAsync()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetCloseShiftResult",
        group: "Работа с ККМ|Кассовые смены",
        title: "Результат закрытия смены",
        sortOrder: 6,
        async run({ connector, documentId }) {
            // Идентификатор документа закрытия смены:
            connector.DocId = documentId;
            if (await connector.GetCloseShiftResult()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
                console.log(`Тип документа (чека): ${connector.TaskType}`);
                console.log(`Время на сервере ККМ: ${connector.ServerTime}`);
                console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
                console.log(`Номер смены: ${connector.ShiftNumber}`);
                console.log(`Номер чека: ${connector.CheckNumber}`);
                console.log(`Номер чека за смену: ${connector.CheckNumberInShift}`);
                console.log(`Фискальный признак чека: ${connector.FiscalSign}`);
                console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
                console.log(`Версия ФФД документа: ${connector.FnFFDVersion}`);
                console.log(`Адрес проведения расчётов: ${connector.FnSaleAddress}`);
                console.log(`Место проведения расчётов: ${connector.FnSaleLocation}`);
                console.log(`Организация: ${connector.OrganizationInfo}`);
                console.log(`ИНН организации: ${connector.FnVatin}`);
                console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
                console.log(`Адрес сайта уполномоченного органа (ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
                console.log(`Наименование провайдера ОФД: ${connector.FnOfdName}`);
                console.log(`ИНН провайдера ОФД: ${connector.FnOfdVatin}`);
                console.log(`ФИО кассира: ${connector.CashierName}`);
                console.log(`ИНН кассира: ${connector.CashierVatin}`);
                console.log(`Имя устройства: ${connector.DeviceName}`);
                console.log(`Идентификатор рабочего места (терминала): ${connector.TerminalId}`);
                console.log(`Идентификатор пула: ${connector.PoolId}`);
                console.log(`Код результата: ${connector.ResultCode}`);
                console.log(`Описание результата: ${connector.ResultDescription}`);
                console.log(`Признак успешного завершения операции: ${connector.IsProcessed}`);
                console.log(`Версия Сервера ККМ: ${connector.ServerVersion}`);
                console.log(`Название модели ККТ: ${connector.DeviceModel}`);
                console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
                console.log(`Версия прошивки: ${connector.DeviceFirmwareVersion}`);
                console.log(`Версия конфигурации прошивки устройства: ${connector.DeviceConfigurationVersion}`);
                console.log(`Версия ФФД ККТ: ${connector.DeviceFfdVersion}`);
                console.log(`Версия ФФД ФН: ${connector.DeviceFnFfdVersion}`);
                console.log(`Тип устройства: ${connector.DeviceClass}`);
                console.log(`Часовая зона ККТ: ${connector.DeviceTimeZone}`);
                console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
                console.log(`Ширина строки чека (в символах): ${connector.DeviceLineLength}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetCloseShiftList",
        group: "Работа с ККМ|Кассовые смены",
        title: "Список закрытий смен",
        sortOrder: 7,
        async run({ connector, deviceName, fromDate, toDate, shiftNumber, isProcessed }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Период необязателен (пусто в панели — from/to не уходят):
            connector.FromDate = fromDate;
            connector.ToDate = toDate;
            // Смена и признак обработки необязательны:
            connector.ShiftNumber = shiftNumber;
            connector.IsProcessed = isProcessed;

            if (await connector.GetCloseShiftList()) {
                for (const report of connector.ReportValues) {
                    console.log(`${report.Key}: ${report.Value} — ${report.Description}`);
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "ReportX",
        group: "Работа с ККМ|Кассовые смены",
        title: "X-отчёт",
        sortOrder: 8,
        async run({ connector, deviceName, cashierName, cashierVatin }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира:
            connector.CashierVatin = cashierVatin;
            if (await connector.ReportX()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
                console.log(`Время на сервере ККМ: ${connector.ServerTime}`);
                console.log(`Адрес сайта уполномоченного органа(ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
                console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
                console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
                console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
                console.log(`Номер смены: ${connector.ShiftNumber}`);
                console.log(`Количество кассовых чеков за смену: ${connector.NumberOfChecks}`);
                console.log(`Количество общее ФД за смену: ${connector.NumberOfDocuments}`);
                console.log(`Срок действия ключей фискального признака в днях: ${connector.ResourcesFn}`);
                console.log(`Номер последнего фискального документа: ${connector.CheckNumber}`);
                console.log(`Номер последнего чека за смену: ${connector.ShiftClosingCheckNumber}`);
                console.log(`Дата и время формирования фискального документа: ${connector.DateTime}`);
                console.log(`Состояние смены: ${connector.ShiftState}`);
                console.log(`Остаток наличных денежных средств в денежном ящике: ${connector.CashBalance}`);
                console.log(`Срок действия ФН: ${connector.FnValidityDate}`);
                console.log(`Количество непереданных документов: ${connector.BacklogDocumentsCounter}`);
                console.log(`Номер первого непереданного документа: ${connector.BacklogDocumentFirstNumber}`);
                console.log(`Дата и время первого из непереданных документов: ${connector.BacklogDocumentFirstDateTime}`);
                console.log(`Критическая ошибка ФН: ${connector.FnWarningsIsCriticalError}`);
                console.log(`Память ФН переполнена: ${connector.FnWarningsIsMemoryOverflow}`);
                console.log(`Требуется срочная замена ФН: ${connector.FnWarningsIsNeedReplacement}`);
                console.log(`Превышено время ожидания ответа от ОФД: ${connector.FnWarningsIsOfdTimeout}`);
                console.log(`Исчерпан ресурс ФН: ${connector.FnWarningsIsResourceExhausted}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "ReportXAsync",
        group: "Работа с ККМ|Кассовые смены",
        title: "Асинхронное получение X-отчёта",
        sortOrder: 9,
        async run({ connector, deviceName, cashierName, cashierVatin }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира:
            connector.CashierVatin = cashierVatin;
            if (await connector.ReportXAsync()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetReportXResult",
        group: "Работа с ККМ|Кассовые смены",
        title: "Результат X-отчёта",
        sortOrder: 10,
        async run({ connector, documentId }) {
            // Идентификатор документа X-отчёта:
            connector.DocId = documentId;
            if (await connector.GetReportXResult()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
                console.log(`Тип документа (чека): ${connector.TaskType}`);
                console.log(`Время на сервере ККМ: ${connector.ServerTime}`);
                console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
                console.log(`Номер смены: ${connector.ShiftNumber}`);
                console.log(`Номер чека: ${connector.CheckNumber}`);
                console.log(`Номер чека за смену: ${connector.CheckNumberInShift}`);
                console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
                console.log(`Версия ФФД документа: ${connector.FnFFDVersion}`);
                console.log(`Адрес проведения расчётов: ${connector.FnSaleAddress}`);
                console.log(`Место проведения расчётов: ${connector.FnSaleLocation}`);
                console.log(`Организация: ${connector.OrganizationInfo}`);
                console.log(`ИНН организации: ${connector.FnVatin}`);
                console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
                console.log(`Адрес сайта уполномоченного органа (ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
                console.log(`Наименование провайдера ОФД: ${connector.FnOfdName}`);
                console.log(`ИНН провайдера ОФД: ${connector.FnOfdVatin}`);
                console.log(`ФИО кассира: ${connector.CashierName}`);
                console.log(`Имя устройства: ${connector.DeviceName}`);
                console.log(`Идентификатор рабочего места (терминала): ${connector.TerminalId}`);
                console.log(`Идентификатор пула: ${connector.PoolId}`);
                console.log(`Код результата: ${connector.ResultCode}`);
                console.log(`Описание результата: ${connector.ResultDescription}`);
                console.log(`Признак успешного завершения операции: ${connector.IsProcessed}`);
                console.log(`Версия Сервера ККМ: ${connector.ServerVersion}`);
                console.log(`Название модели ККТ: ${connector.DeviceModel}`);
                console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
                console.log(`Версия прошивки: ${connector.DeviceFirmwareVersion}`);
                console.log(`Версия конфигурации прошивки устройства: ${connector.DeviceConfigurationVersion}`);
                console.log(`Версия ФФД ККТ: ${connector.DeviceFfdVersion}`);
                console.log(`Версия ФФД ФН: ${connector.DeviceFnFfdVersion}`);
                console.log(`Тип устройства: ${connector.DeviceClass}`);
                console.log(`Часовая зона ККТ: ${connector.DeviceTimeZone}`);
                console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
                console.log(`Ширина строки чека (в символах): ${connector.DeviceLineLength}`);
                console.log(`Ширина строки чека (в пикселях): ${connector.DeviceLineLengthPixels}`);
                console.log(`Состояние смены: ${connector.ShiftState}`);
                console.log(`Количество кассовых чеков за смену: ${connector.NumberOfChecks}`);
                console.log(`Количество общее ФД за смену: ${connector.NumberOfDocuments}`);
                console.log(`Срок действия ключей фискального признака в днях: ${connector.ResourcesFn}`);
                console.log(`Номер последнего фискального документа: ${connector.LastCheckNumber}`);
                console.log(`Номер последнего чека за смену: ${connector.ShiftClosingCheckNumber}`);
                console.log(`Дата и время формирования фискального документа: ${connector.DateTime}`);
                console.log(`Остаток наличных денежных средств в денежном ящике: ${connector.CashBalance}`);
                console.log(`Срок действия ФН: ${connector.FnValidityDate}`);
                console.log(`Количество чеков и чеков коррекции со всеми признаками расчётов: ${connector.DocumentsCounter}`);
                console.log(`Количество непереданных документов: ${connector.BacklogDocumentsCounter}`);
                console.log(`Номер первого непереданного документа: ${connector.BacklogDocumentFirstNumber}`);
                console.log(`Дата и время первого из непереданных документов: ${connector.BacklogDocumentFirstDateTime}`);
                console.log(`Критическая ошибка ФН: ${connector.FnWarningsIsCriticalError}`);
                console.log(`Память ФН переполнена: ${connector.FnWarningsIsMemoryOverflow}`);
                console.log(`Требуется срочная замена ФН: ${connector.FnWarningsIsNeedReplacement}`);
                console.log(`Превышено время ожидания ответа от ОФД: ${connector.FnWarningsIsOfdTimeout}`);
                console.log(`Исчерпан ресурс ФН: ${connector.FnWarningsIsResourceExhausted}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetReportXList",
        group: "Работа с ККМ|Кассовые смены",
        title: "Список X-отчётов",
        sortOrder: 11,
        async run({ connector, deviceName, fromDate, toDate, shiftNumber, isProcessed }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Период необязателен (пусто в панели — from/to не уходят):
            connector.FromDate = fromDate;
            connector.ToDate = toDate;
            // Смена и признак обработки необязательны:
            connector.ShiftNumber = shiftNumber;
            connector.IsProcessed = isProcessed;

            if (await connector.GetReportXList()) {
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
