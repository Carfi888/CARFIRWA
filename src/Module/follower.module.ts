import { Module } from "@nestjs/common";
import { FollowerController } from "../Controller/follower.controller";
import { FollowerManager } from "../Manager/follower.manager";
import { FollowerService } from "../Service/follower.service";

@Module({
    controllers:[FollowerController],
    providers:[FollowerService,FollowerManager]
})

export class FollowerMudule{};