import { Component, inject, Input } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Skeleton } from 'primeng/skeleton';
import { IGameLight } from '@shared/src';
import { LanguageService } from '../../../../core/services/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { UtilsService } from '../../../../core/services/utils.service';
import { LibraryActionButton } from '../../../users/components/library-action-button/library-action-button';

@Component({
  selector: 'app-game-card',
  imports: [CommonModule, Skeleton, NgOptimizedImage, TranslatePipe, LibraryActionButton],
  templateUrl: './game-card.html',
  styleUrl: './game-card.scss',
})
export class GameCard {
  @Input() public game: IGameLight | null = null;
  @Input() public loading = false;
  protected readonly languageService = inject(LanguageService);
  protected readonly utils = inject(UtilsService);
}
