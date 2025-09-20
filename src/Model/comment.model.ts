
import { Table, Column, Model, Unique, Index, DataType, HasMany, BelongsTo } from "sequelize-typescript";
import Like from "./like.model";
import AccountInfo from "./accountInfo.model";

@Table({
  tableName: "comment_info",
  underscored: true,
  indexes: [],
  comment: "评论表",
})
export default class Comment extends Model<Comment> {

  @Column({ primaryKey: true, autoIncrement: true, type: DataType.BIGINT, comment: "自增id" })
  id: bigint;

  @Column({ comment: "指向父评论的 id,如果为 NULL 表示顶级评论" })
  parentId: bigint;

  @Column({ comment: "token contract" })
  token: string;

  @Column({ comment: "评论人" })
  userId: bigint;

  @Column({ comment: "被评论人" })
  commentOwnerUserId: bigint;

  @Column({ comment: "评论内容" })
  content: string;

  @Column({ comment: "image" })
  image: string;

  @HasMany(() => Comment, 'parentId') // 一个评论可能有多个子评论
  children!: Comment[];

  @BelongsTo(() => Comment, 'parentId') // 一个评论可能有一个父评论
  parent!: Comment;


  // 定义关联，一个评论可以有多个点赞
  @HasMany(() => Like, { foreignKey: "commentId", as: "likes" })
  likes: [];

  likeCount?: number; // 定义 likeCount 字段，用于存储点赞数

  @BelongsTo(() => AccountInfo, 'userId')
  accountInfo?:AccountInfo;

  // 定义 hasLiked 字段，用于存储当前用户是否点赞
  hasLiked:boolean;

}