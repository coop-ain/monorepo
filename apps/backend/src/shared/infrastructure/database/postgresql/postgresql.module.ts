import { Module } from '@nestjs/common';
import { PrismaClient } from './prisma/generated/prisma/client';

@Module({
  providers: [PrismaClient],
  exports: [PrismaClient],
})
export class PostgresqlModule {}
