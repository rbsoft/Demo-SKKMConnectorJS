import { CheckType, CorrectionTypes, TaxSystem } from "RBSoftSkkm";

export default [
    {
        id: "PrintCheckCorrection105",
        group: "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.0.5",
        title: "Печать чека коррекции 1.0.5",
        documentIdOptional: true,
        async run({ connector, deviceName, cashierName, cashierVatin, documentId }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира (необязательно):
            connector.CashierVatin = cashierVatin;
            // NewCheck — очищает предыдущий чек и задаёт тип операции, систему налогообложения
            // CheckType.CorrectionSale задаёт чеку тип операции «коррекция прихода».
            // TaxSystem.Osn задаёт чеку систему налогообложения ОСН (общая).
            connector.NewCheck(CheckType.CorrectionSale, TaxSystem.Osn);

            // Id документа для повторной печати (необязательно, задаётся после NewCheck): если чек
            // с таким DocId уже есть, сервер новый не создаст, а напечатает его повторно.
            if (documentId.length > 0) {
                // Идентификатор документа (DocId) — из прошлого вызова:
                connector.DocId = documentId;
            }

            // Основание коррекции (теги 1173–1177 ФФД 1.0.5):
            connector.CorrectionDataType = CorrectionTypes.OnOwn; // самостоятельно (без предписания ФНС); AsPrescribed — по предписанию
            connector.CorrectionDataDate = new Date(2026, 9, 11, 15, 30, 0); // дата совершения корректируемого расчёта
            connector.CorrectionDataNumber = "0"; // номер предписания налогового органа; «0» — без предписания
            connector.AdditionalAttribute = "2474536032";

            connector.Cash = 100; // сумма наличными (итог коррекции)

            // Сумма НДС по ставке 20%. Остальные ставки: SumTaxNone, SumTax0, SumTax5, SumTax105,
            // SumTax7, SumTax107, SumTax10, SumTax110, SumTax18, SumTax118, SumTax120, SumTax22, SumTax122.
            // Позиции в чек коррекции ФФД 1.0.5 не передаются.
            connector.SumTax20 = 16.67;

            // Печатаем чек коррекции:
            if (await connector.PrintCheckCorrection105()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
                console.log(`Время операции: ${connector.ServerTime}`);
                console.log(`Адрес сайта уполномоченного органа(ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
                console.log(`Номер смены: ${connector.ShiftNumber}`);
                console.log(`Номер чека: ${connector.CheckNumber}`);
                console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
                console.log(`ФП чека: ${connector.FiscalSign}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "PrintCheckCorrection105Async",
        group: "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.0.5",
        title: "Асинхронная печать коррекции 1.0.5",
        documentIdOptional: true,
        async run({ connector, deviceName, cashierName, cashierVatin, documentId }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира:
            connector.CashierVatin = cashierVatin;
            // NewCheck — очищает предыдущий чек и задаёт тип операции, систему налогообложения
            // CheckType.CorrectionSale задаёт чеку тип операции «коррекция прихода».
            // TaxSystem.Osn задаёт чеку систему налогообложения ОСН (общая).
            connector.NewCheck(CheckType.CorrectionSale, TaxSystem.Osn);

            // Id документа для повторной печати (необязательно, задаётся после NewCheck): если чек
            // с таким DocId уже есть, сервер новый не создаст, а напечатает его повторно.
            if (documentId.length > 0) {
                // Идентификатор документа (DocId) — из прошлого вызова:
                connector.DocId = documentId;
            }

            // Основание коррекции (теги 1173–1177 ФФД 1.0.5):
            connector.CorrectionDataType = CorrectionTypes.OnOwn; // самостоятельно (без предписания ФНС); AsPrescribed — по предписанию
            connector.CorrectionDataDate = new Date(2026, 9, 11, 15, 30, 0); // дата совершения корректируемого расчёта
            connector.CorrectionDataNumber = "0"; // номер предписания налогового органа; «0» — без предписания
            connector.AdditionalAttribute = "2474536032";

            connector.Cash = 100; // сумма наличными (итог коррекции)

            // Сумма НДС по ставке 20%. Остальные ставки: SumTaxNone, SumTax0, SumTax5, SumTax105,
            // SumTax7, SumTax107, SumTax10, SumTax110, SumTax18, SumTax118, SumTax120, SumTax22, SumTax122.
            // Позиции в чек коррекции ФФД 1.0.5 не передаются.
            connector.SumTax20 = 16.67;
            if (await connector.PrintCheckCorrection105Async()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetCorrection105",
        group: "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.0.5",
        title: "Получение чека коррекции 1.0.5",
        async run({ connector, documentId }) {
            // DocId чека коррекции:
            connector.DocId = documentId;
            if (await connector.GetCorrection105()) {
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
                console.log(`Признак электронного чека (без печати на бумаге): ${connector.IsElectronically}`);
                console.log(`Система налогообложения: ${connector.TaxVariant}`);
                console.log(`Сумма оплаты наличными: ${connector.Cash}`);
                console.log(`Сумма оплаты безналичными: ${connector.ElectronicPayment}`);
                console.log(`Сумма оплаты авансом: ${connector.AdvancePayment}`);
                console.log(`Сумма оплаты в кредит: ${connector.Credit}`);
                console.log(`Сумма оплаты встречным предоставлением: ${connector.CashProvision}`);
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
                console.log(`Тип корректировки: ${connector.CorrectionDataType}`);
                console.log(`Описание (основание) коррекции: ${connector.CorrectionDataDescription}`);
                console.log(`Дата совершения корректируемого расчёта: ${connector.CorrectionDataDate}`);
                console.log(`Номер предписания налогового органа: ${connector.CorrectionDataNumber}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetCorrection105List",
        group: "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.0.5",
        title: "Список чеков коррекции 1.0.5",
        async run({ connector, deviceName, fromDate, toDate, shiftNumber, isProcessed }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Период необязателен (пусто в панели — from/to не уходят):
            connector.FromDate = fromDate;
            connector.ToDate = toDate;
            // Смена и признак обработки необязательны:
            connector.ShiftNumber = shiftNumber;
            connector.IsProcessed = isProcessed;

            if (await connector.GetCorrection105List()) {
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
