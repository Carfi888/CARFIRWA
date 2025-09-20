import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { PageBaseReq } from "../PageBaseReq";
import { IsNotEmpty, IsOptional } from "class-validator";


export class SearchCoinRequest extends PageBaseReq {

  @ApiPropertyOptional()
  @IsOptional()
  contract: string;

  @ApiPropertyOptional()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  onlineStatus?: number;

  @ApiPropertyOptional()
  @IsOptional()
  dev?: string;

  @ApiPropertyOptional()
  @IsOptional()
  disable?:number;

  @ApiPropertyOptional()
  @IsOptional()
  marketCap?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  live?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  tradingVolume?: boolean;
}

export class SearchCoinForMeRequest extends PageBaseReq {

  @ApiPropertyOptional()
  @IsOptional()
  address: string;

  @ApiPropertyOptional()
  @IsOptional()
  contract: string;

  @ApiPropertyOptional()
  @IsOptional()
  name?: string;

}