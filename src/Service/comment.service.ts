import { Injectable } from "@nestjs/common";
import { CommentRequest } from "../Common/ReqRspParam/CommentRequest/CommentRequest";
import { GetCommentrequest } from "../Common/ReqRspParam/CommentRequest/GetCommentRequest";
import { LikeRequest } from "../Common/ReqRspParam/LikeRequest/LikeRequest";
import { CommentManager } from "../Manager/comment.manager";


@Injectable()
export class CommentService{

    constructor(private readonly commentManager:CommentManager){}

    async postComment(body:CommentRequest){
        return this.commentManager.postComment(body);
    }

    async getCommentList(body:GetCommentrequest){
    //    return this.commentManager.getCommentList(body);
    return this.commentManager.getCommentAllList(body);
    }

    async likeOrUnLike(body:LikeRequest){
        return this.commentManager.likeOrUnLike(body);
    }

}