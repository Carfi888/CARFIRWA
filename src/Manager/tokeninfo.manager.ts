import { Injectable, Logger } from "@nestjs/common";
import { group } from "console";
import { ethers } from "ethers";
import { DECIMAL, Op, Sequelize, UnknownConstraintError, where } from "sequelize";
import { BASE_URL, COMMAND_ABI, CREATE_TOKEN_URI, CREATED_TOKEN, CREATED_TOKEN_ABI, HOT, InitialPrice, LAUNCHED_TOKEN, ONDEX_ABI, REWARD_ABI, SWAP_ABI, SWAP_TOKEN, UNI_SWAP_ABI } from "../Common/Constant";
import { CreateTokenRequest } from "../Common/ReqRspParam/TokenInfoRequest/CreateTokenRequest";
import { SearchCoinRequest } from "../Common/ReqRspParam/TokenInfoRequest/SearchCoinRequest";
import { UpdateTokenAddressRequest } from "../Common/ReqRspParam/TokenInfoRequest/UpdateTokenAddressRequest";
import { CommonUtils } from "../Common/Utils/CommonUtils";
import Config from "../Config";
import AccountInfo from "../Model/accountInfo.model";
import Comment from "../Model/comment.model";
import TokenInfo from "../Model/tokenInfo.model";
import Transaction from "../Model/transaction.model";
import { getReserves } from "../Service/contract/CARFIIMeMeToken.service";
import MessageNotification from "../Model/messageNotification.model";
import { cachedDataVersionTag } from "v8";
import axios from 'axios';

@Injectable()
export class TokenInfoManager {

    logger = new Logger(TokenInfoManager.name);
    constructor() { }
    async createToken(token: CreateTokenRequest) {
        const tokenInfo = await TokenInfo.findOne({ where: { createHash: token.createHash } });
        if (tokenInfo) throw Error("token already exists");
        return await TokenInfo.create({
            name: token.name,
            symbol: token.symbol,
            dev: token.owner,
            description: token.description,
            image: token.image,
            video:token.video,
            twitter: token.twitter,
            youtube: token.youtube,
            telegram: token.telegram,
            createHash: token.createHash
        });
    }

    async searchTokenByAddress(body: SearchCoinRequest) {
        // body.disable = 2 查询条件里加上 status =1 或者等于2
        let before = await await TokenInfo.findOne({where: { address: body.contract, status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 },attributes: {exclude: ['RawData'],  }})
        if(!before)return null;
        let data = await TokenInfo.findOne({ where: { address: body.contract, status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 },attributes: {exclude: ['RawData'],  }, include: [{ model: AccountInfo, attributes: ["id", "address", "username", "avatar"] },{ model: Comment, attributes: [[Sequelize.fn('COUNT', Sequelize.col("comments.id")), 'commentCount']] }] })
        if (data) {
            const result = (await CommonUtils.getBatchLiveByContract(data)).data;
            for (let index = 0; index < result.length; index++) {
                const t = result[index];
                if (data.address.toUpperCase() == t.contract.toUpperCase()) {
                    data.setDataValue('liveId', t.liveId)
                    data.setDataValue('isLive', t.isLive)
                }
            }
        }
        return data
    }

