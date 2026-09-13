import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { OrdersService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order } from './entities/order.entity';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Controller('order')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // POST api/v1/order - Create a new order
  @Post()
  async create(@Body() createOrderDto: CreateOrderDto, @Req() req: any): Promise<Order> {
    const userId = req.user.userId;
    return await this.ordersService.create(userId, createOrderDto);
  }

  // GET api/v1/order - Get a list of all orders
  @Get()
  async findAll(): Promise<Order[]> {
    return await this.ordersService.getAll();
  }

  // GET api/v1/order/:id - Get order details by ID
  @Get(':id')
  async getById(@Param('id') id: string): Promise<Order> {
    return await this.ordersService.getById(id);
  }

  // PATCH api/v1/order/:id/cancel - Cancel an order by customer
  @Patch(':id/cancel')
  async cancel(@Param('id') id: string, @Req() req: any): Promise<Order> {
    const userId = req.user.userId;
    return await this.ordersService.cancelOrder(userId, id);
  }

  // PATCH api/v1/order/status - Update order status by admin
  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto
  ): Promise<Order> {
    return await this.ordersService.updateStatus(id, updateOrderStatusDto);
  }
}
