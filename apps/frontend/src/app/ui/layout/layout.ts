import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Button } from 'primeng/button';
import { Sidebar } from './sidebar/sidebar';
import { Footer } from './footer/footer';
import { UtilsService } from '../../core/services/utils.service';

@Component({
  selector: 'app-layout',
  imports: [CommonModule, RouterOutlet, Sidebar, Footer, Button],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  private readonly utils = inject(UtilsService);

  public readonly isMobile = this.utils.isMobile;

  private readonly manualToggle = signal<boolean | null>(null);

  public readonly isSidebarVisible = computed(() => this.manualToggle() ?? !this.isMobile());

  public constructor() {
    effect(() => {
      this.isMobile();
      untracked(() => this.manualToggle.set(null));
    });
  }

  public toggleSidebar(): void {
    this.manualToggle.update(current => (current === null ? !this.isSidebarVisible() : !current));
  }
}
