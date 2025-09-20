import { Body, Controller, Post, Req, UnauthorizedException, UseInterceptors } from "@nestjs/common";
import { ApiHeaders, ApiTags } from "@nestjs/swagger";
import { FollowerRequest } from "../Common/ReqRspParam/FollowerRequest/FollowerAndUnFollowerRequest";
import { ErrorHandler } from "../Common/Response/ErrorHandler";
import { RequestsTokenInterceptor } from "../Interceptors/RequestsTokenInterceptor";
import AccountInfo from "../Model/accountInfo.model";
import { FollowerService } from "../Service/follower.service";

@Controller()
@ApiTags("Follower Controller")
export class FollowerController {


    constructor(private readonly followerService: FollowerService) { }

    /**
     * 关注和取消关注
     * @param followerRequest 
     * @returns 
     */
    @Post("trigger")
    async followOfUnFollow(@Body() followerRequest: FollowerRequest, @Req() request) {
        return await this.followerService.followOfUnFollow(followerRequest).catch(ErrorHandler.handlerError);
    }
}