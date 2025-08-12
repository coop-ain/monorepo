import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnouncementCard } from './announcement-card';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { IAnnouncementLight } from '@shared/src/lib/interfaces/announcement/announcement-light.interface';
import { AnnouncementStatus, AnnouncementTag } from '@shared/src';
import { provideHttpClient } from '@angular/common/http';
import { UtilsService } from '../../../../core/services/utils.service';

describe('AnnouncementCard', () => {
  let component: AnnouncementCard;
  let fixture: ComponentFixture<AnnouncementCard>;
  let utilsService: jest.Mocked<UtilsService>;

  const mockAnnouncement: IAnnouncementLight = {
    owner: {
      id: 'ownerId',
      displayName: 'testUser',
      description: 'description',
      isStreamer: false,
    },
    id: 'announcementId',
    title: 'announcementTitle',
    nbWantedPlayers: 3,
    sessionDate: Date.now() / 1000,
    status: AnnouncementStatus.OPEN,
    tags: [AnnouncementTag.CASUAL],
    nbParticipants: 2,
    gameName: 'Elden Ring',
  };

  beforeEach(async () => {
    const utilsServiceMock = { translate: jest.fn().mockReturnValue('translated') };

    await TestBed.configureTestingModule({
      imports: [AnnouncementCard, TranslateModule.forRoot()],
      providers: [
        MessageService,
        provideHttpClient(),
        { provide: UtilsService, useValue: utilsServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnouncementCard);
    fixture.componentRef.setInput('announcement', mockAnnouncement);
    component = fixture.componentInstance;
    utilsService = TestBed.inject(UtilsService) as jest.Mocked<UtilsService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get status class', () => {
    const result = component.getStatusClass();
    expect(result).toBe('status-open');
  });

  it('should get status text', () => {
    component.getStatusText();
    expect(utilsService.translate).toHaveBeenCalledWith('announcement.card.status.open');
  });

  it('should calculate progress percentage', () => {
    const result = component.getProgressPercentage();
    expect(result).toBeCloseTo(66.67, 2);
  });

  it('should calculate progress percentage with max 100', () => {
    fixture.componentRef.setInput('announcement', { ...mockAnnouncement, nbParticipants: 5 });
    const result = component.getProgressPercentage();
    expect(result).toBe(100);
  });

  it('should get overflow count', () => {
    fixture.componentRef.setInput('announcement', {
      ...mockAnnouncement,
      tags: Array(8).fill(AnnouncementTag.CASUAL),
    });
    const result = component.getOverflowCount();
    expect(result).toBeGreaterThan(0);
  });

  it('should toggle detail visibility', () => {
    expect(component.showDetail()).toBe(false);
    component.openDetail();
    expect(component.showDetail()).toBe(true);
  });

  it('should handle detail visibility change', () => {
    component.onDetailVisibleChange(true);
    expect(component.showDetail()).toBe(true);
  });

  it('should get date time attribute', () => {
    const result = component.getDateTimeAttribute();
    expect(result).toBe(new Date(mockAnnouncement.sessionDate * 1000).toISOString());
  });
});
