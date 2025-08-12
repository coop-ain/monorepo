import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameAnnouncementList } from './game-announcement-list';
import { provideHttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';

describe('GameAnnouncementList', () => {
  let component: GameAnnouncementList;
  let fixture: ComponentFixture<GameAnnouncementList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameAnnouncementList, TranslateModule.forRoot()],
      providers: [provideHttpClient(), MessageService],
    }).compileComponents();

    fixture = TestBed.createComponent(GameAnnouncementList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
