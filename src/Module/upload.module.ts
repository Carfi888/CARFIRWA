import { Module } from '@nestjs/common';
import { UploadController } from '../Controller/upload.controller';

@Module({
  controllers: [UploadController], // ✅ 正确：控制器应该在这里
})
export class UploadModule {}