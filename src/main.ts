import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import config from "./Config";
import { TransformInterceptor } from "./Common/Response/TransformInterceptor";


import { Logger, ValidationPipe } from '@nestjs/common';
import { Swagger } from "./swagger/SwaggerConfigure";
import basicAuth from 'express-basic-auth'; // 引入 express-basic-auth


async function bootstrap() {
  const logger = new Logger("bootstrap");
  const app = await NestFactory.create(AppModule, { cors: true });
  app.useGlobalPipes(new ValidationPipe({
    transform: true, // 自动转换输入数据类型
    whitelist: true, // 移除未定义的属性
    forbidNonWhitelisted: true, // 如果未定义的属性被传递，抛出错误
  }));

  app.use('/docs',
    basicAuth({
      users: { admin: 'password' }, // 用户名:密码
      challenge: true, // 启用 Basic Auth 弹窗
    }),
  );

  //配置swagger
  Swagger(app);
  app.setGlobalPrefix("/api");
  app.useGlobalInterceptors(new TransformInterceptor());
  await app.listen(config.serverPort);
  app.getMicroservices();
  logger.log(`server start success,linten port: ${config.serverPort}`);
}

bootstrap();

