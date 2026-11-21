import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, Req, HttpStatus, ParseIntPipe } from '@nestjs/common';
import { CouponsService } from './coupon.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { ApplyCouponDto } from './dto/apply-coupon.dto';
import { Coupon } from './entities/coupon.entity';
import { Roles } from 'src/common/decorators/role.decorator';
import { UserRole } from '../user/entities/user.entity';

@Controller('coupon')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  // POST api/v1/coupon - Create a new Coupon
  @Post()
  @Roles(UserRole.ADMIN)
  async create(@Body() createCouponDto: CreateCouponDto): Promise<Coupon> {
    return await this.couponsService.create(createCouponDto);
  }

  // GET api/v1/coupon - Get a list of all coupons
  @Get()
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  async findAll(): Promise<Coupon[]> {
    return await this.couponsService.findAll();
  }

  // GET api/v1/coupon/:id - Get coupon details by ID
  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Coupon> {
    return await this.couponsService.findOne(id);
  }

  // PATCH api/v1/coupon/:id - Update coupon details by ID
  @Patch(':id')
  @Roles(UserRole.ADMIN)
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateCouponDto: UpdateCouponDto): Promise<Coupon> {
    return await this.couponsService.update(id, updateCouponDto);
  }

  // DELETE api/v1/coupon/:id - Delete a coupon by ID
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.couponsService.remove(id);
  }

  // POST api/v1/coupon/apply-checkout - Validate coupon and calculate discount amount at checkout
  @Post('apply-checkout')
  @HttpCode(HttpStatus.OK)
  async applyCoupon( @Req() req: any, @Body() applyCouponDto: ApplyCouponDto) {
    const userId = req.user?.userId || 'temp-user-id';

    return await this.couponsService.validateAndCalculateDiscount(
      applyCouponDto.code,
      userId,
      applyCouponDto.subTotal,
    );
  }

  // PATCH api/v1/coupon/:id/disable - Deactivate a coupon by ID
  @Patch(':id/disable')
  @Roles(UserRole.ADMIN)
  async disable(@Param('id', ParseIntPipe) id: number): Promise<Coupon> {
    return this.couponsService.disableCoupon(id);
  }
}
