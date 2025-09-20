
import { Table, Column, Model, Unique, Index, DataType, BelongsTo, HasOne } from "sequelize-typescript";
import AccountInfo from "./accountInfo.model";

@Table({
    tableName: "follower",
    underscored: true,
    indexes: [],
    comment: "点赞表",
})
export default class Follower extends Model<Follower> {

    @Column({ primaryKey: true, autoIncrement: true, type: DataType.BIGINT, comment: "自增id" })
    id: bigint;

    @Column({ comment: "关注人" })
    userId: bigint;

    @BelongsTo(() => AccountInfo,  { foreignKey: 'userId', as: 'user' })
    user: AccountInfo; // 关注者的信息

    @Column({ comment: "被关注人" })
    followerUserId: bigint;

    @BelongsTo(() => AccountInfo, { foreignKey: 'followerUserId', as: 'followerUser' })
    followerUser: AccountInfo; // 被关注者的信息

    @HasOne(() => Follower, { as: 'reverseFollower', foreignKey: 'followerUserId', sourceKey: 'userId' })
    reverseFollower!: Follower;
    
}