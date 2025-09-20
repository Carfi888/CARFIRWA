
import { Table, Column, Model, Unique, Index, DataType, ForeignKey, BelongsTo } from "sequelize-typescript";
import Comment from "./comment.model";

@Table({
    tableName: "modify_record",
    underscored: true,
    indexes: [],
    comment: "修改个人信息记录表",
})
export default class ModifyRecord extends Model<ModifyRecord> {

    @Column({ primaryKey: true, autoIncrement: true, type: DataType.BIGINT, comment: "自增id" })
    id: bigint;

    #用户ID
    @Column({ comment: "用户ID" })
    userId: bigint;

    @Column({ comment: "用户名" })
    username: string;

    @Column({ comment: "头像地址" })
    avatar: string;

    @Column({ comment: "个人介绍" })
    bio: string;

    //年龄
    @Column({ comment: "年龄" })
    age: number;

    //性别
    @Column({ comment: "性别" })
    gender: number;
    
    //出生日期
    @Column({ comment: "出生日期" })
    birth: string;

    @Column({ comment: "付费hash" })
    hash: string;

    @Column({ comment: "状态：0:未修改，1:已修改", defaultValue: 0 })
    status: number;


}