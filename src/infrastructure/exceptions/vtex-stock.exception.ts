import { HttpException, HttpStatus } from "@nestjs/common";
import { error } from "console";

export class VtexStockException extends HttpException {
    constructor(message: string) {
        super(
            {
                message,
                error: 'VTEX_STOCK_ERROR',
                statusCode: HttpStatus.SERVICE_UNAVAILABLE,
            },
            HttpStatus.SERVICE_UNAVAILABLE,
        );
    }
}

export class VtexPriceException extends HttpException {
    constructor(message: string){
        super(
            {
                message,
                error: 'VTEX_PRICE_ERROR',
                statusCode: HttpStatus.SERVICE_UNAVAILABLE,
            },
            HttpStatus.SERVICE_UNAVAILABLE,
        );
    }
}

export class AlertAlreadyExistsException extends HttpException{
    constructor(alertId: string){
        super(`Alert ${alertId} already exists`, HttpStatus.CONFLICT);
    }
}