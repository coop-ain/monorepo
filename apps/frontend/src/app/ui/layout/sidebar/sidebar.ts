import { Component, inject, Input } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LanguageService } from '../../../core/services/language.service';
import { DiscordAuthButton } from '../../../features/authentication/components/discord-auth-button/discord-auth-button';
import { AuthStore } from '../../../features/authentication/stores/auth.store';
import { Avatar } from 'primeng/avatar';
import { Menu } from 'primeng/menu';
import { MenuItem, MessageService } from 'primeng/api';

@Component({
  selector: 'app-sidebar',
  imports: [
    CommonModule,
    TranslatePipe,
    RouterLink,
    RouterLinkActive,
    DiscordAuthButton,
    NgOptimizedImage,
    Avatar,
    Menu,
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  @Input() public isSidebarVisible = true;
  protected readonly authStore = inject(AuthStore);
  protected readonly toast = inject(MessageService);
  protected readonly languageService = inject(LanguageService);
  public profileItems: MenuItem[] = [
    {
      label: this.languageService.translateText('nav.userMenu.profile'),
      icon: 'pi pi-fw pi-user',
      routerLink: ['/profile'],
    },
    {
      label: this.languageService.translateText('nav.userMenu.logout'),
      icon: 'pi pi-sign-out',
      command: () => {
        this.logout();
      },
    },
  ];

  public logout() {
    this.authStore.logout().then(() => {
      this.toast.add({
        severity: 'success',
        detail: this.languageService.translateText('nav.logout'),
        life: 3000,
      });
    });
  }
}
