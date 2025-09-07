import { TestBed } from '@angular/core/testing';
import { DateFormatPipe } from './date-format.pipe';
import { UtilsService } from '../services/utils.service';

describe('DateFormatPipe', () => {
  let pipe: DateFormatPipe;
  let utilsService: jest.Mocked<UtilsService>;

  beforeEach(() => {
    const utilsMock = {
      translate: jest.fn(),
    } as unknown as jest.Mocked<UtilsService>;

    TestBed.configureTestingModule({
      providers: [DateFormatPipe, { provide: UtilsService, useValue: utilsMock }],
    });

    utilsService = TestBed.inject(UtilsService) as jest.Mocked<UtilsService>;
    pipe = TestBed.inject(DateFormatPipe);
  });

  it('should create', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return empty string for null or undefined', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });

  it('should return "Dans Xmin" for dates less than 1 hour in the future', () => {
    const fixedNow = 1700000000000;
    jest.spyOn(Date, 'now').mockReturnValue(fixedNow);

    utilsService.translate.mockReturnValue('Dans 30min');

    const futureDate = Math.floor((fixedNow + 30 * 60 * 1000) / 1000);

    const result = pipe.transform(futureDate);

    expect(utilsService.translate).toHaveBeenCalledWith('announcement.card.time.in', {
      minutes: expect.any(String),
    });
    expect(result).toBe('Dans 30min');

    jest.restoreAllMocks();
  });

  it('should return time only for today dates', () => {
    const fixedNow = new Date();
    fixedNow.setHours(15, 35, 0, 0);
    jest.spyOn(Date, 'now').mockReturnValue(fixedNow.getTime());

    utilsService.translate.mockReturnValue("Aujourd'hui à 15:30");

    const today = new Date(fixedNow);
    today.setHours(15, 30, 0, 0);
    const todayTimestamp = Math.floor(today.getTime() / 1000);

    const result = pipe.transform(todayTimestamp);

    expect(utilsService.translate).toHaveBeenCalledWith('announcement.card.time.today', {
      time: expect.any(String),
    });
    expect(result).toBe("Aujourd'hui à 15:30");

    jest.restoreAllMocks();
  });

  it('should return date and time for other dates', () => {
    utilsService.translate.mockReturnValue('25 déc à 15:30');

    // Date dans le futur
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    futureDate.setHours(15, 30, 0, 0);
    const futureDateTimestamp = Math.floor(futureDate.getTime() / 1000);

    const result = pipe.transform(futureDateTimestamp);

    expect(utilsService.translate).toHaveBeenCalledWith('announcement.card.time.date', {
      date: expect.any(String),
      time: expect.any(String),
    });
    expect(result).toBe('25 déc à 15:30');
  });

  it('should handle edge case with 0 timestamp', () => {
    expect(pipe.transform(0)).toBe('');
  });

  it('should handle very old dates', () => {
    utilsService.translate.mockReturnValue('1 janv 1970 à 01:00');

    // Date très ancienne
    const oldTimestamp = 86400; // 2 janvier 1970

    const result = pipe.transform(oldTimestamp);

    expect(utilsService.translate).toHaveBeenCalledWith(
      'announcement.card.time.date',
      expect.any(Object)
    );
    expect(result).toBe('1 janv 1970 à 01:00');
  });

  it('should correctly calculate minutes for future dates within an hour', () => {
    const fixedNow = 1690000000000;
    jest.spyOn(Date, 'now').mockReturnValue(fixedNow);

    utilsService.translate.mockImplementation((key, params) => {
      if (key === 'announcement.card.time.in') {
        return `Dans ${params?.['minutes']}min`;
      }
      return '';
    });

    const fifteenMinutesFromNow = Math.floor((fixedNow + 15 * 60 * 1000) / 1000);

    const result = pipe.transform(fifteenMinutesFromNow);

    expect(utilsService.translate).toHaveBeenCalledWith('announcement.card.time.in', {
      minutes: '15',
    });
    expect(result).toBe('Dans 15min');

    jest.restoreAllMocks();
  });
});
