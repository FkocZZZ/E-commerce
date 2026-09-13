import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Order } from "./order.entity";
import { Product } from "src/modules/product/entities/product.entity";
import Helper from "src/ultils/helpers";

@Entity('order-item')
export class OrderItem {
  @PrimaryGeneratedColumn()
  id!: string;

  @Column()
  orderId!: string;

  @Column()
  productId!: number;

  @ManyToOne(() => Order, (order) => order.orderItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order!: Order;

  @ManyToOne(() => Product, (product) => product.orderItems, { onDelete: 'RESTRICT'})
  @JoinColumn({ name: 'productId' })
  product!: Product;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: Helper.NumericTransformer
  })
  price!: number;

  @Column({ type: 'int' })
  quantity!: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: Helper.NumericTransformer
  })
  subtotal!: number;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;
}