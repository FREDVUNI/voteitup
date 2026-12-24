import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { join } from 'path';
import { AppModule } from './app.module';

const DEFAULT_DEV_ORIGINS = ['http://localhost:3000', 'http://localhost:3001'];

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);

  app.use(
    helmet({
      // Attachments served from /uploads are rendered by the dashboard and
      // landing apps, which run on different ports (different origins) —
      // helmet's same-origin default would block those image loads.
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads' });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const corsOrigin = configService.get<string>('CORS_ORIGIN');
  // Fail safe, not fail open: an unset CORS_ORIGIN in some deployment
  // shouldn't silently reflect every origin back.
  app.enableCors({
    origin: corsOrigin
      ? corsOrigin.split(',').map((o) => o.trim())
      : DEFAULT_DEV_ORIGINS,
  });

  const port = configService.get<string>('PORT') ?? 4000;
  await app.listen(port);
}
bootstrap();
