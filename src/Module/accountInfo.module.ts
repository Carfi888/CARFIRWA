import { Module } from "@nestjs/common";
import { AccountInfoService } from "../Service/accountInfo.service";
import { AccountController } from "../Controller/accountInfo.controller";
import { AccountInfoManager } from "../Manager/accountInfo.manager";
import { CommentService } from "../Service/comment.service";
import { CommentManager } from "../Manager/comment.manager";

@Module({

  controllers: [AccountController],
  providers: [AccountInfoService, AccountInfoManager,CommentService,CommentManager],
  
  
})
export class AccountInfoModule { }