    async searchTokenAll(body: SearchCoinRequest,by) {
        const OFFSET = (body.pageNumber - 1) * body.pageSize
        const LIMIT = parseInt(body.pageSize.toString())
        let before = await await TokenInfo.findOne({where: { address: { [Op.ne]: '' }, status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0}})
        if(!before)return null;
        const count = await TokenInfo.count({ where: { status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 } });
        let kingBefore = await TokenInfo.findOne({ where: { kingStatus: 1, status: body.disable === 2 ? { [Op.or]: [0, 1] } : 0 }});
        let king = null;
        if(kingBefore){
            king = await TokenInfo.findOne({ where: { kingStatus: 1, status: body.disable === 2 ? { [Op.or]: [0, 1] } : 0 },attributes: {exclude: ['RawData'],  },include: [{ model: AccountInfo, attributes: ["id", "address", "username", "avatar"] },{ model: Comment, attributes: [[Sequelize.fn('COUNT', Sequelize.col("comments.id")), 'commentCount']] }], })
        }
        const data = await TokenInfo.findAll({
            where: { address: { [Op.ne]: '' }, status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 },attributes: {exclude: ['RawData'],  },
            offset: OFFSET, limit: LIMIT, 
            order: [
                [by, 'DESC']
            ],
            include: [{ model: AccountInfo, attributes: ["id", "address", "username", "avatar"] },
            { model: Comment, attributes: [[Sequelize.fn('COUNT', Sequelize.col("comments.id")), 'commentCount']] }
            ], group: ["TokenInfo.id"]
        })
        if (data.length > 0) {
            const result = (await CommonUtils.getBatchLiveByContract(data)).data;
            await Promise.all(data.map(async (token) => {
                for (let index = 0; index < result.length; index++) {
                    const t = result[index];
                    if (token.address.toUpperCase() == t.contract.toUpperCase()) {
                        console.log(t.liveId, t.isLive)
                        token.setDataValue('liveId', t.liveId)
                        token.setDataValue('isLive', t.isLive)
                    }
                }
                // if (body.disable) {
                //     let holderNumber = (await CommonUtils.getTokenHolder(token.address.toUpperCase())).tokenHolders_collection.length;
                //     token.setDataValue('holderNumber', holderNumber)
                // }
            }))
        }
        if (king && data.length > 0) {
            const result = (await CommonUtils.getBatchLiveByContract(data)).data;
            for (let index = 0; index < result.length; index++) {
                const t = result[index];
                if (king.address.toUpperCase() == t.contract.toUpperCase()) {
                    king.setDataValue('liveId', t.liveId)
                    king.setDataValue('isLive', t.isLive)
                }
            }
            // let holderNumber = (await CommonUtils.getTokenHolder(king.address.toUpperCase())).tokenHolders_collection.length;
            // king.setDataValue('holderNumber', holderNumber)
        }
        return { count, data, king };
    }

    async searchTokenByNameOrSymbol(body: SearchCoinRequest) {
        const OFFSET = (body.pageNumber - 1) * body.pageSize
        const LIMIT = parseInt(body.pageSize.toString())
        let before = await await TokenInfo.findOne({where: {[Op.or]: [{ name: { [Op.like]: `%${body.name}%` } }, { symbol: { [Op.like]: `%${body.name}%` } }], status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 }})
        if(!before)return null;
        const count = await TokenInfo.count({ where: { [Op.or]: [{ name: { [Op.like]: `%${body.name}%` } }, { symbol: { [Op.like]: `%${body.name}%` } }], status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 } });

        const data = await TokenInfo.findAll({
            where: { address: { [Op.ne]: '' }, status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0, [Op.or]: [{ name: { [Op.like]: `%${body.name}%` } }, { symbol: { [Op.like]: `%${body.name}%` } }] },attributes: {exclude: ['RawData'],  },
            include: [{ model: AccountInfo, attributes: ["id", "address", "username", "avatar"] },
            { model: Comment, attributes: [[Sequelize.fn('COUNT', Sequelize.col("comments.id")), 'commentCount']] }
            ], group: ["TokenInfo.id"],
            offset: OFFSET, limit: LIMIT, order: [['createdAt', 'DESC']]
        })
        if (data.length > 0) {
            const result = (await CommonUtils.getBatchLiveByContract(data)).data;
            await Promise.all(data.map(async (token) => {
                for (let index = 0; index < result.length; index++) {
                    const t = result[index];
                    if (token.address.toUpperCase() == t.contract.toUpperCase()) {
                        console.log(t.liveId, t.isLive)
                        token.setDataValue('liveId', t.liveId)
                        token.setDataValue('isLive', t.isLive)
                    }
                }
                // if (body.disable) {
                //     let holderNumber = (await CommonUtils.getTokenHolder(token.address.toUpperCase())).tokenHolders_collection.length;
                //     token.setDataValue('holderNumber', holderNumber)
                // }

            }))
        }
        return { count, data };
    }

    async searchTokenByOnlineStatus(body: SearchCoinRequest) {
        const OFFSET = (body.pageNumber - 1) * body.pageSize
        const LIMIT = parseInt(body.pageSize.toString())

        const whereCondition: any = {
            address: { [Op.ne]: '' },
            onlineStatus: body.onlineStatus,
            status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0
        };
        if (body.dev) {
            whereCondition.dev = body.dev
        }
        const count = await TokenInfo.count({ where: whereCondition })
        const data = await TokenInfo.findAll({
            where: whereCondition,attributes: {exclude: ['RawData'],  }, include: [{ model: AccountInfo, attributes: ["id", "address", "username", "avatar"] },
            { model: Comment, attributes: [[Sequelize.fn('COUNT', Sequelize.col("comments.id")), 'commentCount']] }
            ], group: ["TokenInfo.id"], offset: OFFSET, limit: LIMIT, order: [['createdAt', 'DESC']]
        })

        if (data.length != 0) {
            const result = (await CommonUtils.getBatchLiveByContract(data));
            await Promise.all(data.map(async (token) => {
                for (let index = 0; index < result.length; index++) {
                    const t = result[index];
                    if (token.address.toUpperCase() == t.contract.toUpperCase()) {
                        console.log(t.liveId, t.isLive)
                        token.setDataValue('liveId', t.liveId)
                        token.setDataValue('isLive', t.isLive)
                    }
                }
                // if (body.disable) {
                //     let holderNumber = (await CommonUtils.getTokenHolder(token.address.toUpperCase())).tokenHolders_collection.length;
                //     token.setDataValue('holderNumber', holderNumber)
                // }

            }))
        }
        return { count, data };
    }

