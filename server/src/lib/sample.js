import { KmConfirmationType, MarkingPlannedStatus, MeasureOfQuantity } from "RBSoftSkkm";

/**
 * Контекст запуска примера (аналог Sample.cs в C#-демо).
 * Хост/порт и токен подставляются в сессию connector; остальные поля — из панели подключения.
 * @param {import("RBSoftSkkm").SkkmConnector} connector
 */
export function createSample(connector) {
    return {
        connector,
        deviceName: "",
        cashierName: "",
        cashierVatin: "",
        documentId: "",
        /** @type {Date | null} */
        fromDate: null,
        /** @type {Date | null} */
        toDate: null,
        filePath: "",
        pool: "",
        checkNumber: 0,
        cashAmount: 0,
        guid: "",
        confirmationType: KmConfirmationType.Included,
        codes: "",
        shiftNumber: 0,
        /** @type {boolean | null} */
        isProcessed: null,
        markingCode: "",
        markingQuantity: 1,
        measureOfQuantity: MeasureOfQuantity.Piece,
        fractionalQuantityNumerator: 0,
        fractionalQuantityDenominator: 0,
        plannedStatus: MarkingPlannedStatus.Sold,
        notSendToServer: false,
        waitForResult: true,
    };
}
