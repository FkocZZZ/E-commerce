import { Product } from "src/modules/product/entities/product.entity";
import { User } from "src/modules/user/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from "typeorm";

@Entity('review')
@Unique(['productId', 'userId'])
export class Review {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  productId!: number;

  @Column()
  userId!: string;
  
  @ManyToOne(() => Product, (product) => product.reviews, {onDelete: 'CASCADE'})
  @JoinColumn({ name: 'productId' })
  product!: Product;

  @ManyToOne(() => User, (user) => user.reviews, {onDelete: 'SET NULL'})
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column()
  rating!: number;

  @Column({ type: 'text', nullable: true })
  comment?: string;

  @CreateDateColumn({ type: 'timestamp'})
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp'})
  updatedAt!: Date;
}