import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-legal-notices',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './legal-notices.html',
  styleUrl: './legal-notices.scss',
})
export class LegalNotices {}
