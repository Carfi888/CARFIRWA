import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional } from "class-validator";

export class ModifyAccountInfo{

    @ApiProperty()
    @IsOptional()
    owner: string;

    @ApiProperty()
    @IsOptional()
    userId: bigint;

    @ApiPropertyOptional()
    @IsOptional()
    username: string;

    @ApiPropertyOptional()
    @IsOptional()
    avatar: string;

    @ApiPropertyOptional()
    @IsOptional()
    bio: string;

    //年龄
    // @ApiPropertyOptional()
    // @IsOptional()
    // age: number;

    //性别
    @ApiPropertyOptional()
    @IsOptional()
    gender: number;

    @ApiPropertyOptional()
    @IsOptional()
    birth: string;

    @ApiPropertyOptional()
    @IsOptional()
    hash: string;

    
}