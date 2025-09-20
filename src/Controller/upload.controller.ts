import { Controller, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs-extra';
import * as path from 'path';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileUploadDto } from '../Model/FileUploadDto';
import Config from '../Config';


@ApiTags("upload")
@Controller('upload')
export class UploadController {

  @Post('image')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: '上传文件',
    type: FileUploadDto, // 文件上传的 DTO
  })
  @UseInterceptors( FileInterceptor('file', {  
    storage: diskStorage({
        destination: async (req, file, cb) => {
            // 获取当前日期
            // 获取当前日期并格式化为 YYYY-MM-DD
          const date = new Date();
          const folderName = date.toISOString().split('T')[0]; // 格式为 2024-11-24

          // 拼接完整路径
          const folderPath = path.join(Config.imageFilePath, folderName);
  
            try {
              // 确保目录存在（不存在时自动创建）
              await fs.ensureDir(folderPath);
              cb(null, folderPath);
            } catch (err:any) {
              cb(err, null); // 如果创建失败，返回错误
            }
        },    

        filename: (req, file, cb) => {
          // 生成唯一文件名
          const filename: string =
            path.parse(file.originalname).name.replace(/\s/g, '') + '-' + uuidv4();
          const extension: string = path.extname(file.originalname);
          cb(null, `${filename}${extension}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        // 限制文件类型
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|svg+xml|webp|bmp)$/)) {
          return cb(new Error('Unsupported file type'), false);
        }
        cb(null, true);
      },
    }),
  )
  async uploadImage(@UploadedFile() file:Express.Multer.File) {
    if (!file) {
      throw new Error('No file uploaded');
    }
    // 返回文件路径
    const date = new Date();
    const folderName = date.toISOString().split('T')[0]; // 格式为 2024-11-24
    return {
      message: 'File uploaded successfully',
      filePath: `${folderName}/${file.filename}`,
    };
  }
}