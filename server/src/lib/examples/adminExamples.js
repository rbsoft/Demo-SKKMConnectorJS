export default [
    {
        id: "DeviceList",
        group: "Администрирование|ККТ",
        title: "Список ККМ",
        sortOrder: 0,
        async run({ connector }) {
            if (await connector.GetDeviceList()) {
                for (const kkt of connector.DeviceList) {
                    console.log(`Имя ККТ: ${kkt.DeviceName} Драйвер: ${kkt.Driver} Статус: ${kkt.DeviceStatusDescription}`);
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetDeviceListByPool",
        group: "Администрирование|ККТ",
        title: "Список ККТ по пулу",
        sortOrder: 1,
        async run({ connector, pool }) {
            // Имя пула ККТ на сервере СККМ:
            connector.Pool = pool;
            if (await connector.GetDeviceListByPool()) {
                for (const kkt of connector.DeviceList) {
                    console.log(`Имя ККТ: ${kkt.DeviceName} Драйвер: ${kkt.Driver} Статус: ${kkt.DeviceStatusDescription}`);
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetKktInfo",
        group: "Администрирование|ККТ",
        title: "Информация о ККТ",
        sortOrder: 2,
        async run({ connector, deviceName }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Получаем данные ККТ:
            if (await connector.GetKktInfo()) {
                console.log(`Версия ФФД: ${connector.DeviceFfdVersion}`);
                console.log(`Версия ФФД ФН: ${connector.DeviceFnFfdVersion}`);
                console.log(`Часовая зона: ${connector.DeviceTimeZone}`);
                console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
                console.log(`Ширина чековой ленты: ${connector.DeviceLineLength}`);
                console.log(`Ширина чековой ленты в пикселях: ${connector.DeviceLineLengthPixels}`);
                console.log(`Тип устройства: ${connector.DeviceClass}`);
                console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
                console.log(`Версия прошивки: ${connector.DeviceFirmwareVersion}`);
                console.log(`Версия конфигурации прошивки устройства: ${connector.DeviceConfigurationVersion}`);
                for (const license of connector.KktLicenses) {
                    console.log(`Лицензия: ${license.Name} №${license.Number} с ${license.ValidFrom} по ${license.ValidUntil} версия ${license.UnitVersion} ${license.Description} активна: ${license.IsActive}`);
                }
                console.log(`Тип драйвера: ${connector.DriverType}`);
                console.log(`Версия драйвера: ${connector.DriverVendor}`);
                console.log(`Данные поставщика: ${connector.DriverVersion}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "LineLength",
        group: "Администрирование|ККТ",
        title: "Ширина строки",
        sortOrder: 6,
        async run({ connector, deviceName }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            if (await connector.GetLineLength()) {
                console.log(`Ширина строки в символах: ${connector.DeviceLineLength}`);
                console.log(`Ширина строки в пикселях: ${connector.DeviceLineLengthPixels}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "Status",
        group: "Администрирование|ККТ",
        title: "Статус ККМ",
        sortOrder: 7,
        async run({ connector, deviceName }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            if (await connector.GetStatus()) {
                console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
                console.log(`Не доступна информационная система маркировки: ${connector.IsIsmDisconnected}`);
                console.log(`Не доступен оператор информационной системы маркировки, оператор фискальных данн: ${connector.IsOfdDisconnected}`);
                console.log(`Находится ли фискальный накопитель в состоянии ошибки: ${connector.IsFnError}`);
                console.log(`Номер чека: ${connector.CheckNumber}`);
                console.log(`Сумма выручки: ${connector.TotalSum}`);
                console.log(`Время открытия кассовой смены: ${connector.OpenShiftDate}`);
                console.log(`Смена открыта: ${connector.IsShiftOpened}`);
                console.log(`Смена истекла: ${connector.IsShiftExpired}`);
                console.log(`Код ошибки: ${connector.ErrorCode}`);
                console.log(`Описание ошибки устройства по данным драйвера: ${connector.ErrorCodeDescription}`);
                console.log(`Ширина чековой ленты в символах: ${connector.DeviceLineLength}`);
                console.log(`Статус лицензии Сервера ККМ: ${connector.LicenseStatus}`);
                console.log(`Состояние смены: ${connector.ShiftState}`);
                console.log(`Сумма наличных в денежном ящике: ${connector.CashBalance}`);
                console.log(`Номер смены: ${connector.ShiftNumber}`);
                console.log(`Присутствует ли фискальный накопитель: ${connector.IsFnPresent}`);
                console.log(`Открыт денежный ящик: ${connector.IsDrawerOpened}`);
                console.log(`Наличие чековой ленты: ${connector.IsCheckPaperPresent}`);
                console.log(`Наличие контрольной ленты: ${connector.IsControlPaperPresent}`);
                console.log(`Критическая ошибка ФН: ${connector.FnWarningsIsCriticalError}`);
                console.log(`Память ФН переполнена: ${connector.FnWarningsIsMemoryOverflow}`);
                console.log(`Исчерпан ресурс ФН: ${connector.FnWarningsIsResourceExhausted}`);
                console.log(`Требуется срочная замена ФН: ${connector.FnWarningsIsNeedReplacement}`);
                console.log(`Превышено время ожидания ответа от ОФД: ${connector.FnWarningsIsOfdTimeout}`);
                console.log(`Время получения данных, время на Сервере ККМ: ${connector.ServerTime}`);
                console.log(`Время в часах устройства: ${connector.DeviceTime}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "ShiftStatus",
        group: "Администрирование|ККТ",
        title: "Статус смены",
        sortOrder: 8,
        async run({ connector, deviceName }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            if (await connector.GetShiftStatus()) {
                console.log(`Номер чека: ${connector.CheckNumber}`);
                console.log(`Номер смены: ${connector.ShiftNumber}`);
                console.log(`Состояние смены: ${connector.ShiftState}`);
                console.log(`Количество непереданных документов: ${connector.BacklogDocumentsCounter}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "Totals",
        group: "Администрирование|ККТ",
        title: "Итоги смены",
        sortOrder: 9,
        async run({ connector, deviceName }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            if (await connector.GetTotals()) {
                console.log(`Имя устройства: ${connector.ShiftNumber}`);
                console.log(`Сумма наличных в денежном ящике: ${connector.CashBalance}`);
                console.log(`Сумма внесений: ${connector.ShiftIncomeSum}`);
                console.log(`Кол-во внесений: ${connector.ShiftIncomeCount}`);
                console.log(`Сумма выемок: ${connector.ShiftOutcomeSum}`);
                console.log(`Кол-во выемок: ${connector.ShiftOutcomeCount}`);
                for (const counter of connector.Counter) {
                    console.log(`Операция: ${counter.Operation} кол-во: ${counter.Count} сумма: ${counter.Sum} корр. кол-во: ${counter.SalesCorrectionCount} корр. сумма: ${counter.SalesCorrectionSum} наличные: ${counter.Cash} безнал: ${counter.Electronically} аванс: ${counter.Prepaid} кредит: ${counter.Credit} бартер: ${counter.Barter} скидка сумма: ${counter.DiscountSum} скидка кол-во: ${counter.DiscountCount} надбавка сумма: ${counter.AddingSum} надбавка кол-во: ${counter.AddingCount}`);
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "OverAll",
        group: "Администрирование|ККТ",
        title: "Общие счётчики",
        sortOrder: 13,
        async run({ connector, deviceName }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            if (await connector.GetOverall()) {
                console.log(`Не обнуляемая сумма: ${connector.NonZeroSum}`);
                console.log(`Сумма наличных в денежном ящике: ${connector.CashAmount}`);
                for (const counter of connector.Counter) {
                    console.log(`Операция: ${counter.Operation} кол-во: ${counter.Count} сумма: ${counter.Sum} корр. кол-во: ${counter.SalesCorrectionCount} корр. сумма: ${counter.SalesCorrectionSum} наличные: ${counter.Cash} безнал: ${counter.Electronically} аванс: ${counter.Prepaid} кредит: ${counter.Credit} бартер: ${counter.Barter} скидка сумма: ${counter.DiscountSum} скидка кол-во: ${counter.DiscountCount} надбавка сумма: ${counter.AddingSum} надбавка кол-во: ${counter.AddingCount}`);
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
];
