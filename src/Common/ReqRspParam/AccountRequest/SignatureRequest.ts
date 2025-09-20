import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class SignatureRequest{


    @IsNotEmpty()
    @ApiProperty()
    address:string;

    @IsNotEmpty()
    @ApiProperty()
    signatureMessage:string;


}