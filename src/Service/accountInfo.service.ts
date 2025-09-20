import { Injectable } from "@nestjs/common";
import { AccountInfoManager } from "../Manager/accountInfo.manager";
import { SignatureRequest } from "../Common/ReqRspParam/AccountRequest/SignatureRequest";
import { MessageRequest } from "../Common/ReqRspParam/MessageRequest/MessageReqeust";
import { GetFollowerRequest } from "../Common/ReqRspParam/FollowerRequest/GetFollowerRequest";
import { VerifySignature } from "../Common/ReqRspParam/AccountRequest/VerifySignature";
import { ModifyAccountInfo } from "../Common/ReqRspParam/AccountRequest/ModifyAccountInfo";
import AccountInfo from "../Model/accountInfo.model";
import ModifyRecord from "../Model/modifyRecord.model";
import { Op } from "sequelize";

@Injectable()
export class AccountInfoService {
  constructor(private readonly accountInfoManager: AccountInfoManager) { }

  async requireIdIsExist(address: string) {
    return await this.accountInfoManager.requireIdIsExist(address)
  }

  async register(body: SignatureRequest) {
    return await this.accountInfoManager.register(body);
  }

  async getRequestKey(body: SignatureRequest) {
    return await this.accountInfoManager.getRequestKey(body);
  }

  async userInfo(body: any) {
    return await this.accountInfoManager.userInfo(body);
  }

  async updateRequestKey(requestKey: string, address: string) {
    return await this.accountInfoManager.updateRequestKey(requestKey, address);
  }

  async modifyAvatar(imagePath: string, address: string) {
    return await this.accountInfoManager.modifyAvatar(imagePath, address);
  }

  async notification(body: MessageRequest) {
    return this.accountInfoManager.notification(body);
  }

  async followers(body: GetFollowerRequest) {

    return this.accountInfoManager.followers(body);
  }

  async permissions(address: string) {
    return this.accountInfoManager.permissions(address);
  }

  async modifyAccountInfoFreeze(userId) {
    const modifyRecord = await ModifyRecord.findOne({ where: { userId, hash: 'free' } });
    if (modifyRecord) {
      return false;
    } else {
      return true;
    }
  }

  async modifyAccountInfo(body: ModifyAccountInfo) {
    // 只修改个人介绍不收费
    const account = await AccountInfo.findOne({ where: { id: body.userId, birth: body.birth, gender: body.gender, username: body.username } });
    if (account && body.hash == 'free') {
      return await AccountInfo.update({ bio: body.bio }, { where: { id: body.userId } })
    }
    const modifyRecord = await ModifyRecord.findOne({ where: { hash: { [Op.eq]: 'free' }, userId: body.userId } });
    if (modifyRecord) {
      return await ModifyRecord.create({ userId: body.userId, username: body.username, avatar: body.avatar, bio: body.bio, hash: body.hash, birth: body.birth, gender: body.gender })
    } else {
      await ModifyRecord.create({ userId: body.userId, username: body.username, avatar: body.avatar, bio: body.bio, hash: body.hash, birth: body.birth, gender: body.gender, status: 1 })
      return await AccountInfo.update({ username: body.username, avatar: body.avatar, bio: body.bio, birth: body.birth, gender: body.gender }, { where: { id: body.userId } })
    }
  }
}
