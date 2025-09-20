import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { PageBaseReq } from "../PageBaseReq";
import { IsNotEmpty, IsOptional } from "class-validator";

export class MessageRequest extends PageBaseReq{

    @ApiProperty({description:"address",eCARFImple:"1"})
    @IsNotEmpty({message:"address"})
    owner: string;

    @ApiPropertyOptional()
    @IsOptional()
    type:number;


}