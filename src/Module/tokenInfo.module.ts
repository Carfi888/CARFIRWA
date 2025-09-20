import { Module } from "@nestjs/common";
import { TokenInfoController } from "../Controller/tokenInfo.controller";
import { TokenInfoManager } from "../Manager/tokeninfo.manager";
import { TokenInfoService } from "../Service/tokenInfo.service";

@Module({
    controllers:[TokenInfoController],
    providers:[TokenInfoService,TokenInfoManager,]
})

export class TokenInfoModule{}