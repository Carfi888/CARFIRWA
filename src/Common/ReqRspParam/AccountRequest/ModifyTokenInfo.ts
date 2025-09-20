import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional } from "class-validator";

export class ModifyTokenInfo{

    @IsNotEmpty()
    @ApiProperty()
    owner: string;

    @IsNotEmpty()
    @ApiProperty()
    token: string;

    @ApiPropertyOptional()
    @IsOptional()
    twitter: string;

    @ApiPropertyOptional()
    @IsOptional()
    telegram: string;

    @ApiPropertyOptional()
    @IsOptional()
    website: string;

    @ApiPropertyOptional()
    @IsOptional()
    youtube: string;

}