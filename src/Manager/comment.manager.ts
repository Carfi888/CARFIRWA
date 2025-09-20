import { Injectable } from "@nestjs/common";
import { Sequelize } from "sequelize";
import { CommentRequest } from "../Common/ReqRspParam/CommentRequest/CommentRequest";
import { GetCommentrequest } from "../Common/ReqRspParam/CommentRequest/GetCommentRequest";
import { LikeRequest } from "../Common/ReqRspParam/LikeRequest/LikeRequest";
import AccountInfo from "../Model/accountInfo.model";
import Comment from "../Model/comment.model";
import Like from "../Model/like.model";
import MessageNotification from "../Model/messageNotification.model";
import TokenInfo from "../Model/tokenInfo.model";
import { logger } from "ethers";

@Injectable()
export class CommentManager {

    async postComment(params: CommentRequest) {
        await Comment.create({ userId: params.userId, content: params.content, token: params.contract, parentId: params.parentId, image: params.image })
        //发送评论消息
        if (params.toUserId) {
            MessageNotification.create({
                sender: params.userId, receiver: params.toUserId, type: 1, content: params.content, status: 0, parentId:
                    params.parentId, token: params.contract, commentId: params.parentId, image: params.image,
            })
        }
        //向代币创建者发送代币被评论信息
        const token = await TokenInfo.findOne({ where: { address: params.contract } });
        if (token.address) {
            const account = await AccountInfo.findOne({ where: { address: token.dev } });
            const receiver = account ? account.id : 0
            console.log(`receiver:${receiver}`)
            MessageNotification.create({
                sender: params.userId, receiver: BigInt(receiver), type: 6, token: params.contract,
            })
        }
        return true;
    }


    async getCommentList(body: GetCommentrequest) {
        const OFFSET = (body.pageNumber - 1) * body.pageSize
        const LIMIT = parseInt(body.pageSize.toString())
        const count = await Comment.count({ where: { parentId: 0, token: body.contract } })
        if (!body.userId) {
            body.userId = 0;
        }
        const data = await Comment.findAll({
            where: { parentId: 0, token: body.contract },
            offset: OFFSET,
            limit: LIMIT,
            order: [['createdAt', 'DESC']], // 按创建时间降序排列
            include: [
                {
                    model: Comment, // 子评论
                    as: 'children', // 子评论别名
                    required: false, // 没有子评论时也包含顶级评论
                    order: [['createdAt', 'ASC']], // 子评论按创建时间升序
                    include: [{
                        model: AccountInfo,
                        attributes: ['username', 'address', 'avatar']
                    },],
                    attributes: {
                        include: [[Sequelize.literal(`(SELECT COUNT(*) FROM \`like\` WHERE \`like\`.comment_id = children.id)`), "likeCount",],
                        [Sequelize.literal(`(SELECT IF(COUNT(*) > 0, TRUE, FALSE) FROM \`like\` WHERE \`like\`.comment_id = children.id AND \`like\`.user_id = ${body.userId})`), "hasLiked"],
                        ]
                    }
                },
                {
                    model: AccountInfo,
                    attributes: ['username', 'address', 'avatar']
                }
            ],
            attributes: {
                include: [[Sequelize.literal(`(SELECT COUNT(*) FROM \`like\` WHERE \`like\`.comment_id = Comment.id)`), "likeCount",],
                [Sequelize.literal(`(SELECT IF(COUNT(*) > 0, TRUE, FALSE) FROM \`like\` WHERE \`like\`.comment_id = Comment.id AND \`like\`.user_id = ${body.userId})`), "hasLiked"],
                ],
            }
        });
        return { count, data };
    }

