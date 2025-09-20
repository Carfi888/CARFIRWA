import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

export async function Swagger(app: any){

  const options = new DocumentBuilder()
  .setTitle('ECARFImple API')
  .setDescription('The eCARFImple API description')
  .setVersion('1.0')
  .addTag('eCARFImple')
  .addServer('/api')
  .build();
// 创建Swagger文档
const document = SwaggerModule.createDocument(app, options);
// 设置`/api`路由为Swagger文档及其UI的主页
SwaggerModule.setup('/docs', app, document);
}