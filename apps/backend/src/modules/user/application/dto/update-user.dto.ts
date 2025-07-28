import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({ example: "Yo tout le monde c'est Squeezie" })
  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MaxLength(255, {
    message: 'Description must be less than 255 characters long',
  })
  description?: string;

  @ApiProperty({ example: 'true' })
  @IsBoolean()
  @IsNotEmpty({ message: 'Is streamer is required' })
  @IsOptional()
  isStreamer?: boolean;
}
