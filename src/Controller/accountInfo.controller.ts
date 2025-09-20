import { Body, Controller, Get, Headers, Logger, Param, Post, Put, Query, Req, Request, Res, UnauthorizedException, UseInterceptors } from "@nestjs/common";
import { ErrorHandler } from "../Common/Response/ErrorHandler";
import { AccountInfoService } from "../Service/accountInfo.service";
import { ApiHeaders, ApiTags } from "@nestjs/swagger";

import { Response } from 'express';
import { join } from 'path';
import { createReadStream } from 'fs';
import Config from "../Config";
import { SignatureRequest } from "../Common/ReqRspParam/AccountRequest/SignatureRequest";
import { ethers } from "ethers";
import { CommonUtils } from "../Common/Utils/CommonUtils";
import { SECRETKEY, SIGNATURE_MESSAGE } from "../Common/Constant";
import { RequestsTokenInterceptor } from "../Interceptors/RequestsTokenInterceptor";
import { ModifyAvatarRequest } from "../Common/ReqRspParam/AccountRequest/ModifyAvatarRequest";
import { CommentRequest } from "../Common/ReqRspParam/CommentRequest/CommentRequest";
import { CommentService } from "../Service/comment.service";
import { GetCommentrequest } from "../Common/ReqRspParam/CommentRequest/GetCommentRequest";
import { LikeRequest } from "../Common/ReqRspParam/LikeRequest/LikeRequest";
import { VerifySignature } from "../Common/ReqRspParam/AccountRequest/VerifySignature";
import { MessageRequest } from "../Common/ReqRspParam/MessageRequest/MessageReqeust";
import { GetFollowerRequest } from "../Common/ReqRspParam/FollowerRequest/GetFollowerRequest";
import { ModifyTokenInfo } from "../Common/ReqRspParam/AccountRequest/ModifyTokenInfo";
import { ModifyAccountInfo } from "../Common/ReqRspParam/AccountRequest/ModifyAccountInfo";

@ApiTags("account")
@Controller("account")
export class AccountController {
  constructor(private readonly accountInfoService: AccountInfoService,private readonly commentService:CommentService) { }
  public logger = new Logger(AccountController.name);

  @Get("checkUserExists/:address")
  async checkUserExists(@Param("address") address: string) {
    return this.accountInfoService.requireIdIsExist(address).catch(ErrorHandler.handlerError);
  }

  @Post("registerSignature")
  async registerSignature(@Body() body: SignatureRequest) {
    const exist = await this.accountInfoService.requireIdIsExist(body.address);
    if(exist) return false;
    const currentDate = CommonUtils.getCurrentDate();
    try {
      const signatureObject = ethers.utils.splitSignature(body.signatureMessage);
      const messageHash = ethers.utils.hashMessage(SIGNATURE_MESSAGE + currentDate);
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  @Post('verifySignature')
  @ApiHeaders([{name:"token"}])
  @UseInterceptors(RequestsTokenInterceptor)// @Body() path:string,
  async verifySignature(@Body() verifySignature:VerifySignature,@Req() request){
    return true;
  }



  @Get("info")
  @ApiHeaders([{name:"token"}])
  @UseInterceptors(RequestsTokenInterceptor)// @Body() path:string,
  async UserInfo(@Query() verifySignature:VerifySignature, @Req() request){
    
    return this.accountInfoService.userInfo(request.user)
  }

  @Post("refreshKey")
  async refresh(@Body() body: SignatureRequest){
    const exist = await this.accountInfoService.requireIdIsExist(body.address);
    if(!exist) return false;
    const currentDate = CommonUtils.getCurrentDate();
    try {
      const signatureObject = ethers.utils.splitSignature(body.signatureMessage.trim());
    } catch (error) {
      this.logger.error(error);
      throw new UnauthorizedException("Signature verification failed");
    }
  }


  @Post("modifyAvatar")
  @ApiHeaders([{name:"token"}])
  @UseInterceptors(RequestsTokenInterceptor)// @Body() path:string,
  async modifyAvatar(@Body() modifyAvatar:ModifyAvatarRequest){
    
    return this.accountInfoService.modifyAvatar(modifyAvatar.imagePath,modifyAvatar.owner).catch(ErrorHandler.handlerError);
  }
  
  @Post("comment")
  @ApiHeaders([{name:"token"}])
  @UseInterceptors(RequestsTokenInterceptor)
  async postComment(@Body() body:CommentRequest ){
    return this.commentService.postComment(body).catch(ErrorHandler.handlerError);
  }

  @Get("commentList")
  async commentList(@Query() body:GetCommentrequest){
    return this.commentService.getCommentList(body).catch(ErrorHandler.handlerError);
  }


  @Post("likeOrUnLike")
  @ApiHeaders([{name:"token"}])
  @UseInterceptors(RequestsTokenInterceptor)
  async likeOrUnLike(@Body() body:LikeRequest){
    return this.commentService.likeOrUnLike(body);
  }

  @Get('notification')
  @ApiHeaders([{name:"token"}])
  @UseInterceptors(RequestsTokenInterceptor)
  async notification(@Query() messageNotifaction:MessageRequest){
    return this.accountInfoService.notification(messageNotifaction).catch(ErrorHandler.handlerError);
  }


  @Get('image/:finder/:filename')
  getImage(@Param('finder') finder: string, @Param('filename') filename: string, @Res() res: Response) {
    const imagePath = join(Config.imageFilePath, finder + "/" + filename);
    const stream = createReadStream(imagePath);
    stream.pipe(res);
  }


  @Get('/permissions/:address')
  async permissions(@Param('address') address:string){
    return this.accountInfoService.permissions(address).catch(ErrorHandler.handlerError);
  }

  @Post('/modifyTokenInfo')
  @ApiHeaders([{name:"token"}])
  @UseInterceptors(RequestsTokenInterceptor)
  async modifyTokenInfo(@Body() body:ModifyAccountInfo){
    return this.accountInfoService.modifyAccountInfo(body).catch(ErrorHandler.handlerError);
  }

  @Post('/modifyAccountInfoFree/:usdrId')
  async modifyAccountInfoFree(@Param('usdrId') usdrId:string){
    return this.accountInfoService.modifyAccountInfoFreeze(usdrId).catch(ErrorHandler.handlerError);
  }

}