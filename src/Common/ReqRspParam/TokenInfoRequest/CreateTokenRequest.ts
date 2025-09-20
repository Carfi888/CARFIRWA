import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional } from "class-validator";

export class CreateTokenRequest{

    @ApiProperty()
    @IsNotEmpty()
    name: string;

    @ApiProperty()
    @IsNotEmpty()
    symbol: string;

    @ApiPropertyOptional()
    @IsOptional()
    description :string;

    @ApiProperty()
    @IsNotEmpty()
    createHash:string;

    @ApiProperty()
    @IsNotEmpty()
    owner:string;

    @ApiProperty()
    @IsNotEmpty()
    image:string;

    @ApiPropertyOptional()
    @IsOptional()
    video:string

    @ApiPropertyOptional()
    @IsOptional()
    twitter:string;

    @ApiPropertyOptional()
    @IsOptional()
    youtube:string;

    @ApiPropertyOptional()
    @IsOptional()
    telegram:string;

    @ApiPropertyOptional()
    @IsOptional()
    website:string;




}