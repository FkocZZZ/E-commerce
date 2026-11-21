import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseUUIDPipe } from '@nestjs/common';
import { OrdersService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order } from './entities/order.entity';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { Roles } from 'src/common/decorators/role.decorator';
import { UserRole } from '../user/entities/user.entity';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('order')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // POST api/v1/order - Create a new order
  @Post()
  @Roles(UserRole.USER, UserRole.STAFF)
  async create(@Body() createOrderDto: CreateOrderDto, @Req() req: any): Promise<Order> {
    const userId = req.user.userId;
    return await this.ordersService.create(userId, createOrderDto);
  }

  // GET api/v1/order - Get a list of all orders
  @Get()
  @Roles(UserRole.ADMIN)
  async findAll(): Promise<Order[]> {
    return await this.ordersService.getAll();
  }

  // GET api/v1/order/:id - Get order details by ID
  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  async getById(@Param('id', ParseUUIDPipe) id: string): Promise<Order> {
    return await this.ordersService.getById(id);
  }

  // PATCH api/v1/order/:id/cancel - Cancel an order by customer
  @Patch(':id/cancel')
  @Roles(UserRole.USER)
  async cancel(@Param('id') id: string, @Req() req: any): Promise<Order> {
    const userId = req.user.userId;
    return await this.ordersService.cancelOrder(userId, id);
  }

  // PATCH api/v1/order/status - Update order status by admin
  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  async updateStatus(
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto
  ): Promise<Order> {
    return await this.ordersService.updateStatus(id, updateOrderStatusDto);
  }
}
