import { NestFactory } from '@nestjs/core';
import { RequestMethod } from '@nestjs/common';
import { AppModule} from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    
  });
  app.setGlobalPrefix('api', {
    exclude: [{ path: '/', method: RequestMethod.GET }],
  });
  app.enableCors({
    origin: [
      process.env.FRONTEND_URL ?? 'http://localhost:5173',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ],
  });
  await app.listen(process.env.PORT ?? 4002);
}
await bootstrap();
