// import { commify } from "ethers/lib/utils";
// import { Table, Column, Model, Unique, Index, DataType, BelongsTo } from "sequelize-typescript";


// @Table({
//   tableName: "k_line",
//   underscored: true,
// //   indexes: [{ name: "index_address", fields: ["token"], unique: true }],
//   comment: "KLine",
// })
// export default class KLine extends Model<KLine> {

//     @Column({ primaryKey: true, autoIncrement: true, type: DataType.BIGINT, comment: "自增id" })
//     id: bigint;

//     @Column({ comment: "token" })
//     token: string;

//     @Column({ comment: "交易手续费" })
//     fees: bigint;

//     @Column({ comment: "交易量" })
//     volume:bigint;

//     @Column({comment:'token 数量'})
//     tokenVolume:bigint;

//     @Column({comment:'eth交易数量'})
//     ethVolume:bigint;

//     @Column({comment:'交易价格'})
//     price:number;

//     @Column({comment:'交易时间戳'})
//     timestamp:number;

// }