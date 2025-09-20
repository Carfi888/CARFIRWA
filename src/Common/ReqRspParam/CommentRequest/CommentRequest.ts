import { Injectable } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsEmail, MaxLength, IsOptional, maxLength } from 'class-validator';

@Injectable()
export class CommentRequest {

    @ApiProperty()
    @IsNotEmpty()
    parentId: bigint;

    @ApiProperty()
    @IsNotEmpty()
    owner:string;

    @ApiProperty()
    @IsNotEmpty()
    contract: string;

    @ApiProperty()
    @IsNotEmpty()
    userId: bigint;

    @ApiProperty()
    @IsNotEmpty()
    @MaxLength(1000, {
        message: '输入不能超过1000个字符',
      })
    content: string;

    @ApiPropertyOptional()
    @IsOptional()
    image: string;

    @ApiProperty({ required: false ,title:'被评论的用户ID'})
    @IsNotEmpty()
    toUserId: bigint;
}