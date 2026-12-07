import { Order } from "src/modules/order/entities/order.entity";
import Helper from "src/utils/helpers";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from "typeorm";
import { v7 as uuidv7 } from 'uuid'

export enum PAYMENT_METHOD {
  CASH = 'cash',
  BANK_TRANSFER = 'bank-transfer',

}

export enum PAYMENT_STATUS {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

@Entity()
export class Payment {
  @PrimaryColumn('uuid')
  id: string = uuidv7();

  @Column()
  orderId!: string;

  @ManyToOne(() => Order, (order) => order.payments, { onDelete: 'CASCADE'})
  @JoinColumn({ name: 'orderId'})
  order!: Order;

  @Column({ nullable: true })
  transactionId!: string;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: Helper.NumericTransformer
  })
  amount!: number;

  @Column({ type: 'enum', enum: PAYMENT_METHOD})
  method!: PAYMENT_METHOD;

  @Column({ type: 'enum', enum: PAYMENT_STATUS, default: PAYMENT_STATUS.PENDING})
  status!: PAYMENT_STATUS;

  @CreateDateColumn({ type: 'timestamp'})
  createdAt!: Date;
  
  @UpdateDateColumn({ type: 'timestamp'})
  updatedAt!: Date;
}
