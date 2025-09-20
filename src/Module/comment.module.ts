import { Module } from "@nestjs/common";
import { CommentManager } from "../Manager/comment.manager";
import { CommentService } from "../Service/comment.service";

@Module({
    controllers:[],
    providers:[CommentService,CommentManager]
})

export class CommentModule{}