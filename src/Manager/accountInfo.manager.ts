import { Injectable } from "@nestjs/common";
import AccountInfo from "../Model/accountInfo.model";
import { SignatureRequest } from "../Common/ReqRspParam/AccountRequest/SignatureRequest";
import { MessageRequest } from "../Common/ReqRspParam/MessageRequest/MessageReqeust";
import MessageNotification from "../Model/messageNotification.model";
import { GetFollowerRequest } from "../Common/ReqRspParam/FollowerRequest/GetFollowerRequest";
import Follower from "../Model/follower.model";
import { Op, Sequelize } from "sequelize";
import { VerifySignature } from "../Common/ReqRspParam/AccountRequest/VerifySignature";
import TokenInfo from "../Model/tokenInfo.model";


@Injectable()
export class AccountInfoManager {

  constructor() { }

  async requireIdIsExist(address: string) {
    let accountRow = await AccountInfo.findOne({ where: { address: address } });
    if (!accountRow) return false;
    return true;
  }

  async register(body: SignatureRequest) {
    return await AccountInfo.create({ address: body.address })
  }

  async getRequestKey(body: SignatureRequest) {
    return await AccountInfo.findOne({ where: { address: body.address }, attributes: ["requestKey"] })
  }


  async userInfo(body: string) {
    return await AccountInfo.findOne({ where: { address: body }, attributes: ['id', 'username', 'address', 'avatar'] })
  }

  async updateRequestKey(requestKey: string, address: string) {
    return await AccountInfo.update({ requestKey: requestKey }, { where: { address: address } })
  }

  async modifyAvatar(imagePath: string, address: string) {
    return await AccountInfo.update({ avatar: imagePath }, { where: { address: address } })
  }

  async notification(body: MessageRequest) {
    const OFFSET = (body.pageNumber - 1) * body.pageSize
    const LIMIT = parseInt(body.pageSize.toString())
    const account = await AccountInfo.findOne({ where: { address: body.owner } })
    if (account) {
      if (body.type == null) {
        const count = await MessageNotification.count({ where: { receiver: account.id } })
        const notification = await MessageNotification.findAll({ where: { receiver: account.id }, offset: OFFSET, limit: LIMIT, order: [['createdAt', 'DESC']], include: [{ model: AccountInfo, attributes: ['username', 'address', 'avatar'] }, { model: TokenInfo, attributes: ['name', 'symbol', 'dev', 'address', 'image'] }] })
        return { count, notification }
      } else {
        const count = await MessageNotification.count({ where: { receiver: account.id, type: body.type } })
        const notification = await MessageNotification.findAll({ where: { receiver: account.id, type: body.type }, offset: OFFSET, limit: LIMIT, order: [['createdAt', 'DESC']], include: [{ model: AccountInfo, attributes: ['username', 'address', 'avatar'] }, { model: TokenInfo, attributes: ['name', 'symbol', 'dev', 'address', 'image'] }] })
        return { count, notification }
      }

    }
    return null;
  }

  async followers(body: GetFollowerRequest) {
    const OFFSET = (body.pageNumber - 1) * body.pageSize
    const LIMIT = parseInt(body.pageSize.toString())
    const account = await AccountInfo.findOne({ where: { address: body.owner } })
    if (account) {
      // 查询关注我的人
      const followers = await Follower.findAll({
        where: { followerUserId: account.id },
        include: [
          {
            model: AccountInfo,
            as: 'user',
            attributes: ["id", 'username', 'address', 'avatar'],
          },
        ],
        attributes: ['createdAt'],
      });

      // 查询被我关注的
      const followings = await Follower.findAll({
        where: { userId: account.id },
        include: [
          {
            model: AccountInfo,
            as: 'followerUser', // 使用别名
            attributes: ["id", 'username', 'address', 'avatar'],
          },
        ],
        attributes: ['createdAt'],
      });

      // 查询互关者
      const mutualFollows = await Follower.findAll({
        attributes: [
          'user_id',
          'follower_user_id',
        ],
        where: {
          userId: 17, // 当前用户 ID
        },
        include: [
          {
            model: Follower,
            as: 'reverseFollower',
            required: true,
            where: Sequelize.and(
              { user_id: Sequelize.col('reverseFollower.follower_user_id') },
              { follower_user_id: Sequelize.col('reverseFollower.user_id') },
            ),
          },
        ],
        group: ['user_id', 'follower_user_id'], // 使用 GROUP BY 来去重
      });

      // 合并所有数据
      const allRelations = [
        ...followers.map(f => ({
          type: 'follower',
          user: f.get('user'),
          createdAt: f.getDataValue('createdAt'),
        })),
        ...followings.map(f => ({
          type: 'following',
          user: f.get('followerUser'),
          createdAt: f.getDataValue('createdAt'),
        })),
        ...mutualFollows.map(f => ({
          type: 'mutual',
          user: f.get('user'),
          createdAt: f.getDataValue('createdAt'),
        })),
      ];

      // 按时间排序
      allRelations.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      // 实现分页
      const total = allRelations.length; // 总数据量
      const paginatedData = allRelations.slice((OFFSET - 1) * LIMIT, OFFSET * LIMIT);

      // 返回结果
      return {
        total,
        data: mutualFollows,
      };

    }
    return null;
  }

  

  async permissions(address: string) {
    const tokens = await TokenInfo.findAll({ where: { dev: address, onlineStatus: { [Op.eq]: 1 } } })
    console.log(tokens)
    return tokens && tokens.length > 0;
  }

}


