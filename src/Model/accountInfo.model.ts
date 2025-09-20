import { Table, Column, Model, Unique, Index, DataType } from "sequelize-typescript";

@Table({
  tableName: "account_info",
  underscored: true,
  indexes: [{ name: "index_address", fields: ["address"], unique: true }],
  comment: "账号信息表",
})
export default class AccountInfo extends Model<AccountInfo> {


  @Column({ primaryKey: true, autoIncrement: true, type: DataType.BIGINT, comment: "自增id" })
  id: bigint;

  @Column({ comment: "用户名" })
  username: string;

  @Column({ comment: "钱包地址" })
  address: string;

  @Column({ comment: "头像地址" })
  avatar: string;

  @Column({ comment: "个人介绍" })
  bio: string;

  @Column({ comment: "自己的邀请邀请码" })
  slfeCode!: string;

  @Column({ comment: "上级邀请码" })
  inviteCode: string;

  @Column({comment:"RequestKey"})
  requestKey:string;

    //年龄
    @Column({ comment: "年龄" })
    age: number;
  
    //性别
    @Column({ comment: "性别" })
    gender: number;
    
    //出生日期
    @Column({ comment: "出生日期" })
    birth: string;

  followers : bigint
  likes     : bigint
  replys    : bigint


}
