import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class VerifySignature{


    @IsNotEmpty()
    @ApiProperty()
    owner:string;


}