    async tokenInfo(address: string) {
        return await TokenInfo.findOne({ where: { address: address, status: 0 } });
    }

    async banner() {
        return await Transaction.findAll({ where: { type: { [Op.in]: [0, 1, 4, 5] } }, order: [['createdAt', 'DESC']], limit: 15, include: [{ model: AccountInfo, as: 'accountInfo', attributes: ["id", "address", "username", "avatar"] }, { model: AccountInfo, as: 'toAccountInfo', attributes: ["id", "address", "username", "avatar"] }, { model: TokenInfo, attributes: ["name", "symbol", "address", "dev", "image"] }] })
    }

    async updateTokenAddress(updateBody: UpdateTokenAddressRequest) {
        const tokenInfo = await TokenInfo.findOne({ where: { dev: updateBody.owner, createHash: updateBody.createHash } })
        if (!tokenInfo) throw Error("Token does not exist");
        const result = await TokenInfo.update({ address: updateBody.address }, { where: { dev: updateBody.owner, createHash: updateBody.createHash } });
        return result[0] == 1 ? true : false;
    }

    async updateTokenAddressByEvent(event: any) {
        CommonUtils.logInfo(`创建token: ${JSON.stringify(event)}`);
        const iface = new ethers.utils.Interface(CREATED_TOKEN_ABI);
        const parsedLog = await iface.parseLog({
            topics: event.topics,
            data: event.data,
        });
        let creator = parsedLog.args.creater,
            token = parsedLog.args.token
        let [reserve0, reserve1] = await getReserves(token);
        reserve0 = ethers.BigNumber.from(reserve0);
        reserve1 = ethers.BigNumber.from(reserve1);
        const tokenPrice = reserve0 / reserve1;
        const marketCap = tokenPrice * Config.CARFIIMeMeTokenTotalSupply;
        let hash = event.transactionHash
        CommonUtils.logInfo(`更新详情: token:${token} - reserve0:${reserve0} - reserve1:${reserve1} - tokenPrice:${tokenPrice} - marketCap:${marketCap} - hash:${hash}`);
        try {
            await TokenInfo.update({ address: token, reserve0: reserve0.toBigInt(), reserve1: reserve1.toBigInt(), tokenPrice: tokenPrice, marketCap: marketCap }, { where: { createHash: hash } });
            await Transaction.create({ token, hash, address: creator, tokenPrice: InitialPrice, reserve0, reserve1, type: 2, timestamp: event.timestamp, amount: BigInt('0'), tokenAmount: BigInt('0') })
            //发送增加积分请求
            let tokenInfo = await TokenInfo.findOne({where:{address:token}})
            if(tokenInfo){
                let accountInfo = await AccountInfo.findOne({where:{address:tokenInfo.dev}})
                let params ={
                    coinAvatar:tokenInfo.image,
                    coinName:tokenInfo.name,
                    symbol:tokenInfo.symbol,
                    contract:tokenInfo.address,
                    pumpId:tokenInfo.id,
                    wallet:tokenInfo.dev,
                }
                let headers={ 'Content-Type': 'application/json' ,'CARFIi-auth-token': 'Bearer ' + accountInfo.requestKey}
                let URI = BASE_URL+CREATE_TOKEN_URI;
                const queryString = new URLSearchParams(params as any).toString();
                this.logger.log('请求地址：'+URI+"请求参数：",queryString)
                const response = await axios.post(URI+'?'+queryString, null, {headers: headers});
                this.logger.log('积分请求结束')
            }
        } catch (error) {
            console.log(error)
        }
    }

