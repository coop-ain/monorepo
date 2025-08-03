import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  protected readonly languageService = inject(LanguageService);
  @Input() public isSidebarVisible = true;

  public menuItems = [
    { label: 'nav.myAnnouncements', icon: 'pi pi-list', routerLink: '/my-announcements' },
    { label: 'nav.library', icon: 'pi pi-heart', routerLink: '/favorites' },
  ];
}
