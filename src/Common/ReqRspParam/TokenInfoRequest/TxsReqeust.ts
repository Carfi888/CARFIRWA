import { ApiPropertyOptional } from "@nestjs/swagger";
import { PageBaseReq } from "../PageBaseReq";
import { IsOptional } from "class-validator";

export class TxsRequest extends PageBaseReq {

  @ApiPropertyOptional()
  @IsOptional()
  address: string;

}