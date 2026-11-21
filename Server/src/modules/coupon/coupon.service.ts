import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Coupon, DiscountType } from './entities/coupon.entity';
import { UserCouponHistory } from './entities/user-coupon-history.entity';
import { DataSource, Repository } from 'typeorm';
import { v7 as uuidv7 } from 'uuid'

@Injectable()
export class CouponsService {
  constructor(
    @InjectRepository(Coupon)
    private readonly couponRepository: Repository<Coupon>,

    @InjectRepository(UserCouponHistory)
    private readonly historyRepository: Repository<UserCouponHistory>,
    
    // private readonly dataSource: DataSource,
  ) {}
  
  async create(createCouponDto: CreateCouponDto): Promise<Coupon> {
    const coupon = this.couponRepository.create({
      ...createCouponDto,
      startedAt: createCouponDto.startedAt ? new Date(createCouponDto.startedAt) : new Date(),
      expiredAt: new Date(createCouponDto.expiredAt),
    });

     return await this.couponRepository.save(coupon);
  }

  async findAll(): Promise<Coupon[]> {
    return await this.couponRepository.find();
  }

  async findOne(id: number): Promise<Coupon> {
    const coupon = await this.couponRepository.findOneBy({ id });
    if (!coupon) {
      throw new NotFoundException(`Not found Coupon with ID #${id}`);
    }
    return coupon;
  }

  async update(id: number, updateCouponDto: UpdateCouponDto): Promise<Coupon> {
    const coupon = await this.couponRepository.findOneBy({ id });
    if (!coupon) {
      throw new NotFoundException(`Not found Coupon with ID #${id}`);
    }

    const updateData = {
      ...updateCouponDto,
      ...(updateCouponDto.startedAt && { startedAt: new Date(updateCouponDto.startedAt) }),
      ...(updateCouponDto.expiredAt && { expiredAt: new Date(updateCouponDto.expiredAt) }),
    };

    const updatedCoupon = this.couponRepository.merge(coupon, updateData)

    return await this.couponRepository.save(updatedCoupon);
  }

  async remove(id: number): Promise<Coupon> {
    const coupon = await this.couponRepository.findOneBy({ id });
    if (!coupon) {
      throw new NotFoundException(`Not found Coupon with ID #${id}`);
    }

    return await this.couponRepository.remove(coupon);
  }

  async disableCoupon(id: number): Promise<Coupon> {
    const coupon = await this.couponRepository.findOneBy({ id });
    if (!coupon) {
      throw new NotFoundException(`Not found Coupon with ID #${id}`);
    }

    coupon.isActive = false;
    return await this.couponRepository.save(coupon);
  }

  async validateAndCalculateDiscount(code: string, userId: string, subTotal: number) {
    const normalizedCode = code.trim().toUpperCase();
    
    const coupon = await this.couponRepository.findOneBy({ code: normalizedCode, isActive: true });
    if (!coupon) {
      throw new BadRequestException('Coupon code does not exist or has been disabled.');
    }

    // Validate coupon validity period
    const now = new Date();
    if (now < coupon.startedAt) {
      throw new BadRequestException('This coupon is not yet active.');
    }
    if (now > coupon.expiredAt) {
      throw new BadRequestException('This coupon has expired.');
    }

    // Validate minimum order amount requirement
    if (subTotal < coupon.minOrderAmount) {
      throw new BadRequestException(
        `The order subtotal does not meet the minimum requirement of ${coupon.minOrderAmount} to apply this coupon.`,
      );
    }

    // Validate the total usage limit of the system
    // (Check actual count from the history table)
    const totalUsed = await this.historyRepository.countBy({ couponId: coupon.id });
    if (totalUsed >= coupon.usageLimit) {
      throw new BadRequestException('This coupon code has reached its usage limit.');
    }

    //Validate usage limit for this SPECIFIC user (e.g., each user can only use it once)
    const userUsedCount = await this.historyRepository.countBy({ couponId: coupon.id, userId });
    if (userUsedCount >= 1) {
      throw new BadRequestException('You have already used this coupon code.');
    }

    // Calculate the discount amount
    let discountAmount = 0;
    if (coupon.discountType === DiscountType.PERCENTAGE) {
      discountAmount = subTotal * (coupon.discountValue / 100);
      // Cap the maximum discount amount if it exceeds maxDiscountAmount (if maxDiscountAmount > 0)
      if (coupon.maxDiscountAmount > 0 && discountAmount > coupon.maxDiscountAmount) {
        discountAmount = coupon.maxDiscountAmount;
      }
    } else {
      // Apply fixed amount discount
      discountAmount = coupon.discountValue;
    }

    // The discount amount does not exceed the total order subtotal
    if (discountAmount > subTotal) {
      discountAmount = subTotal;
    }

    return {
      coupon,
      discountAmount,
      finalTotal: subTotal - discountAmount,
    };
  }

  async saveUsageHistory(manager: any, userId: string, couponId: number, orderId: string) {
    const historyRepository = manager.getRepository(UserCouponHistory);
    
    const history = historyRepository.create({
      id: uuidv7(),
      userId,
      couponId,
      orderId,
      usedAt: new Date(),
    });

    await historyRepository.save(history);
  }

}
