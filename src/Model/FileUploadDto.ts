import { ApiProperty } from '@nestjs/swagger';

export class FileUploadDto {
  @ApiProperty({ type: 'string', format: 'binary', description: '文件' })
  file: any; // 必须指定为 `any`，否则 Swagger 无法正确解析文件字段
}