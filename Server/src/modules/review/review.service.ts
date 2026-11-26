import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Review } from './entities/review.entity';
import { Repository } from 'typeorm';
import { Product } from '../product/entities/product.entity';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,

    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>
  ) {}

  // Create new Review
  async create(userId: string, productId: number, createReviewDto: CreateReviewDto): Promise<Review> {
    await this.checkProductExists(productId);

    const existingReview = await this.reviewRepository.findOne({ where: { userId, productId } });
    if (existingReview) {
      throw new ConflictException("You've already rated this product")
    }

    const newReview = this.reviewRepository.create({
      userId,
      productId,
      rating: createReviewDto.rating,
      comment: createReviewDto.comment,
    });
    return await this.reviewRepository.save(newReview);
  }

  //Get Review by ProductID
  async getReviewByProductId(productId: number, { page, limit }: PaginationQueryDto) {
    const [data, total] = await this.reviewRepository.findAndCount({
      where: { productId },
      relations: { user: true },
      select: {
        id: true,
        userId: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: { id: true, username: true, avatarUrl: true },
      },
      order: { createdAt: 'DESC' },
      skip: (page! - 1) * limit!,
      take: limit,
    })

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit!),
      }
    }
  }

  // Update Review
  async update(productId: number, reviewId: number, userId: string, updateReviewDto: UpdateReviewDto): Promise<Review> {
    await this.checkProductExists(productId);

    const review = await this.reviewRepository.findOne({ where: { id: reviewId}});
    if (!review) {
      throw new NotFoundException('Cannot found Review');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException("You don't have permission to change this review");
    }

    const updatedReview = this.reviewRepository.merge(review, updateReviewDto);
    return await this.reviewRepository.save(updatedReview);
  }

  // Delete review
  async remove(productId: number, reviewId: number) {
    await this.checkProductExists(productId);
    const review = await this.reviewRepository.findOne({ where: { id: reviewId } });

    if (!review) {
      throw new NotFoundException('Review Not Found');
    };

    await this.reviewRepository.remove(review);
    return { message: "Delete Successfully" };
  }

  private async checkProductExists(productId: number) {
    const product = await this.productRepository.findOne({ where: { id: productId}})
    if (!product) {
      throw new NotFoundException('Product does not exist')
    }
  }
}
