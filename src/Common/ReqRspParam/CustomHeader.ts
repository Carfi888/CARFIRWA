import { ApiProperty } from '@nestjs/swagger';

export class CustomHeaderDto {
  @ApiProperty({
    name: 'authorization',
    description: 'Custom header for multiple interfaces',
    required: true,
  })
  'authorization': string;
}