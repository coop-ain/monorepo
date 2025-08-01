import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let app: TestingModule;

  beforeAll(async () => {
    app = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();
  });

  it('should return "Hello, this is a test endpoint!"', () => {
    const appController = app.get<AppController>(AppController);
    expect(appController.getText()).toEqual({ message: 'Hello, this is a test endpoint!' });
  });

  describe('getData', () => {
    it('should return "Hello from API"', () => {
      const appController = app.get<AppController>(AppController);
      expect(appController.getData()).toEqual({ message: 'Hello from API' });
    });
  });
});
