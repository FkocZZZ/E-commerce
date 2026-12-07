import { IsEnum, IsNotEmpty, IsUUID } from "class-validator";
import { PAYMENT_METHOD } from "../entities/payment.entity";

export class CreatePaymentDto {
  @IsNotEmpty()
  @IsUUID()
  orderId!: string;
  
  @IsNotEmpty()
  @IsEnum(PAYMENT_METHOD)
  method!: PAYMENT_METHOD;
}
