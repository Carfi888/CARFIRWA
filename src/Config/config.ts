let Web3 = require("web3");
import { ethers } from "ethers";
import { Network, Alchemy } from "alchemy-sdk";

const settings = {
  apiKey: "dcfgUkuMQfZxYTAs7phCG8Z479RKoigi", // Replace with your Alchemy API key
  network: Network.ETH_MAINNET, // Set the network to the appropriate chain
};


const providerEndPointConst = "https:/a.alchemy.com/v2/OertyAD0Z_Vf1hmD4lH8ObPYk0VVdl67"; 
const ethersProviderConst = new ethers.providers.JsonRpcProvider(providerEndPointConst);
const web3ProviderConst = new Web3.providers.HttpProvider(providerEndPointConst);

export default {
  providerEndPoint: providerEndPointConst,
  ethersProvider: ethersProviderConst,
  web3Provider: web3ProviderConst,
  web3Obj: new Web3(web3ProviderConst),
  alchemy : new Alchemy(settings),

  db: {
    port: 3306,
    database: "CARFII",
    host: "152.**.175.171",
    user: "CARFIISBSC",
    password: "s****w.snk345",
    charset: "UTF8MB4_GENERAL_CI",
    connectTimeout: 10000,
    connectionLimit: 100,
  },

  serverPort: 3344,
  autoCreateTable: true, //自动建表
  logSql: false, //打印sql日志
  
  task: {
    syncEventStartBlock: 18453406,
    UpdateOnlineAndMarketCron:"*/15 * * * *",   //5分钟执行一次
    UpdateOnlineTx:"*/1 * * * *",   //1分钟执行一次
    updateModifyRecordStatus:"*/1 * * * *", //
    updateHolderNumber:"0 */1 * * *",
    updateTokenHoldersList:"0 */1 * * *"

  },
  CARFIIMeMeTokenTotalSupply:1000000000,
  h24:50,
  d7:347,
};
