import {
  BadRequestException,
  Controller,
  DefaultValuePipe,
  Get,
  ParseIntPipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Pagination và Upload')
@Controller('demo')
export class DemoController {
  @Get('products')
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'Trang muốn xem, bắt đầu từ 1',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 2,
    description: 'Số sản phẩm trên mỗi trang',
  })
  getProducts(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(2), ParseIntPipe) limit: number,
  ) {
    if (page < 1 || limit < 1) {
      throw new BadRequestException('page và limit phải lớn hơn 0');
    }

    const products = [
      { id: 1, name: 'Bàn phím' },
      { id: 2, name: 'Chuột' },
      { id: 3, name: 'Màn hình' },
      { id: 4, name: 'Tai nghe' },
    ];

    const start = (page - 1) * limit;

    return {
      page,
      limit,
      total: products.length,
      data: products.slice(start, start + limit),
    };
  }

  @Post('upload')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Chọn một file ảnh',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(
    @UploadedFile()
    file?: { originalname: string; mimetype: string; size: number },
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file');
    }

    return {
      message: 'Nhận file thành công',
      filename: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    };
  }
}