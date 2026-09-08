import { Cashier, PictureAlignment } from "RBSoftSkkm";
/** Группа "Картинки" */
class PictureExamples {
    tinyBmp() {
        const bytes = [
            0x42, 0x4d, 0x3a, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x36, 0x00, 0x00, 0x00, 0x28,
            0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x00, 0x18, 0x00,
            0x00, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
            0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xff, 0xff, 0xff, 0x00,
        ];
        return Buffer.from(bytes).toString("base64");
    }
    async sendPicture({ kkm, deviceName, cashierName }) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "7722345678";
        kkm.Cashier = cashier;
        kkm.PictureName = "demo.bmp";
        kkm.PictureAlignment = PictureAlignment.Center;
        kkm.PictureBase64 = this.tinyBmp();
        await kkm.SendPicture();
    }
    async pictureList({ kkm, deviceName }) {
        kkm.DeviceName = deviceName;
        await kkm.GetPictureList();
    }
    async getPicture({ kkm, deviceName }) {
        kkm.DeviceName = deviceName;
        kkm.PictureId = "demo.bmp";
        await kkm.GetPicture();
    }
    async deletePicture({ kkm, deviceName }) {
        kkm.DeviceName = deviceName;
        kkm.PictureId = "demo.bmp";
        await kkm.DeletePicture();
    }
}
const examples = new PictureExamples();
const GROUP = "Работа с ККМ|Нефискальные чеки|Работа с картинками";
const definitions = [
    { id: "sendPicture", group: GROUP, title: "Загрузить картинку", method: "POST", run: (s) => examples.sendPicture(s) },
    { id: "pictureList", group: GROUP, title: "Список картинок", method: "GET", run: (s) => examples.pictureList(s) },
    { id: "getPicture", group: GROUP, title: "Получение изображения", method: "GET", run: (s) => examples.getPicture(s) },
    { id: "deletePicture", group: GROUP, title: "Удаление изображения", method: "DELETE", run: (s) => examples.deletePicture(s) },
];
export default definitions;
