import { commify } from "ethers/lib/utils";
import { Table, Column, Model, Unique, Index, DataType, BelongsTo, AfterFind } from "sequelize-typescript";
import AccountInfo from "./accountInfo.model";
import Comment from "./comment.model";

@Table({
  tableName: "token_info",
  underscored: true,
  indexes: [{ name: "index_address", fields: ["address"], unique: true }],
  comment: "tokenInfo",
})
export default class TokenInfo extends Model<TokenInfo> {

  @Column({ primaryKey: true, autoIncrement: true, type: DataType.BIGINT, comment: "自增id" })
  id: bigint;

  @Column({ comment: "代币全称" })
  name: string;

  @Column({ comment: "代币简称" })
  symbol: string;

  @Column({ comment: "代币发布者" })
  dev: string;

  @Column({ comment: "token address" })
  address: string;

  @Column({ comment: "token 状态: 0:正常  1:屏蔽" })
  status: number;

  @Column({ comment: "代币简介" })
  description: string;

  @Column({ comment: "代币图片" })
  image: string;

  @Column({ comment: "视频" })
  video: string;

  @Column({ comment: "twitter" })
  twitter: string;

  @Column({ comment: "website" })
  website:string;

  @Column({ comment: "youtube" })
  youtube: string;

  @Column({ comment: "telegram" })
  telegram: string;

  @Column({ comment: "created hash" })
  createHash: string;

  @Column({ comment: "上交易所状态:0:未上交易所，1:上交易所" })
  onlineStatus: number;

  @Column({ comment: "交易对地址" })
  tokenPair: string;

  @Column({ comment: "山丘之王： 0:不是,1:最新山丘之王,2:历史山丘之王" })
  kingStatus: number;

  @Column({ comment: 'king Of Mountain Time' })
  kingOfMountainTime: Date

  @Column({ comment: "储备量0" })
  reserve0: bigint;

  @Column({ comment: "储备量1" })
  reserve1: bigint;

  @Column({ comment: "市值" })
  marketCap: number;

  @Column({ comment: "当前价格" })
  tokenPrice: number;

  @BelongsTo(() => AccountInfo, { foreignKey: 'dev', targetKey: 'address' })
  accountInfo: AccountInfo;

  @BelongsTo(() => Comment, { foreignKey: 'address', targetKey: 'token' })
  comments: Comment[];
 
  @Column({ comment: "持有人数" })
  holderNumber:number;

  @Column({ comment: "持有人数列表" })
  RawData:string;

  commentCount: number;

  balance;

  // 定义 isLive 和 liveId 为虚拟字段，并设置默认值
  isLive: number = 0;


  liveId: number = 0;


  volume:number;

  chart24:any[]

  change24h:number;

  chart7d:any[]

  change7d:number;


  // 钩子：查询后处理，确保返回默认值
  // @AfterFind
  // static setDefaultValues(instance: any) {
  //   // console.log("setDefaultValues",instance)
  //   if (Array.isArray(instance)) {
  //     instance.forEach(item => {
  //       item.dataValues.isLive = item.dataValues.isLive || 0;  // 如果 isLive 为 undefined，则设置默认值 0
  //       item.dataValues.liveId = item.dataValues.liveId || 0;  // 如果 liveId 为 undefined，则设置默认值 1
  //     });
  //   } else if (instance) {
  //     // 只有一个实例
  //     instance.dataValues.isLive = instance.dataValues.isLive || 0;
  //     instance.dataValues.liveId = instance.dataValues.liveId || 0;
  //   } else {
  //     return
  //   }
  // }

  @AfterFind
  static setDefaultValues(instance: any) {
    if (!instance) return;

    if (Array.isArray(instance)) {
      instance.forEach(item => {
        if (!item || !item.dataValues) return;
        item.dataValues.isLive = item.dataValues.isLive ?? 0;  
        item.dataValues.liveId = item.dataValues.liveId ?? 0;  
      });
    } else if (instance.dataValues) {
      instance.dataValues.isLive = instance.dataValues.isLive ?? 0;
      instance.dataValues.liveId = instance.dataValues.liveId ?? 0;
    }
  }


}