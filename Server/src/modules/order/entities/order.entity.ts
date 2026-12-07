import { Coupon } from "src/modules/coupon/entities/coupon.entity";
import { User } from "src/modules/user/entities/user.entity";
import Helper from "src/utils/helpers";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, UpdateDateColumn } from "typeorm";
import { v7 as uuidv7 } from 'uuid';
import { OrderItem } from "./order-item.entity";
import { UserCouponHistory } from "src/modules/coupon/entities/user-coupon-history.entity";
import { Payment } from "src/modules/payment/entities/payment.entity";

export enum OrderStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SHIPPING = 'shipping',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}

@Entity('order')
export class Order {
  @PrimaryColumn('uuid')
  id: string = uuidv7();

  @Column()
  userId!: string;

  @Column({ nullable: true })
  couponId?: number | null;

  @ManyToOne(() => User, (user) => user.orders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @ManyToOne(() => Coupon, (coupon) => coupon.orders, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'couponId' })
  coupon!: Coupon;

  @OneToMany(() => OrderItem, (item)=> item.order, { cascade: true })
  orderItems!: OrderItem[];

  @OneToMany(() => UserCouponHistory, (history) => history.order)
  couponHistories!: UserCouponHistory[];

  @OneToMany(() => Payment, (payment) => payment.order)
  payments!: Payment[];

  @Column()
  shippingAddress!: string;

  @Column()
  shippingName!: string;

  @Column()
  shippingPhone!: string;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: Helper.NumericTransformer
  })
  subtotal!: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0.00,
    transformer: Helper.NumericTransformer
  })
  discountAmount!: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0.00,
    transformer: Helper.NumericTransformer
  })
  total!: number;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING})
  status!: OrderStatus;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;
}
