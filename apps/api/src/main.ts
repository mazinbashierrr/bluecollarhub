import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  // Create the NestJS application instance
  const app = await NestFactory.create(AppModule);

  // Enable Cross-Origin Resource Sharing (CORS)
  // This allows your frontend to make requests to this API
  app.enableCors();

  // Set up global validation pipe
  // This automatically validates all incoming requests against DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,           // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error if unknown properties are sent
      transform: true,            // Automatically transform payloads to DTO instances
    }),
  );

  // Add 'api' prefix to all routes
  // So /users becomes /api/users
  app.setGlobalPrefix('api');

  // Get port from environment variable or use 3001 as default
  const port = process.env.PORT || 3001;
  
  // Start the server
  await app.listen(port);

  console.log(`API is running on: http://localhost:${port}/api`);
}

// Start the application
bootstrap();