    async saveInternalTransaction(event: any) {
        CommonUtils.logInfo(`交易 -- hash: ${event.transactionHash}`);
        const tx = await Transaction.findOne({ where: { hash: event.transactionHash } })
        if (tx) return;
        const iface = new ethers.utils.Interface(SWAP_ABI);
        // 解析事件数据
        const parsedLog = await iface.parseLog({
            topics: event.topics,
            data: event.data,
        });

        let address = parsedLog.args.sender,                // 索引参数：sender
            token = parsedLog.args.token,
            amount0In = parsedLog.args.amount0In,             // 非索引参数：amount0In
            amount1In = parsedLog.args.amount1In,             // 非索引参数：amount1In
            amount0Out = parsedLog.args.amount0Out,            // 非索引参数：amount0Out
            amount1Out = parsedLog.args.amount1Out,            // 非索引参数：amount1Out
            to = parsedLog.args.to,                    // 索引参数：to
            hash = event.transactionHash
        let accountId: bigint = BigInt(0);
        let account = await AccountInfo.findOne({ where: { address: address } })
        if (account) accountId = account.id;
        const type = amount0In > 0 ? 0 : 1;
        const amount = amount0In > 0 ? amount0In : amount0Out;
        const tokenAmount = amount1In > 0 ? amount1In : amount1Out;
        let [reserve0, reserve1] = await getReserves(token);
        reserve0 = ethers.BigNumber.from(reserve0);
        reserve1 = ethers.BigNumber.from(reserve1);

        const tokenPrice = reserve0 / reserve1;
        reserve0 = reserve0.toBigInt();
        reserve1 = reserve1.toBigInt();
        const marketCap = tokenPrice * Config.CARFIIMeMeTokenTotalSupply;
        //更新山丘之王 储备量0 >= 7
        const poolAmount: any = ethers.utils.formatEther(reserve0);
        let kingOfMountainTime = new Date
        if (poolAmount >= HOT) {
            // 先把当前最新的山丘之王更改为历史山丘之王
            await TokenInfo.update({ kingStatus: 2 }, { where: { kingStatus: 1 } })
            // 更新最新的山丘之王
            await TokenInfo.update({ kingStatus: 1, kingOfMountainTime }, { where: { address: token } })
        }
        await TokenInfo.update({ reserve0, reserve1, tokenPrice, marketCap }, { where: { address: token } })
        await Transaction.create({ hash, token, accountId, address, type, amount, tokenAmount, tokenPrice, reserve0, reserve1, timestamp: event.timestamp })
        //发送累积积分请求
        let tokenInfo = await TokenInfo.findOne({where:{address:token}})
        if(tokenInfo){
            let accountInfo = await AccountInfo.findOne({where:{address:address}})
            if (accountInfo){
                let params = {
                    coinNum:tokenAmount,
                    coinValue:amount,
                    contract:token,
                    transHash:hash,
                    wallet:address,
                }
                let headers={ 'Content-Type': 'application/json' ,'CARFIi-auth-token': 'Bearer ' + accountInfo.requestKey}
                let URI = BASE_URL+SWAP_TOKEN;
                const queryString = new URLSearchParams(params as any).toString();
                this.logger.log('请求地址：'+URI+"请求参数：",queryString)
                const response = await axios.post(URI+'?'+queryString, null, {headers: headers});
                this.logger.log('积分请求结束')
            }
        }
    }

    async updateOnDexStatus(event) {
        CommonUtils.logInfo(`上dex交易所 ${event.topics}`)
        const iface = await new ethers.utils.Interface(ONDEX_ABI);
        const parsedLog = await iface.parseLog({
            topics: event.topics,
            data: event.data,
        });

        let token = parsedLog.args.token,
            tokenPair = parsedLog.args.tokenPair,
            hash = event.transactionHash

        await TokenInfo.update({ tokenPair, onlineStatus: 1 }, { where: { address: token } })
        await Transaction.create({ hash, token, type: 3 })
        //发送累积积分请求
        let tokenInfo = await TokenInfo.findOne({where:{address:token}})
        if(tokenInfo){
            let accountInfo = await AccountInfo.findOne({where:{address:tokenInfo.dev}})
            let params = {
                coinAvatar:tokenInfo.image,
                coinName:tokenInfo.name,
                contract:tokenInfo.address,
                pumpId:tokenInfo.id,
                symbol:tokenInfo.symbol,
                wallet:tokenInfo.dev,
            }
            let headers={ 'Content-Type': 'application/json' ,'CARFIi-auth-token': 'Bearer ' + accountInfo.requestKey}
            let URI = BASE_URL+LAUNCHED_TOKEN;
            const queryString = new URLSearchParams(params as any).toString();
            this.logger.log('请求地址：'+URI+"请求参数：",queryString)
            const response = await axios.post(URI+'?'+queryString, null, {headers: headers});
            this.logger.log('积分请求结束')
        }
    }

