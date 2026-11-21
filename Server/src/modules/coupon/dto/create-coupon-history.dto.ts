import { IsNotEmpty, IsNumber, IsString, IsUUID } from "class-validator";

export class createCouponHistoryDto {
  @IsNotEmpty()
  @IsUUID('7')
  userId!: string;

  @IsNotEmpty()
  @IsNumber()
  couponId!: number;

  @IsNotEmpty()
  @IsUUID('7')
  orderId!: string;
}