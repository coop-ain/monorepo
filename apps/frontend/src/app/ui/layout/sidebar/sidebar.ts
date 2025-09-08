import { Component, computed, inject, Input } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LanguageService } from '../../../core/services/language.service';
import { DiscordAuthButton } from '../../../features/authentication/components/discord-auth-button/discord-auth-button';
import { AuthStore } from '../../../features/authentication/stores/auth.store';
import { Avatar } from 'primeng/avatar';
import { Menu } from 'primeng/menu';
import { MenuItem, MessageService } from 'primeng/api';
import { GameLibrary } from '../../../features/users/components/library/game-library';
import { UtilsService } from '../../../core/services/utils.service';
import { LanguageSelector } from '../../components/language-selector/language-selector';
import { OnlineStats } from '../../components/online-stats/online-stats';

@Component({
  selector: 'app-sidebar',
  imports: [
    CommonModule,
    TranslatePipe,
    RouterLinkActive,
    DiscordAuthButton,
    NgOptimizedImage,
    Avatar,
    Menu,
    GameLibrary,
    RouterLink,
    LanguageSelector,
    OnlineStats,
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  @Input() public isSidebarVisible = true;
  protected readonly authStore = inject(AuthStore);
  protected readonly toast = inject(MessageService);
  protected readonly languageService = inject(LanguageService);
  protected readonly utils = inject(UtilsService);
  private readonly router = inject(Router);
  public profileItems = computed<MenuItem[]>(() => {
    this.languageService.currentLanguage();
    return [
      {
        label: this.utils.translate('nav.userMenu.profile'),
        icon: 'pi pi-user',
        command: () => {
          void this.router.navigate(this.languageService.buildRoute(['profile']));
        },
      },
      {
        label: this.utils.translate('nav.userMenu.logout'),
        icon: 'pi pi-sign-out',
        command: () => {
          this.logout();
        },
      },
    ];
  });
  public logout() {
    this.authStore.logout().then(() => {
      this.toast.add({
        severity: 'success',
        detail: this.utils.translate('nav.logout'),
        life: 3000,
      });
    });
  }
}