    async reward(event) {
        this.logger.log('同步链上打赏数据开始', JSON.stringify(event))
        const iface = await new ethers.utils.Interface(REWARD_ABI);
        const parseLog = await iface.parseLog({
            topics: event.topics,
            data: event.data,
        });
        let token = parseLog.args.token,
            from = parseLog.args._from,
            to = parseLog.args._to,
            type_ = parseLog.args._type,
            amount = parseLog.args._amount.toBigInt(),
            hash = event.transactionHash,
            index = parseLog.args._index.toBigInt();
        let sender = BigInt(0);
        let receiver = BigInt(0);
        let senderInfo = await AccountInfo.findOne({ where: { address: from } })
        if (senderInfo) {
            sender = senderInfo.id;
        }
        let receiverInfo = await AccountInfo.findOne({ where: { address: to } })
        if (receiverInfo) {
            receiver = receiverInfo.id;
        }
        let type: number = 4;

        console.log('parse log: from:', from, ' - to:', to, ' - token:', token, ' - type:', type_, ' - amount:', amount, ' - index:', index);
        await MessageNotification.create({
            sender: sender,
            receiver: receiver,
            token: token,
            type: type,
            amount: amount,
            index: index,
        })
        await Transaction.create({
            accountId: sender,
            address: from,
            to: to,
            token: token,
            hash: hash,
            type: 4,
            tokenAmount: amount
        })
        this.logger.log('同步链上打赏数据结束')
    }

    async command(event) {
        this.logger.log('同步指令互动开始:', JSON.stringify(event))
        const iface = await new ethers.utils.Interface(COMMAND_ABI);
        const parseLog = await iface.parseLog({
            topics: event.topics,
            data: event.data
        })
        //address indexed _from,address indexed _to,address indexed _token,uint256 _amount,uint256 _index,uint256 _commandType
        let from = parseLog.args._from,
            to = parseLog.args._to,
            token = parseLog.args._token,
            amount = parseLog.args._amount,
            index = parseLog.args._index,
            hash = event.transactionHash,
            commandType = parseLog.args._commandType;

        console.log('parse log: from:', from, ' - to:', to, ' - token:', token, ' - commandType:', commandType, ' - amount:', amount, ' - index:', index);
        this.logger.log('同步指令互动结束')

        let sender = BigInt(0);
        let receiver = BigInt(0);
        const senderInfo = await AccountInfo.findOne({ where: { address: from } });
        if (senderInfo) {
            sender = senderInfo.id;
        }
        const receiverInfo = await AccountInfo.findOne({ where: { address: to } });
        if (receiverInfo) {
            receiver = receiverInfo.id;
        }

        await MessageNotification.create({
            sender: sender,
            receiver: receiver,
            token: token,
            amount: amount,
            index: index
        })

        await Transaction.create({
            accountId: sender,
            address: from,
            to: to,
            token: token,
            hash: hash,
            type: 5,
            amount: amount
        })
    }

    async saveSubgraphTxs(data) {
        CommonUtils.logInfo(`saveSubgraphTxs ${JSON.stringify(data)}`)
        const subgraphTxs = data.transactions;
        for (let i = 0; i < subgraphTxs.length; i++) {
            const subgraphTx = subgraphTxs[i];
            console.log("subgraphTx:", JSON.stringify(subgraphTx))
            let pair = subgraphTxs[i].pair,
                from = subgraphTxs[i].from,
                to = subgraphTxs[i].to,
                amount0In = subgraphTxs[i].amount0In,
                amount0Out = subgraphTxs[i].amount0Out,
                amount1In = subgraphTxs[i].amount1In,
                amount1Out = subgraphTxs[i].amount1Out,
                hash = subgraphTxs[i].hash,
                tokenPrice = subgraphTxs[i].price,
                timestamp = subgraphTxs[i].timestamp,
                address = subgraphTxs[i].sender;

                let type = (amount0In > 0 && amount1Out > 0) ? 0 :  // 0 = 买入 Token (ETH → Token)
                (amount1In > 0 && amount0Out > 0) ? 1 : -1;  // 1 = 卖出 Token (Token → ETH)

            let accountId = BigInt(0);
            let receiver = BigInt(0);
            let senderInfo = await AccountInfo.findOne({ where: { address: address } })
            if (senderInfo) {
                accountId = senderInfo.id;
            }
            let receiverInfo = await AccountInfo.findOne({ where: { address: to } })
            if (receiverInfo) {
                receiver = receiverInfo.id;
            }
            let amount = amount0In != 0 ? amount0In : amount0Out;  // 买入时 ETH 变化量，卖出时 Token 变化量
            let tokenAmount = amount1In != 0 ? amount1In: amount1Out;   // 买入时 Token 变化量，卖出时 ETH 变化量

            let tokenInfo = await TokenInfo.findOne({ where: { tokenPair: pair } });
            let token = tokenInfo!.address;
            await Transaction.create({
                hash,
                token,
                accountId,
                address,
                type,
                amount,
                tokenAmount,
                tokenPrice,
                timestamp
            })
        }


    }

