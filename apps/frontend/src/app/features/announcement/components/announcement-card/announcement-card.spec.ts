import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnouncementCard } from './announcement-card';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { IAnnouncementLight } from '@shared/src/lib/interfaces/announcement/announcement-light.interface';
import { AnnouncementStatus, AnnouncementTag } from '@shared/src';
import { provideHttpClient } from '@angular/common/http';

describe('AnnouncementCard', () => {
  let component: AnnouncementCard;
  let fixture: ComponentFixture<AnnouncementCard>;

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
    await TestBed.configureTestingModule({
      imports: [AnnouncementCard, TranslateModule.forRoot()],
      providers: [MessageService, provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnouncementCard);
    fixture.componentRef.setInput('announcement', mockAnnouncement);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
