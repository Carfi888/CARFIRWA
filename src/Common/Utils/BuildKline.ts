import Transaction from "../../Model/transaction.model";

// 函数：根据价格数据生成 K 线图数据
export function generateKLineData(priceData, interval) {

}

export function convertTimestamp(timestamp) {
    const numericTimestamp = Number(timestamp);
    return Math.floor(numericTimestamp);
}

export function convertToOHLC(rawData: Transaction[], interval: number, quantity: number, status: number, startTime: number, endTime) {
    if (!rawData || rawData.length === 0) {
        return [];
    }

    let ohlcData = [];
    let currentInterval = null;
    let lastClose = null;
    let totalVolume = 0;  // 用于累积每个时间段的交易量


    // 遍历原始数据
    for (let i = 0; i < rawData.length; i++) {
        let data = rawData[i]; // 当前数据
        let timestamp = new Date(data.timestamp * 1000);
        let minutes = timestamp.getMinutes();
        let remainder = minutes % interval;
        timestamp.setMinutes(minutes - remainder);
        timestamp.setSeconds(0);
        timestamp.setMilliseconds(0); // 清除秒和毫秒，按整分钟处理

        // 判断是否需要创建新的时间段
        if (!currentInterval || currentInterval.timestamp !== Math.floor(timestamp.getTime() / 1000)) {
            // 如果当前时间段不为空， 且下一个时间段与当前时间段的间隔超过了设定的时间间隔， 那么插入空的时间段
            while (currentInterval && Math.floor(timestamp.getTime() / 1000) - currentInterval.timestamp > interval * 60) {
                currentInterval = {
                    timestamp: currentInterval.timestamp + interval * 60,
                    open: lastClose,
                    high: lastClose,
                    low: lastClose,
                    close: lastClose,
                    volume: 0, // 该时间段没有交易量
                };
                ohlcData.push(currentInterval);
            }
            const showTimestamp = Math.floor(timestamp.getTime() / 1000);
            currentInterval = {
                timestamp: showTimestamp,
                open: lastClose != null ? lastClose : data.tokenPrice, // 如果 lastClose 为 null, 使用 tokenPrice  平滑曲线，保持上一周期的收盘价
                high: Math.max(lastClose, data.tokenPrice),
                low: lastClose !== null ?  Math.min(lastClose, data.tokenPrice) : data.tokenPrice,
                close: data.tokenPrice, // 最新的放后面
                volume: data.tokenAmount, // 当前时间段的交易量
            };
            ohlcData.push(currentInterval);

        } else {
            // 如果当前数据点在当前时间段内，更新这个时间段的数据
            const currentIntervalVolume = BigInt(currentInterval.volume??0) + BigInt(data.tokenAmount??0)
            currentInterval.high = Math.max(currentInterval.high, data.tokenPrice);
            currentInterval.low = Math.min(currentInterval.low, data.tokenPrice);
            currentInterval.close = data.tokenPrice;
            currentInterval.volume = currentIntervalVolume.toString()     //currentIntervalVolume + intervalVolume;
        }

        lastClose = currentInterval.close;
    }

    // 填补最后一个数据到当前时间的时间段
    let currentTime = Math.floor(new Date().getTime() / 1000);
    while (currentInterval && currentInterval.timestamp + interval * 60 <= currentTime && !status) {
        currentInterval = {
            timestamp: currentInterval.timestamp + interval * 60,
            open: lastClose,
            high: lastClose,
            low: lastClose,
            close: lastClose,
            volume: "0", // 没有交易量数据
        };
        ohlcData.push(currentInterval);
    }

    // 删除ohlcData中的第一条数据

    // 如果 startTime 和 endTime 都不是 0，进行时间范围过滤
    if (startTime != 0 || endTime != 0) {
        ohlcData = ohlcData.filter(interval => {
            return (startTime == 0 || interval.timestamp >= startTime) && (endTime == 0 || interval.timestamp <= endTime);
        });
    }
    // 格式化输出数据，确保值是数字
    let formattedData = ohlcData.map(interval => {
        return [
            new Date(interval.timestamp * 1000).toISOString().split('T')[0],  // 格式化日期为 "YYYY-MM-DD"
            parseFloat(interval.open).toFixed(20),  // 保留 20 位小数
            parseFloat(interval.high).toFixed(20),  // 保留 20 位小数
            parseFloat(interval.low).toFixed(20),   // 保留 20 位小数
            parseFloat(interval.close).toFixed(20), // 保留 20 位小数
            interval.volume,                        // 交易量，保留整数
            interval.timestamp                      // 时间戳
        ];
    });

    return { kline: formattedData.slice(-quantity), count: formattedData.length };
}

