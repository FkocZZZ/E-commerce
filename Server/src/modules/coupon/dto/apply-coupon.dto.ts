import { IsNotEmpty, IsNumber, IsString, MaxLength, Min } from "class-validator";

export class ApplyCouponDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  code!: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  subTotal!: number;

}