    async fetchNestedChildren(comment, userId) {
        // 查找当前评论的直接子评论
        const children = await Comment.findAll({
            where: { parentId: comment.id },
            order: [['createdAt', 'ASC']],
            include: [
                {
                    model: AccountInfo,
                    attributes: ['username', 'address', 'avatar']
                }
            ],
            attributes: {
                include: [
                    [Sequelize.literal(`(SELECT COUNT(*) FROM \`like\` WHERE \`like\`.comment_id = Comment.id)`), "likeCount"],
                    [Sequelize.literal(`(SELECT IF(COUNT(*) > 0, TRUE, FALSE) FROM \`like\` WHERE \`like\`.comment_id = Comment.id AND \`like\`.user_id = ${userId})`), "hasLiked"]
                ]
            }
        });

        // 递归为每个子评论加载它的子评论
        for (const child of children) {
            child.dataValues.children = await this.fetchNestedChildren(child, userId);
        }
        return children;
    }

    async getCommentAllList(body: GetCommentrequest) {
        const OFFSET = (body.pageNumber - 1) * body.pageSize
        const LIMIT = parseInt(body.pageSize.toString())
        const count = await Comment.count({ where: { parentId: 0, token: body.contract } })
        if (!body.userId) {
            body.userId = 0;
        }
        // 查询顶层评论及第一层子评论
        const comments = await Comment.findAll({
            where: { parentId: 0, token: body.contract },
            offset:OFFSET,
            limit:LIMIT,
            order: [['createdAt', 'DESC']],
            include: [
                {
                    model: Comment,
                    as: 'children',
                    required: false,
                    order: [['createdAt', 'ASC']],
                    include: [
                        {
                            model: AccountInfo,
                            attributes: ['username', 'address', 'avatar']
                        }
                    ],
                    attributes: {
                        include: [
                            [Sequelize.literal(`(SELECT COUNT(*) FROM \`like\` WHERE \`like\`.comment_id = children.id)`), "likeCount"],
                            [Sequelize.literal(`(SELECT IF(COUNT(*) > 0, TRUE, FALSE) FROM \`like\` WHERE \`like\`.comment_id = children.id AND \`like\`.user_id = ${body.userId})`), "hasLiked"]
                        ]
                    }
                },
                {
                    model: AccountInfo,
                    attributes: ['username', 'address', 'avatar']
                }
            ],
            attributes: {
                include: [
                    [Sequelize.literal(`(SELECT COUNT(*) FROM \`like\` WHERE \`like\`.comment_id = Comment.id)`), "likeCount"],
                    [Sequelize.literal(`(SELECT IF(COUNT(*) > 0, TRUE, FALSE) FROM \`like\` WHERE \`like\`.comment_id = Comment.id AND \`like\`.user_id = ${body.userId})`), "hasLiked"]
                ]
            }
        });

        // 为每个顶层评论加载所有子评论
        for (const comment of comments) {
            comment.dataValues.children = await this.fetchNestedChildren(comment, body.userId);
        }

        return { count, data: comments};;

    }


    async likeOrUnLike(body: LikeRequest) {
        const like = await this.queryExist(body);
        if (like) {
            this.unLike(body);
            return null;
        }

        return this.like(body);
    }


    async queryExist(likeRequest: LikeRequest): Promise<Like> {
        return Like.findOne({
            where: {
                userId: likeRequest.userId,
                commentOwnerUserId: likeRequest.commentOwnerUserId,
                commentId: likeRequest.commentId
            }
        })
    }

    async like(likeRequest: LikeRequest): Promise<Like> {
        //发送消息
        MessageNotification.create({
            sender: likeRequest.userId,
            receiver: likeRequest.commentOwnerUserId,
            type: 2,
            content: null,
            status: 0,
            commentId: likeRequest.commentId,
            token: likeRequest.token
        })
        return Like.create({
            userId: likeRequest.userId,
            commentOwnerUserId: likeRequest.commentOwnerUserId,
            commentId: likeRequest.commentId
        });
    }

    async unLike(likeRequest: LikeRequest): Promise<void> {
        //删除消息
        MessageNotification.destroy({
            where: {
                sender: likeRequest.userId,
                receiver: likeRequest.commentOwnerUserId,
                type: 2,
                commentId: likeRequest.commentId
            }
        })

        await Like.destroy({
            where: {
                userId: likeRequest.userId,
                commentOwnerUserId: likeRequest.commentOwnerUserId,
                commentId: likeRequest.commentId
            }
        });
    }

}