import config from "../Config";

/* TELEGRAM BOT TOKEN */
export const TELEGRAM_BOT_TOKEN_BACK = "";

export const SIGNATURE_MESSAGE = "Register CARFIIS Signature Date:";
export const SECRETKEY         = "CARFII";
// export const InitialPrice = 0.0000000025; //ETHchmod
export const InitialPrice = 0.0000000125; //BSC
// export const HOT = 7; //ETH
export const HOT = 35; //BSC

export const LAUNCHED_TOKEN = "/pump/launchedToken";
export const SWAP_TOKEN = "/pump/swapToken";

export const CREATED_TOKEN = config.web3Obj.utils.sha3("TokenCreated(address,address,uint256,uint256)");
export const CREATED_TOKEN_ABI = ["event TokenCreated(address indexed creater,address indexed token,uint256 preOrderValue,uint256 preOrderTokenOut)"]

export const ONDEX = config.web3Obj.utils.sha3("OnDex(address,address,address)");
export const ONDEX_ABI = ["event OnDex(address indexed token,address indexed from,address indexed tokenPair)"]

export const SWAP = config.web3Obj.utils.sha3("Swap(address,address,uint256,uint256,uint256,uint256,address)");
export const SWAP_ABI = ["event Swap(address indexed sender,address indexed token, uint256 amount0In, uint256 amount1In, uint256 amount0Out, uint256 amount1Out, address indexed to)"];

export const UNI_SWAP = config.web3Obj.utils.sha3("Swap(address,uint,uint,uint,uint,address)")
export const UNI_SWAP_ABI = ["event Swap( address indexed sender, uint amount0In, uint amount1In,uint amount0Out,uint amount1Out,address indexed to)"];

export const REWARD = config.web3Obj.utils.sha3("PlayingReward(address,address,address,uint8,uint256,uint256)")
export const REWARD_ABI = ["event PlayingReward(address indexed token,address indexed _from, address indexed _to, uint8 _type, uint256 _amount, uint256 _index)"];

export const COMMAND = config.web3Obj.utils.sha3("CommandEvent(address,address,address,uint256,uint256,uint256)")
export const COMMAND_ABI = ["event CommandEvent(address indexed _from, address indexed _to, address indexed _token, uint256 _amount, uint256 _index, uint256 _commandType)"];
  
