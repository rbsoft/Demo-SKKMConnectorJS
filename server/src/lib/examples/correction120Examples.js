import { CheckType, CorrectionTypes, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";

export default [
    {
        id: "PrintCheckCorrection120",
        group: "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.2",
        title: "Коррекция прихода 1.2",
        async run({ connector, deviceName, cashierName, cashierVatin }) {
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

            // Основание коррекции для ФФД 1.2 (позиции в чеке обязательны):
            connector.CorrectionDataType = CorrectionTypes.OnOwn; // самостоятельно (без предписания ФНС); AsPrescribed — по предписанию
            connector.CorrectionDataDate = new Date(2026, 9, 11); // дата корректируемого расчёта
            connector.CorrectionDataNumber = "0"; // номер предписания
            connector.CorrectionDataDescription = "Коррекция выручки"; // содержание основания (текст для ФН)

            // Позиция чека коррекции — передаётся в ОФД вместе с суммой оплаты:
            connector.AddPosition(
                "Коррекция",
                1,
                120,
                120,
                TaxRate.None, // без НДС
                SignCalculationObject.Goods, // предмет расчёта — товар
                SignMethodCalculation.FullPayment, // полный расчёт
                MeasureOfQuantity.Piece // штуки
            );

            connector.Cash = 120; // сумма наличными

            // Печатаем чек коррекции:
            if (await connector.PrintCheckCorrection120()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
                console.log(`Время операции: ${connector.ServerTime}`);
                console.log(`Адрес сайта уполномоченного органа (ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
                console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
                console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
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
        id: "PrintCheckCorrection120Async",
        group: "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.2",
        title: "Асинхронная печать коррекции 1.2",
        async run({ connector, deviceName, cashierName, cashierVatin }) {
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

            // Основание коррекции для ФФД 1.2:
            connector.CorrectionDataType = CorrectionTypes.OnOwn; // самостоятельно (без предписания ФНС); AsPrescribed — по предписанию
            connector.CorrectionDataDate = new Date(2026, 9, 11); // дата корректируемого расчёта
            connector.CorrectionDataNumber = "0"; // номер предписания; «0» — без предписания ФНС
            connector.CorrectionDataDescription = "Коррекция выручки"; // содержание основания

            connector.AddPosition(
                "Коррекция",
                1,
                120,
                120,
                TaxRate.None, // без НДС
                SignCalculationObject.Goods, // предмет расчёта — товар
                SignMethodCalculation.FullPayment, // полный расчёт
                MeasureOfQuantity.Piece // штуки
            );

            connector.Cash = 120; // сумма наличными
            if (await connector.PrintCheckCorrection120Async()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetCorrection120",
        group: "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.2",
        title: "Получение чека коррекции 1.2",
        async run({ connector, documentId }) {
            // DocId чека коррекции:
            connector.DocId = documentId;
            if (await connector.GetCorrection120()) {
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
        id: "GetCorrection120List",
        group: "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.2",
        title: "Список чеков коррекции 1.2",
        async run({ connector, deviceName, fromDate, toDate, shiftNumber, isProcessed }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Период необязателен (пусто в панели — from/to не уходят):
            connector.FromDate = fromDate;
            connector.ToDate = toDate;
            // Смена и признак обработки необязательны:
            connector.ShiftNumber = shiftNumber;
            connector.IsProcessed = isProcessed;

            if (await connector.GetCorrection120List()) {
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
