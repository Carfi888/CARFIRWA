import { Injectable, NestInterceptor, ExecutionContext, CallHandler, UnauthorizedException, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { SECRETKEY } from '../Common/Constant';
import AccountInfo from '../Model/accountInfo.model';
const jwt = require('jsonwebtoken'); // 使用 JSON Web Token 库

@Injectable()
export class RequestsTokenInterceptor implements NestInterceptor {

  logger = new Logger(RequestsTokenInterceptor.name);
  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const method = request.method; // 获取请求方法
    const authHeader = request.headers['token'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Invalid or missing token');
    }

    // 模拟解析 Token 的逻辑
    const token = authHeader.split(' ')[1];

    try {
      const decode = jwt.verify(token, SECRETKEY); // 自动验证 `exp` 是否过期
      const account = await AccountInfo.findOne({where:{requestKey:token},attributes:['id','username','address','avatar']})
      let _owner = request.body.owner;
      if(method == "GET"){
        const { owner } = request.query;
        _owner = owner;
      }
      this.logger.debug(`decode address ${decode.address} input owner address ${_owner}`)
      if(decode.address.toUpperCase() != account.address.toUpperCase() || decode.address.toUpperCase() != _owner.toUpperCase()){
        throw new UnauthorizedException(`token error decode:[${decode.address}] input address:[${_owner}]`);
      }
      request.user = decode.address;
      const accountInfo = await AccountInfo.findOne({where:{address:decode.address}});
      if(!accountInfo){
        throw new UnauthorizedException(`User does not exist decode:[${decode.address}] input address:[${_owner}]`);
      }
      if(accountInfo.requestKey != token){
        throw new UnauthorizedException(`error: Request token has been updated `);
      }
      // console.log(decode);
    }  catch (err) {
      if (err instanceof Error && err.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Token verification failed:', err.message);
      } else if (err instanceof Error) {
        throw new UnauthorizedException('Token verification failed:', err.message);
      } else {
        throw new UnauthorizedException('Unknown error occurred.');
      }
    }
    return next.handle();
  }
}