    async createList(body: SearchCoinRequest) {
        const OFFSET = (body.pageNumber - 1) * body.pageSize
        const LIMIT = parseInt(body.pageSize.toString())
        const count = await TokenInfo.count({ where: { dev: body.dev, status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 } });
        let data = await TokenInfo.findAll({ where: { dev: body.dev, status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 },attributes: {exclude: ['RawData'],  }, include: { model: AccountInfo, attributes: ["id", "address", "username", "avatar"] }, limit: LIMIT, offset: OFFSET });

        if (data.length > 0) {
            const result = (await CommonUtils.getBatchLiveByContract(data)).data;
            await Promise.all(data.map(async (token) => {
                for (let index = 0; index < result.length; index++) {
                    const t = result[index];
                    if ((token.address || "").toUpperCase() == (t.contract || "").toUpperCase()) {
                        console.log(t.liveId, t.isLive)
                        token.setDataValue('liveId', t.liveId)
                        token.setDataValue('isLive', t.isLive)
                    }
                }
                // if (body.disable) {
                //     let holderNumber = (await CommonUtils.getTokenHolder(token.address.toUpperCase())).tokenHolders_collection.length;
                //     token.setDataValue('holderNumber', holderNumber)
                // }

            }))
            /* await data.forEach(token => {
                for (let index = 0; index < result.length; index++) {
                    const t = result[index];
                    if (token.address.toUpperCase() == t.contract.toUpperCase()) {
                        console.log(t.liveId, t.isLive)
                        token.setDataValue('liveId', t.liveId)
                        token.setDataValue('isLive', t.isLive)
                    }
                }
            }) */
        }
        return { count, data };
    }


    async byLive(body:SearchCoinRequest){
        let liveToken = (await CommonUtils.getLiveToken())!.data;
        if (liveToken.length == 0){return {data:null,king:null,count:0}}
        const contractArray = liveToken.map(item => item.contract);
        const OFFSET = (body.pageNumber - 1) * body.pageSize
        const LIMIT = parseInt(body.pageSize.toString())
        // const count = await TokenInfo.count({ where: {  address: { [Op.in]: contractArray }, status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 } });
        const king = await TokenInfo.findOne({ where: { kingStatus: 1, status: body.disable === 2 ? { [Op.or]: [0, 1] } : 0 },attributes: {exclude: ['RawData'],  },include: [{ model: AccountInfo, attributes: ["id", "address", "username", "avatar"] },{ model: Comment, attributes: [[Sequelize.fn('COUNT', Sequelize.col("comments.id")), 'commentCount']] }], })

        const data = await TokenInfo.findAll({
            where: { address: { [Op.in]: contractArray }, status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 },attributes: {exclude: ['RawData'],  },
            offset: OFFSET, limit: LIMIT, 
            order: [
                ['createdAt', 'DESC']  // 其他代币按原本的排序
            ],
            include: [{ model: AccountInfo, attributes: ["id", "address", "username", "avatar"] },
            { model: Comment, attributes: [[Sequelize.fn('COUNT', Sequelize.col("comments.id")), 'commentCount']] }
            ], group: ["TokenInfo.id"]
        })
        if (data.length > 0) {
            const result = (await CommonUtils.getBatchLiveByContract(data)).data;
            await Promise.all(data.map(async (token) => {
                for (let index = 0; index < result.length; index++) {
                    const t = result[index];
                    if (token.address.toUpperCase() == t.contract.toUpperCase()) {
                        console.log(t.liveId, t.isLive)
                        token.setDataValue('liveId', t.liveId)
                        token.setDataValue('isLive', t.isLive)
                    }
                }
                // if (body.disable) {
                //     let holderNumber = (await CommonUtils.getTokenHolder(token.address.toUpperCase())).tokenHolders_collection.length;
                //     token.setDataValue('holderNumber', holderNumber)
                // }
            }))
        }
        if (king && data.length > 0) {
            const result = (await CommonUtils.getBatchLiveByContract(data)).data;
            for (let index = 0; index < result.length; index++) {
                const t = result[index];
                if (king.address.toUpperCase() == t.contract.toUpperCase()) {
                    king.setDataValue('liveId', t.liveId)
                    king.setDataValue('isLive', t.isLive)
                }
            }
            // let holderNumber = (await CommonUtils.getTokenHolder(king.address.toUpperCase())).tokenHolders_collection.length;
            // king.setDataValue('holderNumber', holderNumber)
        }
        return { count:liveToken.length, data, king };
    }

