import { CheckType, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";

export default [
    {
        id: "PrintCheck",
        group: "Работа с ККМ|Печать чеков",
        title: "Печать чека (базовый)",
        sortOrder: 0,
        async run({ connector, deviceName, cashierName, cashierVatin }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира (необязательно):
            connector.CashierVatin = cashierVatin;
            // NewCheck — очищает предыдущий чек и задаёт тип операции, систему налогообложения
            // CheckType.Sale задаёт чеку тип операции «приход».
            // TaxSystem.Osn задаёт чеку систему налогообложения ОСН (общая).
            connector.NewCheck(CheckType.Sale, TaxSystem.Osn);

            // Добавляем позицию в чек: товар, полная оплата, 1 шт. × 150 ₽ = 150 ₽.
            connector.AddPosition(
                "Кофе американо",
                1,
                150,
                150,
                TaxRate.Vat20,
                SignCalculationObject.Goods, // предмет расчёта — товар
                SignMethodCalculation.FullPayment // способ расчёта — полный расчёт
            );
            connector.Cash = 150; // сумма наличными
            if (await connector.PrintCheck()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
                console.log(`Время операции: ${connector.ServerTime}`);
                console.log(`Адрес сайта уполномоченного органа(ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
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
        id: "PrintCheckAsync",
        group: "Работа с ККМ|Печать чеков",
        title: "Асинхронная печать чека",
        sortOrder: 1,
        async run({ connector, deviceName, cashierName, cashierVatin }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира (необязательно):
            connector.CashierVatin = cashierVatin;
            // NewCheck — очищает предыдущий чек и задаёт тип операции, систему налогообложения
            // CheckType.Sale задаёт чеку тип операции «приход».
            // TaxSystem.Envd задаёт чеку систему налогообложения ЕНВД.
            connector.NewCheck(CheckType.Sale, TaxSystem.Envd);
            connector.IsElectronically = false;

            // Данные покупателя — для электронного чека и передачи в ОФД:
            connector.CustomerInfo = "ООО 'Рога и Копыта'";
            connector.CustomerVatin = "500100732259"; // ИНН покупателя
            connector.CustomerEmail = "kuznicov@mail.ru"; // e-mail для отправки чека

            // Первая позиция — услуга с НДС 0%:
            const line1 = connector.AddPosition(
                "Бутылка с водой 1л.",
                1,
                30,
                30,
                TaxRate.Vat0, // ставка НДС 0%
                SignCalculationObject.Service, // предмет расчёта — услуга
                SignMethodCalculation.FullPayment // способ расчёта — полный расчёт
            );
            line1.DiscountSum = 0; // скидка уменьшает сумму строки; 0 — без скидки
            line1.Department = 1; // отдел (секция) на ККТ
            line1.TaxSum = 0; // сумма НДС по строке
            // Вторая позиция — товар с НДС 20%, мера — штуки:
            const line2 = connector.AddPosition(
                "Бутылка с крышкой (пустая) 4л.",
                1,
                30,
                30,
                TaxRate.Vat20, // ставка НДС 20%
                SignCalculationObject.Goods, // предмет расчёта — товар
                SignMethodCalculation.FullPayment, // способ расчёта — полный расчёт
                MeasureOfQuantity.Piece // мера — штуки
            );
            line2.DiscountSum = 0; // скидка уменьшает сумму строки; 0 — без скидки
            line2.Department = 1; // отдел (секция) на ККТ
            line2.TaxSum = 5; // сумма НДС по строке
            connector.Cash = 30; // сумма наличными
            if (await connector.PrintCheckAsync()) {
                console.log(`Идентификатор документа: ${connector.DocId}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "PrintCheckCopy",
        group: "Работа с ККМ|Печать чеков",
        title: "Копия чека по id",
        sortOrder: 2,
        async run({ connector, deviceName, cashierName, cashierVatin, documentId }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // ФИО кассира:
            connector.CashierName = cashierName;
            // ИНН кассира (необязательно):
            connector.CashierVatin = cashierVatin;
            // DocId ранее пробитого чека (PrintCheck*, GetCheckList или панель) — по нему печатают копию на ленте:
            connector.DocId = documentId;
            if (await connector.PrintCheckCopy()) {
                console.log("Копия распечатана!");
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "PrintCheckCopyLast",
        group: "Работа с ККМ|Печать чеков",
        title: "Копия последнего чека",
        sortOrder: 3,
        async run({ connector, deviceName }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            if (await connector.PrintCheckCopyLast()) {
                console.log("Копия последнего чека распечатана!");
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "Check",
        group: "Работа с ККМ|Печать чеков",
        title: "Чек по id",
        sortOrder: 4,
        async run({ connector, documentId }) {
            // DocId чека на сервере (из PrintCheck/PrintCheckAsync или списка GetCheckList):
            connector.DocId = documentId;
            if (await connector.GetCheck()) {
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
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetCheckList",
        group: "Работа с ККМ|Печать чеков",
        title: "Список чеков",
        sortOrder: 5,
        async run({ connector, deviceName, fromDate, toDate, shiftNumber, isProcessed }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Период необязателен (пусто в панели — from/to не уходят):
            connector.FromDate = fromDate;
            connector.ToDate = toDate;
            // Смена и признак обработки необязательны:
            connector.ShiftNumber = shiftNumber;
            connector.IsProcessed = isProcessed;

            if (await connector.GetCheckList()) {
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
        id: "GetFiscalSign",
        group: "Работа с ККМ|Печать чеков",
        title: "Фискальный признак",
        sortOrder: 6,
        async run({ connector, deviceName, checkNumber }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // Номер фискального документа (ФД):
            connector.CheckNumber = checkNumber;
            if (await connector.GetFiscalSign()) {
                console.log(`Фискальный признак чека: ${connector.FiscalSign}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
];
