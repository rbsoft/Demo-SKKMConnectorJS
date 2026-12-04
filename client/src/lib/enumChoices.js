export const MEASURES = [
    [0, "Штука (Piece)"],
    [10, "Грамм (Gram)"],
    [11, "Килограмм (Kilogram)"],
    [12, "Тонна (Tonne)"],
    [20, "Сантиметр (Centimeter)"],
    [21, "Дециметр (Decimeter)"],
    [22, "Метр (Meter)"],
    [30, "Кв. сантиметр (SquareCentimeter)"],
    [31, "Кв. дециметр (SquareDecimeter)"],
    [32, "Кв. метр (SquareMeter)"],
    [40, "Миллилитр (Milliliter)"],
    [41, "Литр (Liter)"],
    [42, "Куб. метр (CubicMeter)"],
    [50, "Киловатт-час (KilowattHour)"],
    [51, "Гигакалория (Gigacalorie)"],
    [70, "Сутки (Day)"],
    [71, "Час (Hour)"],
    [72, "Минута (Minute)"],
    [73, "Секунда (Second)"],
    [80, "Килобайт (Kilobyte)"],
    [81, "Мегабайт (Megabyte)"],
    [82, "Гигабайт (Gigabyte)"],
    [83, "Терабайт (Terabyte)"],
    [255, "Иная единица (Other)"],
].map(([value, label]) => ({ value, label }));

export const PLANNED_STATUSES = [
    [1, "Реализован (Sold)"],
    [2, "Мерный товар в реализации (InSale)"],
    [3, "Возвращён (Returned)"],
    [4, "Часть товара возвращена (PartiallyReturned)"],
    [255, "Статус не изменился (Unchanged)"],
    [0, "Не задан (NotSpecified)"],
].map(([value, label]) => ({ value, label }));

export const CONFIRMATION_TYPES = [
    { value: 0, label: "Включён в документ (Included)" },
    { value: 1, label: "Не включён в документ (NotIncluded)" },
];

export const IS_PROCESSED_OPTIONS = [
    { value: "", label: "Обработка: не задано" },
    { value: "true", label: "Обработка: успешные (true)" },
    { value: "false", label: "Обработка: неуспешные (false)" },
];