    async byTradingVolume(body:SearchCoinRequest){
        const OFFSET = (body.pageNumber - 1) * body.pageSize
        const LIMIT = parseInt(body.pageSize.toString())
        const count = await TokenInfo.count({ where: { status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 } });
        const king = await TokenInfo.findOne({ where: { kingStatus: 1, status: body.disable === 2 ? { [Op.or]: [0, 1] } : 0 },attributes: {exclude: ['RawData'],  },include: [{ model: AccountInfo, attributes: ["id", "address", "username", "avatar"] },{ model: Comment, attributes: [[Sequelize.fn('COUNT', Sequelize.col("comments.id")), 'commentCount']] }], })
        const data = await TokenInfo.findAll({
            where: { address: { [Op.ne]: '' }, status: body.disable == 2 ? { [Op.or]: [0, 1] } : 0 },attributes: {exclude: ['RawData'],  },
            offset: OFFSET, limit: LIMIT, 
            order: [
                [Sequelize.literal(`(SELECT SUM(amount) FROM transaction WHERE transaction.token = TokenInfo.address)`), 'DESC'], 
            ],
            include: [{ model: AccountInfo, attributes: ["id", "address", "username", "avatar"] },
            { model: Comment, attributes: [[Sequelize.fn('COUNT', Sequelize.col("comments.id")), 'commentCount']] }
            ], group: ["TokenInfo.id"]
        })
        
        if (data.length > 0) {
            const result = (await CommonUtils.getBatchLiveByContract(data)).data;
            await Promise.all(data.map(async (token) => {
                for (let index = 0; index < result.length; index++) {
                    const t = result[index];
                    if (token.address.toUpperCase() == t.contract.toUpperCase()) {
                        console.log(t.liveId, t.isLive)
                        token.setDataValue('liveId', t.liveId)
                        token.setDataValue('isLive', t.isLive)
                    }
                }
                // if (body.disable) {
                //     let holderNumber = (await CommonUtils.getTokenHolder(token.address.toUpperCase())).tokenHolders_collection.length;
                //     token.setDataValue('holderNumber', holderNumber)
                // }
            }))
        }
        if (king && data.length > 0) {
            const result = (await CommonUtils.getBatchLiveByContract(data)).data;
            for (let index = 0; index < result.length; index++) {
                const t = result[index];
                if (king.address.toUpperCase() == t.contract.toUpperCase()) {
                    king.setDataValue('liveId', t.liveId)
                    king.setDataValue('isLive', t.isLive)
                }
            }
            // let holderNumber = (await CommonUtils.getTokenHolder(king.address.toUpperCase())).tokenHolders_collection.length;
            // king.setDataValue('holderNumber', holderNumber)
        }
        return { count, data, king };
    }

    async getNumberOfTopSpotsAndNumberOfTopSpotsComparedWithLastWeek() {
        // 获取当前日期
        const currentDate = new Date();
        // 获取本周（自然周）开始和结束时间
        const currentWeekStart = new Date(currentDate);
        const currentDayOfWeek = currentDate.getDay();
        const diffToMonday = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1; // 如果是周日，需要减去 6 天
        currentWeekStart.setDate(currentDate.getDate() - diffToMonday);  // 设置为本周的周一
        currentWeekStart.setHours(0, 0, 0, 0);

        const currentWeekEnd = new Date(currentWeekStart);
        currentWeekEnd.setDate(currentWeekStart.getDate() + 6);  // 设置为本周的周日
        currentWeekEnd.setHours(23, 59, 59, 999);

        // 获取上周（自然周）开始和结束时间
        const lastWeekStart = new Date(currentWeekStart);
        lastWeekStart.setDate(currentWeekStart.getDate() - 7);  // 上周的周一
        lastWeekStart.setHours(0, 0, 0, 0);

        const lastWeekEnd = new Date(lastWeekStart);
        lastWeekEnd.setDate(lastWeekStart.getDate() + 6);  // 上周的周日
        lastWeekEnd.setHours(23, 59, 59, 999);
        let total = await TokenInfo.count({ where: { kingStatus: { [Op.or]: [1, 2], }, } })

        // 1. 查询本周新增的记录数量
        const currentWeekNewCount = await TokenInfo.count({ where: { createdAt: { [Op.gte]: currentWeekStart, [Op.lte]: currentWeekEnd, }, kingStatus: { [Op.or]: [1, 2], } }, });
        // 2. 查询上周新增的记录数量
        const lastWeekNewCount = await TokenInfo.count({ where: { createdAt: { [Op.gte]: lastWeekStart, [Op.lte]: lastWeekEnd, }, kingStatus: { [Op.or]: [1, 2], } }, });
        // 3. 计算同比增长比率
        const growthRate = lastWeekNewCount > 0 ? ((currentWeekNewCount - lastWeekNewCount) / lastWeekNewCount) * 100 : 0;
        return [total, growthRate, currentWeekNewCount, lastWeekNewCount];

    }

