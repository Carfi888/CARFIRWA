import { Injectable } from "@nestjs/common";
import { FollowerManager } from "../Manager/follower.manager";
import Follower from "../Model/follower.model";

@Injectable()
export class FollowerService{

    constructor(private readonly followerManager:FollowerManager){}

    async followOfUnFollow(followerRequest: any): Promise<Object> {
        return await this.followerManager.followOfUnFollow(followerRequest);
    }

    /**
     * 判断当前用户是否被from用户关注
     * @param currentUserId  当前用户
     * @param fromUserId     from用户
     */
    async isFollower(currentUserId: string, fromUserId: string) {
        const isFollower = await Follower.findOne({
            where: {
                userId: parseInt(fromUserId),
                followerUserId: parseInt(currentUserId)
            }
        })
        if (isFollower) {
            return true;
        }
        return false;
    }
    

}