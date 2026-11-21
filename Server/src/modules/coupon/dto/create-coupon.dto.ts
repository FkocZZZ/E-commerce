import { IsBoolean, IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from "class-validator";
import { DiscountType } from "../entities/coupon.entity";

export class CreateCouponDto {
   @IsOptional()
   @IsString()
   @MaxLength(50)
   code?: string;

   @IsNotEmpty()
   @IsNumber({ maxDecimalPlaces: 2 })
   @Min(0)
   discountValue!: number;

   @IsNotEmpty()
   @IsEnum(DiscountType)
   discountType!: DiscountType;

   @IsOptional()
   @IsNumber({ maxDecimalPlaces: 2 })
   @Min(0)
   maxDiscountAmount?: number = 0;

   @IsOptional()
   @IsNumber({ maxDecimalPlaces: 2 })
   @Min(0)
   minOrderAmount?: number = 0;

   @IsOptional()
   @IsDateString()
   startedAt?: string;

   @IsNotEmpty()
   @IsDateString()
   expiredAt!: string;

   @IsOptional()
   @IsNumber()
   @Min(1)
   usageLimit?: number = 1;

   @IsOptional()
   @IsBoolean()
   isActive?: boolean = true;

}
