import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class ModifyAvatarRequest{

    @IsNotEmpty()
    @ApiProperty()
    owner: string;


    @IsNotEmpty()
    @ApiProperty()
    imagePath: string;

}