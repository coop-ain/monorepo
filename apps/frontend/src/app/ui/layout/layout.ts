import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Button } from 'primeng/button';
import { Sidebar } from './sidebar/sidebar';
import { Footer } from './footer/footer';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-layout',
  imports: [CommonModule, RouterOutlet, Sidebar, Footer, Button],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  private readonly breakpointObserver = inject(BreakpointObserver);

  public readonly isMobile = toSignal(
    this.breakpointObserver.observe(Breakpoints.HandsetPortrait).pipe(map(state => state.matches)),
    { initialValue: false }
  );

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
