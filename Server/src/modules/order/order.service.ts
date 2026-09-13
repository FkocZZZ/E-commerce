import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { Coupon } from '../coupon/entities/coupon.entity';
import { Product } from '../product/entities/product.entity';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { CreateOrderItemDto } from './dto/create-order-item.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    private readonly dataSource: DataSource,
  ) {}

  //Validate items and calculate subtotals
  private async processOrderItems(manager: EntityManager, items: CreateOrderItemDto[]) {
    let orderSubtotal = 0;
    const orderItems: any[] = [];

    const productIds = items.map(item => item.productId);
    const products = await manager.findBy(Product, { id: In(productIds) });

    // Map products for fast lookup -> [id, product]
    const productMap = new Map();
    for(const p of products) {
      productMap.set(p.id, p);
    }

    for (const item of items) {
      const product = productMap.get(item.productId);
      
      if (!product) {
        throw new NotFoundException(`Product with ID ${item.productId} not exists`);
      }

      const itemSubtotal = product.price * item.quantity;
      orderSubtotal += itemSubtotal;

      orderItems.push({
        productId: product.id,
        price: product.price,
        quantity: item.quantity,
        subtotal: itemSubtotal,
      });
    }

    return { orderSubtotal, orderItems };
  }

  //Validate coupon and calculate discount
  private async calculateDiscount(manager: EntityManager, couponId: number, orderSubtotal: number): Promise<number> {
    if (!couponId) return 0;

    const coupon = await manager.findOneBy(Coupon, { id: couponId } );
    if (!coupon) throw new BadRequestException(`Coupon code not exists or expired`);

    // Ensure the discount amount does not exceed the total order subtotal
    return Math.min(coupon.discountValue || 0, orderSubtotal);
  }

  //Create order within a database transaction
  async create(userId: string, createOrderDto: CreateOrderDto): Promise<Order> {
    return await this.dataSource.transaction(async (manager) => {
      const { orderSubtotal, orderItems } = await this.processOrderItems(manager, createOrderDto.items);
      const discountAmount = await this.calculateDiscount(manager, createOrderDto.couponId!, orderSubtotal);
      const orderTotal = orderSubtotal - discountAmount;

      const newOrder = manager.create(Order, {
        userId,
        couponId: createOrderDto.couponId || null,
        shippingAddress: createOrderDto.shippingAddress,
        shippingName: createOrderDto.shippingName,
        shippingPhone: createOrderDto.shippingPhone,
        subtotal: orderSubtotal,
        discountAmount,
        total: orderTotal,
        orderItems: orderItems,
      });

      return await manager.save(Order, newOrder);
    });
  }

   // Get a list of all orders from the database
  async getAll(): Promise<Order[]> {
    return await this.orderRepository.find();
  }

  // Get detailed order information including items, products, and coupons
  async getById(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: {
        orderItems: {
          product: true,
        },
        coupon: true,
      }
    });

    if (!order) {
      throw new NotFoundException(`Not found order with ID ${id}`);
    }
    return order;
  }

  // Cancel a pending order by its owner (customer)
  async cancelOrder(userId: string, orderId: string): Promise<Order> {
    const order = await this.orderRepository.findOneBy({ id: orderId, userId });

    if (!order) throw new NotFoundException('Order not found');

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Order has already been processed and cannot be cancelled')
    }

    order.status = OrderStatus.CANCELLED;

    return await this.orderRepository.save(order);
  }

  // Update order fulfillment status by administrators
  async updateStatus(orderId: string, updateOrderStatusDto: UpdateOrderStatusDto): Promise<Order> {
    const order = await this.orderRepository.findOneBy({ id: orderId });
    if (!order) throw new NotFoundException('Order not found');
    this.orderRepository.merge(order, updateOrderStatusDto);
    return await this.orderRepository.save(order);
  }
}
