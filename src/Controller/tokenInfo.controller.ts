import { Body, Controller, Get, Param, Post, Query, Req, UseInterceptors } from "@nestjs/common";
import { ApiHeaders, ApiTags } from "@nestjs/swagger";
import { CreateTokenRequest } from "../Common/ReqRspParam/TokenInfoRequest/CreateTokenRequest";
import { SearchCoinRequest } from "../Common/ReqRspParam/TokenInfoRequest/SearchCoinRequest";
import { UpdateTokenAddressRequest } from "../Common/ReqRspParam/TokenInfoRequest/UpdateTokenAddressRequest";
import { ErrorHandler } from "../Common/Response/ErrorHandler";
import { RequestsTokenInterceptor } from "../Interceptors/RequestsTokenInterceptor";
import { TokenInfoService } from "../Service/tokenInfo.service";
import { getReserves } from "../Service/contract/CARFIIMeMeToken.service";
import { TxsRequest } from "../Common/ReqRspParam/TokenInfoRequest/TxsReqeust";
import { ModifyTokenInfo } from "../Common/ReqRspParam/AccountRequest/ModifyTokenInfo";


@ApiTags("token info")
@Controller("token")
export class TokenInfoController {

    constructor(private readonly tokenInfoService: TokenInfoService) { }

    @Post("create")
    @ApiHeaders([{ name: "token" }])
    @UseInterceptors(RequestsTokenInterceptor)
    async createToken(@Body() body: CreateTokenRequest) {

        return await this.tokenInfoService.createToken(body).catch(ErrorHandler.handlerError);
    }

    @Post("report")
    @ApiHeaders([{ name: "token" }])
    @UseInterceptors(RequestsTokenInterceptor)
    async updateTokenAddress(@Body() body: UpdateTokenAddressRequest) {
        return await this.tokenInfoService.updateTokenAddress(body);
    }

    @Get("searchToken")
    async searchToken(@Query() body: SearchCoinRequest) {
        return this.tokenInfoService.searchTokenList(body);
    }

    @Get("info/:address")
    async detail(@Param("address") address: string) {
        return this.tokenInfoService.tokenInfo(address);
    }

    @Get("banner")
    async banner() {
        return this.tokenInfoService.banner()
    }

    @Get('reserves/:token')
    async getReserves(@Param("token") token: string) {
        return await getReserves(token);
    }

    @Get('list/:address')
    async getList(@Param('address') address: string) {
        return this.tokenInfoService.list(address).catch(ErrorHandler.handlerError)
    }

    // TODO 添加更改代币状态的方法，屏蔽/取消屏蔽
    @Post('toggle/:address')
    async toggle(@Param('address') address: string) {
        return this.tokenInfoService.toggle(address).catch(ErrorHandler.handlerError)
    }

    @Get('home')
    async home() {
        return this.tokenInfoService.home().catch(ErrorHandler.handlerError);
    }

    @Get('Top5')
    async top5ByMarketCapitalization() {
        return this.tokenInfoService.top5ByMarketCapitalization(5).catch(ErrorHandler.handlerError);
    }

    @Get('Top10')
    async top10ByMarketCapitalization() {
        return this.tokenInfoService.top10ByMarketCapitalization(10).catch(ErrorHandler.handlerError);
    }

    /**
     * 
     * @param period 周期，秒数
     * @param quantity 获取的K线数量
     */
    @Get('kline/:token/:period/:quantity')
    async kline(@Param('token') token: string, @Param('period') period: number, @Param('quantity') quantity: number) {
        return this.tokenInfoService.kline(token, period, quantity)
    }


    @Get('kline/:token/:period')
    async lastkline(@Param('token') token: string, @Param('period') period: number) {
        return this.tokenInfoService.lastKline(token, period)
    }

    @Get('kline/:token/:period/:startTime/:endTime')
    async startTimeAndEndTime(@Param('token') token: string, @Param('period') period: number, @Param('startTime') startTime: number, @Param('endTime') endTime: number) {
        return this.tokenInfoService.startTimeAndEndTime(token, period, startTime, endTime)
    }

    @Get('/txs')
    async txs(@Query() body: TxsRequest) {
        return this.tokenInfoService.txs(body).catch(ErrorHandler.handlerError);
    }

    @Get('/test/:token/:limit')
    async test(@Param('token') token: string, @Param('limit') limit: number) {
        return this.tokenInfoService.getChart2(token, limit);
    }


    @Post('modifyTokenInfo')
    @ApiHeaders([{ name: "token" }])
    @UseInterceptors(RequestsTokenInterceptor)// @Body() path:string,
    async modifyTokenInfo(@Body() modifyTokenInfo: ModifyTokenInfo) {
        return this.tokenInfoService.modityTokenInfo(modifyTokenInfo)
    }

    @Get('tokenHolders/:address')
    async tokenHolders(@Param('address') address: string){
        return this.tokenInfoService.tokenHolders(address)
    }
}