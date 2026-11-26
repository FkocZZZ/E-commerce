import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe, Query } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { Roles } from 'src/common/decorators/role.decorator';
import { User, UserRole } from '../user/entities/user.entity';
import { Public } from 'src/common/decorators/public.decorator';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { Review } from './entities/review.entity';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  // POST api/v1/product/:productId/review
  @Post()
  @Roles(UserRole.USER)
  async create(
    @Param('productId', ParseIntPipe) productId: number,
    @Req() req: any,
    @Body() createReviewDto: CreateReviewDto
  ): Promise<Review> {
    const userId = req.user.id;
    return await this.reviewService.create(userId, productId, createReviewDto);
  }

  // GET api/v1/product/:productId/review?page=1&limit=10
  @Get()
  @Public()
  findByProduct(
    @Param('productId', ParseIntPipe) productId: number,
    @Query() query: PaginationQueryDto,
  ) {
    return this.reviewService.getReviewByProductId(productId, query);
  }

  // PATCH api/v1/product/:productId/review/:reviewId
  @Patch(':reviewId')
  @Roles(UserRole.USER)
  async update(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @Req() req: any,
    @Body() updateReviewDto: UpdateReviewDto
  ): Promise<Review> {
    const userId = req.user.id;
    return await this.reviewService.update(productId, reviewId, userId, updateReviewDto);
  }

  // DELETE api/v1/product/:productId/review/:reviewId
  @Delete(':reviewId')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  remove(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('reviewId', ParseIntPipe) reviewId: number,
  ) {
    return this.reviewService.remove(productId, reviewId);
  }
}
