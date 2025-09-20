import { Module } from "@nestjs/common";
import { AccountInfoManager } from "../Manager/accountInfo.manager";
import { UniswapV2PairEventHandler } from "../Service/contractEventHandler/uniswapV2PairEvent.handler";
import { PullBlockEventService } from "../Service/task/pullBlockEvent.service";
import { TokenInfoManager } from "../Manager/tokeninfo.manager";
import { OnlineTokenPriceAndMacket } from "../Service/task/onlineTokenPriceAndMacket";
import { TokenInfoService } from "../Service/tokenInfo.service";

@Module({
  providers: [
    PullBlockEventService,TokenInfoManager,OnlineTokenPriceAndMacket,TokenInfoService
  ],
})
export class TaskModule {}
