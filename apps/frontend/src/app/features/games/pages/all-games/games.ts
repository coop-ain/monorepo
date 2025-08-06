import { Component, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameCard } from '../../components/game-card/game-card';
import { GameStore } from '../../stores/game.store';
import { Paginator, PaginatorState } from 'primeng/paginator';
import { FloatLabel } from 'primeng/floatlabel';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { FormsModule } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-games',
  imports: [
    CommonModule,
    GameCard,
    Paginator,
    FloatLabel,
    IconField,
    InputIcon,
    FormsModule,
    InputText,
    TranslatePipe,
  ],
  templateUrl: './games.html',
  styleUrl: './games.scss',
})
export class Games {
  public readonly offset = signal(0);
  public readonly nbElementsPerPage = signal(50);
  protected readonly searchInput = signal('');
  protected readonly gameStore = inject(GameStore);
  protected gameResource = this.gameStore.searchResource;

  public constructor() {
    effect(() => {
      const resource = this.gameResource.value();
      this.nbElementsPerPage.set(resource.limit);
      this.offset.set(resource.offset);
    });
  }

  public onPageChange(event: PaginatorState) {
    const rows = event.rows ?? this.gameStore.itemsPerPageValues[0];
    const offset = event.first ?? 0;
    this.nbElementsPerPage.set(rows);
    this.offset.set(offset);
    this.onSearch();
  }

  public onSearch() {
    this.gameStore.search(this.searchInput(), this.nbElementsPerPage(), this.offset());
  }

  public onTrackSearchInput() {
    if (this.searchInput().trim() === '') {
      this.gameStore.search(this.searchInput(), this.nbElementsPerPage(), this.offset());
    }
  }
}