/* export function convertToOHLC(rawData: Transaction[], interval: number,quantity:number,status:number) {
    if (!rawData || rawData.length === 0) {
        return [];
    }
    
    let ohlcData = [];
    let currentInterval = null;
    let lastClose = null;

    // 遍历原始数据
    for (let i = 0; i < rawData.length; i++) {
        let data = rawData[i]; // 当前数据
        let timestamp = new Date(data.timestamp * 1000);
        let minutes = timestamp.getMinutes();
        let remainder = minutes % interval;
        timestamp.setMinutes(minutes - remainder);
        timestamp.setSeconds(0);
        timestamp.setMilliseconds(0); // 清除秒和毫秒，按整分钟处理
        
        // 判断是否需要创建新的时间段
        if (!currentInterval || currentInterval.timestamp !== Math.floor(timestamp.getTime() / 1000)) {
            // 如果当前时间段不为空， 且下一个时间段与当前时间段的间隔超过了设定的时间间隔， 那么插入空的时间段
            while (currentInterval && Math.floor(timestamp.getTime() / 1000) - currentInterval.timestamp > interval * 60) {
                currentInterval = {
                    timestamp: currentInterval.timestamp + interval * 60,
                    open: lastClose,
                    high: lastClose,
                    low: lastClose,
                    close: lastClose,
                };
                ohlcData.push(currentInterval);
            }

            const showTimestamp = Math.floor(timestamp.getTime() / 1000);
            currentInterval = {
                timestamp: showTimestamp,
                open: lastClose, // 平滑曲线，保持上一周期的收盘价
                high: Math.max(lastClose, data.tokenPrice),
                low: Math.min(lastClose, data.tokenPrice),
                close: data.tokenPrice, // 最新的放后面
            };
            ohlcData.push(currentInterval);
        } else {
            // 如果当前数据点在当前时间段内，更新这个时间段的数据
            currentInterval.high = Math.max(currentInterval.high, data.tokenPrice);
            currentInterval.low = Math.min(currentInterval.low, data.tokenPrice);
            currentInterval.close = data.tokenPrice;
        }

        lastClose = currentInterval.close;
    }

    // 填补最后一个数据到当前时间的时间段
    let currentTime = Math.floor(new Date().getTime() / 1000);
    while (currentInterval && currentInterval.timestamp + interval * 60 <= currentTime) {
        currentInterval = {
            timestamp: currentInterval.timestamp + interval * 60,
            open: lastClose,
            high: lastClose,
            low: lastClose,
            close: lastClose,
        };
        ohlcData.push(currentInterval);
    }

    // 删除ohlcData中的第一条数据
    ohlcData.shift();

    // 格式化输出数据，确保值是数字
    let formattedData = ohlcData.map(interval => {
        return [
            new Date(interval.timestamp * 1000).toISOString().split('T')[0],  // 格式化日期为 "YYYY-MM-DD"
            parseFloat(interval.open).toFixed(20),  // 保留 20 位小数
            parseFloat(interval.high).toFixed(20),  // 保留 20 位小数
            parseFloat(interval.low).toFixed(20),   // 保留 20 位小数
            parseFloat(interval.close).toFixed(20), // 保留 20 位小数
            0,  // 交易量设为 0
            interval.timestamp  // 时间戳
        ];
    });

    return { kline: formattedData.slice(-quantity), count: formattedData.length };
} */


