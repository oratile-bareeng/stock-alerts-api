import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // Serve static files from the client directory
  // In development, serve from src/client, in production from dist/client
  const clientPath = process.env.NODE_ENV === 'production'
    ? join(__dirname, 'client')
    : join(process.cwd(), 'src/client');
  
  app.useStaticAssets(clientPath, {
    prefix: '/client/',
  });
  
  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`\nApplication is running on: http://localhost:${port}`);
  console.log(`\nStock Alerts Demo:`);
  console.log(`   → Simple Test Client: http://localhost:${port}/client/test-client-simple.html`);
  console.log(`   → Original Test Client: http://localhost:${port}/client/test-client.html`);
  console.log(`   → Full App: http://localhost:${port}/client/stock-alerts-app.html`);
  console.log(`\nDocumentation: See DEMO.md for detailed instructions\n`);
}
bootstrap();
