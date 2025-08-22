// IMPORTANT: Make sure to import `sentry.init.ts` at the top of your file.
import './shared/infrastructure/monitoring/sentry/sentry.init';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { JwtCookieAuthGuard } from './shared/infrastructure/http/guards/jwt-cookie-auth.guard';
import { GlobalExceptionFilter } from './shared/infrastructure/fillers/global-exception.filter';
import { corsConfig } from './shared/infrastructure/config/cors.config';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  console.log('🔧 Setting up WebSocket adapter...');
  app.useWebSocketAdapter(new IoAdapter(app));
  console.log('✅ WebSocket adapter configured');
  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);

  app.use(cookieParser());

  app.useGlobalGuards(app.get(JwtCookieAuthGuard));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  // Configuration Swagger
  const config = new DocumentBuilder()
    .setTitle('Coopain API')
    .setDescription('API documentation for Coopain')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Sécurité
  app.use(helmet());

  app.useGlobalFilters(new GlobalExceptionFilter());

  // CORS - autorise le frontend selon l'environnement
  app.enableCors({
    ...corsConfig,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 200,
  });

  // Route de health check
  app.use('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  Logger.log(`🚀 Application is running on: http://localhost:${port}/${globalPrefix}`);
}

void bootstrap();
