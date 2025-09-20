import { commify } from "ethers/lib/utils";
import { Table, Column, Model, Unique, Index, DataType, BelongsTo } from "sequelize-typescript";
import AccountInfo from "./accountInfo.model";
import TokenInfo from "./tokenInfo.model";

@Table({
  tableName: "transaction",
  underscored: true,
  indexes: [{ name: "index_address", fields: ["hash","type"], unique: true }],
  comment: "transaction",
})
export default class Transaction extends Model<Transaction> {

    @Column({ primaryKey: true, autoIncrement: true, type: DataType.BIGINT, comment: "自增id" })
    id: bigint;

    @Column({comment: "内部用户id" })
    accountId: bigint;

    @Column({comment:"token 合约地址"})
    token:string;

    @Column({comment:"交易hash"})
    hash:string;

    @Column({comment:"交易帐户"})
    address:string;

    @Column({comment:'接收用户'})
    to:string;

    @Column({comment:"交易类型:0:买入,1:卖出 2:创建代币,3:上dex,4:代币打赏,5:指令互动"})
    type:number;

    @Column({comment:'交易合法性验证, 0:正常交易,1:机器人交易'})
    witch:number

    @Column({comment:"eth 交易额度"})
    amount:bigint;

    @Column({comment:"token 交易额度"})
    tokenAmount:bigint;

    @Column({comment:"储备量0"})
    reserve0:bigint;

    @Column({comment:"储备量1"})
    reserve1:bigint;

    @Column({comment:"当前价格"})
    tokenPrice:number;

    @Column({comment:''})
    timestamp:number;

    @BelongsTo(() => AccountInfo, { foreignKey: 'address', targetKey: 'address' })
    accountInfo:AccountInfo;

    @BelongsTo(() => AccountInfo, { foreignKey: 'to', targetKey: 'address' })
    toAccountInfo:AccountInfo;

    @BelongsTo(() => TokenInfo, { foreignKey: 'token', targetKey: 'address' })
    tokenInfo:TokenInfo;

    
}