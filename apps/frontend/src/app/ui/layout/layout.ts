import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Button } from 'primeng/button';
import { Sidebar } from './sidebar/sidebar';
import { Footer } from './footer/footer';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-layout',
  imports: [CommonModule, RouterOutlet, Sidebar, Footer, Button],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  private readonly breakpointObserver = inject(BreakpointObserver);

  private readonly breakpointState = toSignal(
    this.breakpointObserver.observe(Breakpoints.HandsetPortrait)
  );

  public readonly isMobile = computed(() => this.breakpointState()?.matches ?? false);

  private readonly manualToggle = signal<boolean | null>(null);

  public readonly isSidebarVisible = computed(() => {
    const manual = this.manualToggle();
    const mobile = this.isMobile();

    return manual ?? !mobile;
  });

  public constructor() {
    effect(() => {
      this.isMobile();
      this.manualToggle.set(null);
    });
  }

  public toggleSidebar(): void {
    this.manualToggle.update(current => (current === null ? !this.isSidebarVisible() : !current));
  }
}
