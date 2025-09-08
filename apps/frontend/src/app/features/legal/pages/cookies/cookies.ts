import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-cookies',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './cookies.html',
  styleUrl: './cookies.scss',
})
export class Cookies {}
