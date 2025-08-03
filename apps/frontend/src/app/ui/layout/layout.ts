import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Button } from 'primeng/button';
import { Sidebar } from './sidebar/sidebar';
import { Footer } from './footer/footer';

@Component({
  selector: 'app-layout',
  imports: [CommonModule, RouterOutlet, Sidebar, Footer, Button],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  public isSidebarVisible = true;
  public isMobile = false;

  public constructor() {
    this.checkScreenSize();
    window.addEventListener('resize', () => this.checkScreenSize());
  }

  public toggleSidebar() {
    this.isSidebarVisible = !this.isSidebarVisible;
  }

  private checkScreenSize() {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth < 1024;

    if (wasMobile && !this.isMobile) {
      this.isSidebarVisible = true;
    } else if (!wasMobile && this.isMobile) {
      this.isSidebarVisible = false;
    }
  }
}
