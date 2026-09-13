import { Type } from "class-transformer";
import { IsArray, IsInt, IsNotEmpty, IsOptional, IsString, ValidateNested } from "class-validator";
import { CreateOrderItemDto } from "./create-order-item.dto";

export class CreateOrderDto {
  @IsNotEmpty()
  @IsString()
  shippingAddress!: string;

  @IsNotEmpty()
  @IsString()
  shippingName!: string;

  @IsNotEmpty()
  @IsString()
  shippingPhone!: string;

  @IsOptional()
  @IsInt()
  couponId?: number;

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];
}
