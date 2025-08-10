import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameAnnouncementList } from './game-announcement-list';

describe('GameAnnouncementList', () => {
  let component: GameAnnouncementList;
  let fixture: ComponentFixture<GameAnnouncementList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameAnnouncementList],
    }).compileComponents();

    fixture = TestBed.createComponent(GameAnnouncementList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
