import { Order } from "src/modules/order/entities/order.entity";
import Helper from "src/ultils/helpers";
import { BeforeInsert, Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed'
}

@Entity('coupon')
export class Coupon {
  @PrimaryGeneratedColumn()
  id!: number;

  @OneToMany(() => Order, (order) => order.coupon)
  orders!: Order[];

  @Column({ unique: true, length: 50 })
  code!: string;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: Helper.NumericTransformer
  })
  discountValue!: number;

  @Column({ type: 'enum', enum: DiscountType, default: DiscountType.FIXED })
  discountType!: DiscountType;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0.00,
    transformer: Helper.NumericTransformer
  })
  maxDiscountAmount!: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0.00,
    transformer: Helper.NumericTransformer
  })
  minOrderAmount!: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  startedAt!: Date;

  @Column({ type: 'timestamp' })
  expiredAt!: Date;
  
  @Column({ type: 'int', default: 1 })
  usageLimit!: number;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;
  
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;

  @BeforeInsert()
  handleCouponCode() {
    if (!this.code || this.code.trim() === '') {
      this.code = Helper.generateCouponCode();
    } else {
      this.code = this.code.trim().toUpperCase();
    }
  }
}
