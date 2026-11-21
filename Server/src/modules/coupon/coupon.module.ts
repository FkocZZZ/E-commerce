import { Module } from '@nestjs/common';
import { CouponsService } from './coupon.service';
import { CouponsController } from './coupon.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Coupon } from './entities/coupon.entity';
import { UserCouponHistory } from './entities/user-coupon-history.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Coupon, UserCouponHistory]),
  ],
  controllers: [CouponsController],
  providers: [CouponsService],
  exports: [CouponsService]
})
export class CouponsModule {}
