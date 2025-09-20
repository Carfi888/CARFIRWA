import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import ContractUtils from "../../Common/Utils/ContractUtils";
import Config from "../../Config";
import TokenInfo from "../../Model/tokenInfo.model";
import contractArtifact from "../contract/artifacts/UniswapV2Pair.json"
import { ethers } from "ethers";
import { CommonUtils } from "../../Common/Utils/CommonUtils";
import { Op } from "sequelize";
import axios from 'axios';
import ModifyRecord from "../../Model/modifyRecord.model";
import AccountInfo from "../../Model/accountInfo.model";

@Injectable()
export class OnlineTokenPriceAndMacket {

    logger = new Logger(OnlineTokenPriceAndMacket.name);
    constructor() {
        // this.handle() 
    }


    @Cron(Config.task.UpdateOnlineAndMarketCron)
    async handle() {
        // 更新swap token储备量
        const tokenList = await TokenInfo.findAll({ where: { onlineStatus: 1 } })
        tokenList.forEach(async (token) => {
            try {
                const tokenPair: any = ContractUtils.getEthersContract(contractArtifact, token.tokenPair);
                let [reserve0, reserve1, _] = await tokenPair.getReserves();
                let token0_ = await tokenPair.token0();
                if (token0_ !== Config.WETH) {
                    [reserve0, reserve1] = [reserve1, reserve0];
                }
                reserve0 = ethers.BigNumber.from(reserve0);
                reserve1 = ethers.BigNumber.from(reserve1);
                let tokenPrice = reserve0 / reserve1
                const marketCap = tokenPrice * Config.CARFIIMeMeTokenTotalSupply;
                await TokenInfo.update({reserve0,reserve1,tokenPrice,marketCap},{where:{tokenPair:token.tokenPair}})
            } catch (err) {
                this.logger.error(err)
            }
        })
    }

    @Cron(Config.task.updateHolderNumber)
    async updateHolderNumber() {
        const tokens = await TokenInfo.findAll({ where: { status: 0 , address: { [Op.ne]: "" }} });
        const batchSize = 50;  // 每次查询 50 个
        const sleepTime = 60000; // 每次查询后等待 1 秒

        for (let i = 0; i < tokens.length; i += batchSize) {
            const batch = tokens.slice(i, i + batchSize); // 获取 50 个 token
            // 批量查询 50 个 token 的持有人数量
            const addresses = batch.map(token => token.address?.toUpperCase()).filter(address => address);
            const response = await CommonUtils.getTokenHolder(addresses);
            // this.logger.log(response)
            // 遍历查询结果并更新数据库
            for (const token of batch) {
                const holderNumber = (response.erc20Tokens || []).find(t => t.id?.toUpperCase() === token.address.toUpperCase())?.holderCount || 0;
                await TokenInfo.update({ holderNumber }, { where: { address: token.address } });
            }
            // 休眠 1 秒，避免 API 速率限制
            await new Promise(resolve => setTimeout(resolve, sleepTime));
        }
       
    }
    
    @Cron(Config.task.updateTokenHoldersList)    
    async updateTokenHoldersList(){
      this.logger.log('更新代币持有人列表')
        let URL = Config.tokenHolderListUrl
        const tokens = await TokenInfo.findAll({ where: { status: 0 , address: { [Op.ne]: "" }} });
        try {
            for (let index = 0; index < tokens.length; index++) {
                let token = tokens[index]
                URL = URL.replace('ADDRESS',token.address)
                const response = await axios.get(URL, {
                    headers: {
                      Authorization: 'Bearer eyJhbGciOiJLTVNFUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3ODAxMDU2MTQsImp0aSI6IjQ5YWEyN2RlLTljYzMtNDM3ZS1iZWViLTI3ZmU1Y2Y2ZmE5NCIsImlhdCI6MTc0NDEwNTYxNCwiaXNzIjoiZGZ1c2UuaW8iLCJzdWIiOiIwaGFtYWJiMzZlNjM3MzJiMDkwMDMiLCJ2IjoxLCJha2kiOiI2ZjhkM2VhOWZmMzkwZTkyNGI4ZjJiYTRjMzdiZTIyNzFkY2FlZTgyYjQwNWJkYTdhZGEzZTE4ZGFhMjk2OTBiIiwidWlkIjoiMGhhbWFiYjM2ZTYzNzMyYjA5MDAzIn0.DA1ZJdS23EwpbjVCbLpnU4wI6FCt5yGEV0-ClpGR4ZgcUKMW-fSUpyTbupsvouDPfIMIBLy42J6jJ-M9hpEiCg',
                      'Content-Type': 'application/json',
                    },
                  });
                  console.log('状态码:', response.status);
                  console.log('返回数据:', response.data);
                  await TokenInfo.update({RawData:JSON.stringify(response.data)},{where:{address:token.address}})
                  this.sleep(1000)
            }
            this.logger.log('更新代币持有人列表结束')
          } catch (error) {
            if (axios.isAxiosError(error)) {
              console.error('请求出错:', error.message);
              if (error.response) {
                console.error('错误响应:', error.response.status, error.response.data);
              }
            } else {
              console.error('未知错误:', error);
            }
          }
    }

    @Cron(Config.task.updateModifyRecordStatus)
    async updateModifyRecordStatus() {
        const modifyRecord = await ModifyRecord.findAll({ where: { status: 0 ,hash: { [Op.ne]: 'free' ,[Op.not]: null}} });
        for (let i = 0; i < modifyRecord.length; i++) {
            if (modifyRecord[i].hash != null) {
                // this.logger.log('更新用户信息修改状态', modifyRecord[i].hash,'  length:',modifyRecord[i].hash.length)
                if(modifyRecord[i].hash.length !=66) continue;
                this.logger.log('更新用户信息修改状态', modifyRecord[i].hash)
                const receipt = await Config.web3Obj.eth.getTransactionReceipt(modifyRecord[i].hash);
                try{
                    if (receipt && receipt.blockNumber) {
                        await ModifyRecord.update({ status: 1 }, { where: { id: modifyRecord[i].id } });
                        await AccountInfo.update({ 
                            username:modifyRecord[i].username,
                            avatar:modifyRecord[i].avatar,
                            age:modifyRecord[i].age,
                            bio:modifyRecord[i].bio,
                            birth:modifyRecord[i].birth,
                            gender:modifyRecord[i].gender
                        }, 
                            { where: { id: modifyRecord[i].userId } });
                            await this.sleep(1000)
                        }
                }catch (e) {
                    this.logger.error(e)
                }
            }
        }
    }

     sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
}