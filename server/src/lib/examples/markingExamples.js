export default [
    {
        id: "OpenSessionRegistrationKM",
        group: "Работа с ККМ|Работа с маркировкой",
        title: "Открыть сессию КМ",
        sortOrder: 1,
        async run({ connector, deviceName }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            if (await connector.OpenSessionRegistrationKM()) {
                console.log("Сессия регистрации КМ открыта");
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "CloseSessionRegistrationKM",
        group: "Работа с ККМ|Работа с маркировкой",
        title: "Закрыть сессию КМ",
        sortOrder: 2,
        async run({ connector, deviceName }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            if (await connector.CloseSessionRegistrationKM()) {
                console.log("Сессия регистрации КМ закрыта");
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "RequestKM",
        group: "Работа с ККМ|Работа с маркировкой",
        title: "Проверка КМ",
        needGuid: true,
        guidOptional: true,
        sortOrder: 3,
        async run({
            connector,
            deviceName,
            notSendToServer,
            waitForResult,
            markingCode,
            plannedStatus,
            markingQuantity,
            measureOfQuantity,
            fractionalQuantityNumerator,
            fractionalQuantityDenominator,
        }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Уникальный код запроса (Guid) коннектор генерирует сам —
            // он понадобится для ConfirmKM. Заданный в поле Guid не используется.
            connector.NotSendToServer = notSendToServer;
            // Ждать ответ ОИСМ в этом же вызове:
            connector.WaitForResult = waitForResult;
            // КМ в Base64 (как в DataMatrix) для RequestKM:
            connector.MarkingCode = markingCode;
            // Планируемый статус товара (таблица 105 ФФД) при продаже/возврате:
            connector.PlannedStatus = plannedStatus;
            // Количество маркированного товара:
            connector.Quantity = markingQuantity;
            // Единица измерения количества:
            connector.MeasureOfQuantity = measureOfQuantity;
            // Числитель дробного количества (весовой товар):
            connector.FractionalQuantityNumerator = fractionalQuantityNumerator;
            // Знаменатель дробного количества:
            connector.FractionalQuantityDenominator = fractionalQuantityDenominator;
            if (await connector.RequestKM()) {
                console.log(`Связь с ОИСМ: ${connector.IsmConnected}`);
                console.log(`Проверка формата кода: ${connector.FormatChecking}`);
                console.log(`Проверка кода маркировки: ${connector.Checking}`);
                console.log(`Результат проверки: ${connector.CheckingResult}`);
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "GetProcessingKMResult",
        group: "Работа с ККМ|Работа с маркировкой",
        title: "Результат ОИСМ",
        sortOrder: 4,
        async run({ connector, deviceName }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            if (await connector.GetProcessingKMResult()) {
                console.log(`Уникальный идентификатор запроса: ${connector.Guid}`);
                console.log(`Итог проверки кода маркировки в ОИСМ: ${connector.KmResult}`);
                console.log(`Код результата: ${connector.ResultCode}`);
                console.log(`Статус информации о коде маркировки (тег 2109): ${connector.StatusInfo}`);
                console.log(`Код обработки запроса (тег 2105): ${connector.HandleCode}`);
                console.log(`Статус получения результата от ОИСМ: ${connector.RequestStatus}`);
                if (connector.CodeMarkInfo !== null) {
                    console.log(`КИ/КиЗ: ${connector.CodeMarkInfo.Cis}`);
                    console.log(`Структура КИ/КиЗ валидна: ${connector.CodeMarkInfo.Valid}`);
                    console.log(`Криптопроверка пройдена: ${connector.CodeMarkInfo.Verified}`);
                    console.log(`КМ найден: ${connector.CodeMarkInfo.Found}`);
                    console.log(`GTIN: ${connector.CodeMarkInfo.Gtin}`);
                    console.log(`Товар продан: ${connector.CodeMarkInfo.Sold}`);
                    console.log(`КМ заблокирован: ${connector.CodeMarkInfo.IsBlocked}`);
                    console.log(`Текст ошибки: ${connector.CodeMarkInfo.Message}`);
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "ConfirmKM",
        group: "Работа с ККМ|Работа с маркировкой",
        title: "Подтвердить КМ",
        sortOrder: 5,
        async run({ connector, deviceName, guid, confirmationType }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;
            // Guid запроса
            connector.Guid = guid;
            // Тип подтверждения
            connector.ConfirmationType = confirmationType;
            if (await connector.ConfirmKM()) {
                console.log("КМ подтвержден");
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "VerifyMarking",
        group: "Работа с ККМ|Работа с маркировкой",
        title: "Проверка КМ",
        sortOrder: 6,
        async run({ connector, deviceName, codes }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Список КМ (Cis/DataMatrix), несколько КМ перечисляем через запятую:
            connector.Codes = codes;
            if (await connector.VerifyMarking()) {
                for (const report of connector.ReportValues) {
                    console.log(
                        !report.Description
                            ? `${report.Key}: ${report.Value}`
                            : `${report.Key}: ${report.Value} — ${report.Description}`
                    );
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "VerifyMarkingTsPiot",
        group: "Работа с ККМ|Работа с маркировкой",
        title: "Проверка КМ ТС ПИоТ",
        sortOrder: 7,
        async run({ connector, deviceName, codes }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Список КМ (Cis/DataMatrix), несколько КМ перечисляем через запятую:
            connector.Codes = codes;
            if (await connector.VerifyMarkingTsPiot()) {
                for (const report of connector.ReportValues) {
                    console.log(
                        !report.Description
                            ? `${report.Key}: ${report.Value}`
                            : `${report.Key}: ${report.Value} — ${report.Description}`
                    );
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
    {
        id: "VerifyMarkingLmcz",
        group: "Работа с ККМ|Работа с маркировкой",
        title: "Проверка КМ ЛМ ЧЗ",
        sortOrder: 8,
        async run({ connector, deviceName, codes }) {
            // Имя ККТ:
            connector.DeviceName = deviceName;

            // Список КМ (Cis/DataMatrix), несколько КМ перечисляем через запятую:
            connector.Codes = codes;
            if (await connector.VerifyMarkingLmcz()) {
                for (const report of connector.ReportValues) {
                    console.log(
                        !report.Description
                            ? `${report.Key}: ${report.Value}`
                            : `${report.Key}: ${report.Value} — ${report.Description}`
                    );
                }
            } else {
                console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
            }

            return connector;
        },
    },
];
