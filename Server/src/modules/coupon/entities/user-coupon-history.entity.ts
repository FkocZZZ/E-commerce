import { User } from "src/modules/user/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from "typeorm";
import { v7 as uuidv7 } from 'uuid'
import { Coupon } from "./coupon.entity";
import { Order } from "src/modules/order/entities/order.entity";

@Entity('user-coupon-history')
export class UserCouponHistory {
  @PrimaryColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column({ type: 'int'})
  couponId!: number;

  @Column()
  orderId!: string;

  @ManyToOne(() => User, (user) => user.couponHistories, {onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @ManyToOne(() => Coupon, (coupon) => coupon.couponHistories, {onDelete: 'CASCADE' })
  @JoinColumn({ name: 'couponId' })
  coupon!: Coupon;

  @ManyToOne(() => Order, (order) => order.couponHistories, {onDelete: 'CASCADE'})
  @JoinColumn({ name: 'orderId' })
  order!: Order;

  @Column({ type: 'timestamp' })
  usedAt!: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;
}