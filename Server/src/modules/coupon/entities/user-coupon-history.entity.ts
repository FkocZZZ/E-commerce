import { Column, Entity, PrimaryColumn } from "typeorm";
import { v7 as uuidv7 } from 'uuid'

@Entity('user-coupon-history')
export class UserCouponHistory {
  @PrimaryColumn('uuid')
  id: string = uuidv7();

}