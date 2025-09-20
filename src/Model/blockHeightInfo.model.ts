import { Model, Table, Column, Index } from "sequelize-typescript";

@Table({
  tableName: "block_height_info",
  underscored: true,
  comment: "刷日志的块高信息" 
})
export default class BlockHeightInfo extends Model<BlockHeightInfo> {
  @Column({ primaryKey: true, autoIncrement: true })
  id: number;
  @Index({ name: "index_height" })
  @Column({ allowNull: false, defaultValue: 0 })
  height: number;
}
