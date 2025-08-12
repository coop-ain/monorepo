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

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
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
  const allowedOrigins = [];

  if (process.env.NODE_ENV === 'development') {
    allowedOrigins.push('http://localhost:4200'); // FRONTEND DEV
  } else if (process.env.NODE_ENV === 'test') {
    allowedOrigins.push('http://localhost:4444'); // FRONTEND TEST
  } else if (process.env.NODE_ENV === 'production') {
    allowedOrigins.push(
      'https://app-7ddf04af-2de4-494c-99fb-183f33394e67.cleverapps.io', // PRODUCTION
      'https://coopain.sirika.me' // PRODUCTION ALIAS
    );
  }

  app.enableCors({
    origin: allowedOrigins,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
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
