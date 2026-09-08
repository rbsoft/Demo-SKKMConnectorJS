import { Cashier, CorrectionData, CorrectionTypes, Correction105Taxes, FiscalLine, Payments, CheckType, TaxSystem } from "RBSoftSkkm";
import { todayIso } from "../dates.js";
/** Группа "Корректировки ФФД 1.0.5"*/
class Correction105Examples {
    fillCorrection(sample) {
        const { kkm, deviceName, cashierName } = sample;
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "7722345678";
        kkm.Cashier = cashier;
        kkm.NewRequest();
        kkm.PaymentType = CheckType.CorrectionSale;
        kkm.TaxVariant = TaxSystem.ОСН;
        const correctionData = new CorrectionData();
        correctionData.Type = CorrectionTypes.Самостоятельно;
        correctionData.Description = "Основание коррекции";
        correctionData.Date = todayIso();
        kkm.CorrectionData = correctionData;
        const taxes = new Correction105Taxes();
        taxes.SumTax20 = 16.67;
        kkm.Correction105Taxes = taxes;
        const line = new FiscalLine();
        line.Name = "Товар по коррекции 1.05";
        line.Quantity = 1;
        line.PriceWithDiscount = 100;
        line.SumWithDiscount = 100;
        line.Tax = "20";
        line.TaxSum = 16.67;
        kkm.Positions.push(line);
        const payments = new Payments();
        payments.Cash = 100;
        kkm.Payments = payments;
    }
    async getCorrection({ kkm, deviceName, documentId }) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetCorrection105();
    }
    async getCorrectionList({ kkm, deviceName }) {
        kkm.DeviceName = deviceName;
        await kkm.GetCorrection105List();
        if (!kkm.Ok)
            throw new Error(kkm.ErrorDescription);
    }
    async printCorrection(sample) {
        this.fillCorrection(sample);
        await sample.kkm.PrintCheckCorrection105();
        if (!sample.kkm.Ok)
            throw new Error(sample.kkm.ErrorDescription);
    }
    async printCorrectionAsync(sample) {
        this.fillCorrection(sample);
        await sample.kkm.PrintCheckCorrection105Async();
        if (!sample.kkm.Ok)
            throw new Error(sample.kkm.ErrorDescription);
    }
}
const examples = new Correction105Examples();
const GROUP = "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.0.5";
const definitions = [
    {
        id: "getCorrection105",
        group: GROUP,
        title: "Получение чека коррекции 1.0.5",
        needDocumentId: true,
        method: "GET",
        run: (s) => examples.getCorrection(s),
    },
    {
        id: "getCorrection105List",
        group: GROUP,
        title: "Список чеков коррекции 1.0.5",
        method: "GET",
        run: (s) => examples.getCorrectionList(s),
    },
    {
        id: "printCorrection105",
        group: GROUP,
        title: "Печать чека коррекции 1.0.5",
        method: "POST",
        run: (s) => examples.printCorrection(s),
    },
    {
        id: "printCorrection105Async",
        group: GROUP,
        title: "Асинхронная печать коррекции 1.0.5",
        method: "POST",
        run: (s) => examples.printCorrectionAsync(s),
    },
];
export default definitions;