    async getNumberOfListedOnUniswapNumberOfListedOnUniswapComparedWithLastWeekRate() {
        // 获取当前日期
        const currentDate = new Date();
        // 获取本周（自然周）开始和结束时间
        const currentWeekStart = new Date(currentDate);
        const currentDayOfWeek = currentDate.getDay();
        const diffToMonday = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1; // 如果是周日，需要减去 6 天
        currentWeekStart.setDate(currentDate.getDate() - diffToMonday);  // 设置为本周的周一
        currentWeekStart.setHours(0, 0, 0, 0);

        const currentWeekEnd = new Date(currentWeekStart);
        currentWeekEnd.setDate(currentWeekStart.getDate() + 6);  // 设置为本周的周日
        currentWeekEnd.setHours(23, 59, 59, 999);

        // 获取上周（自然周）开始和结束时间
        const lastWeekStart = new Date(currentWeekStart);
        lastWeekStart.setDate(currentWeekStart.getDate() - 7);  // 上周的周一
        lastWeekStart.setHours(0, 0, 0, 0);

        const lastWeekEnd = new Date(lastWeekStart);
        lastWeekEnd.setDate(lastWeekStart.getDate() + 6);  // 上周的周日
        lastWeekEnd.setHours(23, 59, 59, 999);

        let total = await TokenInfo.count({ where: { onlineStatus: 1 } });
        // 1. 查询本周新增的记录数量
        const currentWeekNewCount = await TokenInfo.count({ where: { createdAt: { [Op.gte]: currentWeekStart, [Op.lte]: currentWeekEnd, }, onlineStatus: 1 }, });
        // 2. 查询上周新增的记录数量
        const lastWeekNewCount = await TokenInfo.count({ where: { createdAt: { [Op.gte]: lastWeekStart, [Op.lte]: lastWeekEnd, }, onlineStatus: 1 }, });
        // 3. 计算同比增长比率
        const growthRate = lastWeekNewCount > 0 ? ((currentWeekNewCount - lastWeekNewCount) / lastWeekNewCount) * 100 : 0;

        return [total, growthRate, currentWeekNewCount, lastWeekNewCount]
    }

    async getTotalMarketValueOfThePlatformTotalMarketValueOfThePlatformComparedWithLastWeekRate() {
        // 获取当前日期
        const currentDate = new Date();
        // 获取本周（自然周）开始和结束时间
        const currentWeekStart = new Date(currentDate);
        const currentDayOfWeek = currentDate.getDay();
        const diffToMonday = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1; // 如果是周日，需要减去 6 天
        currentWeekStart.setDate(currentDate.getDate() - diffToMonday);  // 设置为本周的周一
        currentWeekStart.setHours(0, 0, 0, 0);

        const currentWeekEnd = new Date(currentWeekStart);
        currentWeekEnd.setDate(currentWeekStart.getDate() + 6);  // 设置为本周的周日
        currentWeekEnd.setHours(23, 59, 59, 999);

        // 获取上周（自然周）开始和结束时间
        const lastWeekStart = new Date(currentWeekStart);
        lastWeekStart.setDate(currentWeekStart.getDate() - 7);  // 上周的周一
        lastWeekStart.setHours(0, 0, 0, 0);

        const lastWeekEnd = new Date(lastWeekStart);
        lastWeekEnd.setDate(lastWeekStart.getDate() + 6);  // 上周的周日
        lastWeekEnd.setHours(23, 59, 59, 999);

        let total = await TokenInfo.sum("marketCap");
        // 1. 查询本周新增的记录数量
        const currentWeekNewCount = await TokenInfo.sum('marketCap', { where: { createdAt: { [Op.gte]: currentWeekStart, [Op.lte]: currentWeekEnd, } }, });
        // 2. 查询上周新增的记录数量
        const lastWeekNewCount = await TokenInfo.sum('marketCap', { where: { createdAt: { [Op.gte]: lastWeekStart, [Op.lte]: lastWeekEnd, } }, });
        // 3. 计算同比增长比率
        const growthRate = lastWeekNewCount > 0 ? ((currentWeekNewCount - lastWeekNewCount) / lastWeekNewCount) * 100 : 0;

        return [total, growthRate, currentWeekNewCount, lastWeekNewCount]
    }


}