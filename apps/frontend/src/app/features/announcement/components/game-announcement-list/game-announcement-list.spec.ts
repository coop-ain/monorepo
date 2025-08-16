import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameAnnouncementList } from './game-announcement-list';
import { provideHttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { IAnnouncementFilters } from '@shared/src';

describe('GameAnnouncementList', () => {
  let component: GameAnnouncementList;
  let fixture: ComponentFixture<GameAnnouncementList>;
  let mockedFilters: IAnnouncementFilters;
  const gameId = '1';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameAnnouncementList, TranslateModule.forRoot()],
      providers: [provideHttpClient(), MessageService],
    }).compileComponents();

    mockedFilters = {
      limit: 20,
      offset: 0,
      tags: [],
      statuses: [],
      search: '',
      sortBy: 'sessionDate',
      sortDirection: 'asc',
    };

    fixture = TestBed.createComponent(GameAnnouncementList);
    fixture.componentRef.setInput('filters', mockedFilters);
    fixture.componentRef.setInput('gameId', gameId);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
