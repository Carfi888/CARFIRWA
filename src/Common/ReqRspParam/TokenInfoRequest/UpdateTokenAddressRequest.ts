import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class UpdateTokenAddressRequest{

    @ApiProperty()
    @IsNotEmpty()
    owner:string;

    @ApiProperty()
    @IsNotEmpty()
    createHash:string;

    @ApiProperty()
    @IsNotEmpty()
    address:string;

}