/**Формирует { Result, Code, Description, Success } из состояния сессии.*/
export function formatResponse(kkm) {
    return {
        Result: kkm.LastResult ?? null,
        Code: kkm.ErrorCode,
        Description: kkm.ErrorDescription,
        Success: kkm.Ok,
    };
}
