import {
  AfterViewInit,
  Component,
  effect,
  ElementRef,
  inject,
  OnDestroy,
  signal,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameCard } from '../../components/game-card/game-card';
import { GameStore } from '../../stores/game.store';
import { FloatLabel } from 'primeng/floatlabel';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { FormsModule } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { TranslatePipe } from '@ngx-translate/core';
import { IGameLight } from '@shared/src';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { UtilsService } from '../../../../core/services/utils.service';

@Component({
  selector: 'app-games',
  imports: [
    CommonModule,
    GameCard,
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
export class Games implements OnDestroy, AfterViewInit {
  @ViewChild('scrollAnchor', { static: true }) public scrollAnchor!: ElementRef<HTMLElement>;
  protected readonly gameStore = inject(GameStore);
  private readonly utils = inject(UtilsService);
  protected gameResource = this.gameStore.searchResource;
  protected readonly allGames = signal<IGameLight[]>([]);
  protected readonly hasMore = signal(true);
  protected readonly isLoadingMore = signal(false);
  protected readonly searchInput = signal('');
  private readonly destroy$ = new Subject<void>();
  private readonly searchSubject = new Subject<string>();
  private currentPage = 1;
  private readonly ITEMS_PER_PAGE = this.gameStore.itemsPerPage;
  private readonly SCROLL_THRESHOLD = 600;
  private isInitialLoad = true;
  private intersectionObserver?: IntersectionObserver;

  public constructor() {
    this.searchSubject.pipe(debounceTime(300), takeUntil(this.destroy$)).subscribe(() => {
      this.resetAndSearch();
    });

    effect(() => {
      const resource = this.gameResource.value();
      const isLoading = this.gameResource.isLoading();

      if (!isLoading && resource.data.length > 0) {
        if (this.isInitialLoad || this.currentPage === 1) {
          this.allGames.set(resource.data);
          this.isInitialLoad = false;
        } else {
          this.allGames.update(current => {
            const merged = [...current, ...resource.data];

            const uniqueGames = Array.from(new Map(merged.map(g => [g.igdbId, g])).values());

            return uniqueGames;
          });
        }

        this.hasMore.set(resource.hasMore);
        this.isLoadingMore.set(false);
      } else if (!isLoading && resource.data.length === 0 && this.currentPage === 1) {
        this.allGames.set([]);
        this.hasMore.set(false);
        this.isLoadingMore.set(false);
      }
    });

    this.setupScrollListener();

    this.loadInitialGames();
  }

  public ngAfterViewInit(): void {
    this.initIntersectionObserver();
  }

  public ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public onSearch(): void {
    this.resetAndSearch();
  }

  public onTrackSearchInput(): void {
    if (this.searchInput().trim() === '') {
      this.resetAndSearch();
    }
  }

  private initIntersectionObserver(): void {
    this.intersectionObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (
            entry.isIntersecting &&
            this.hasMore() &&
            !this.isLoadingMore() &&
            !this.gameResource.isLoading()
          ) {
            this.loadMoreGames();
          }
        }
      },
      {
        root: null,
        threshold: 0.9,
      }
    );

    if (this.scrollAnchor?.nativeElement) {
      this.intersectionObserver.observe(this.scrollAnchor.nativeElement);
    }
  }

  private setupScrollListener(): void {
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      if (
        distanceFromBottom <= this.SCROLL_THRESHOLD &&
        this.hasMore() &&
        !this.gameResource.isLoading() &&
        !this.isLoadingMore()
      ) {
        this.loadMoreGames();
      }
    };
    const scrollContainer = document.querySelector('.games-page-container');
    if (!scrollContainer) return;

    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });

    this.destroy$.subscribe(() => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    });
  }

  private loadInitialGames(): void {
    this.gameStore.search('', this.ITEMS_PER_PAGE, 0);
    this.currentPage = 1;
  }

  private loadMoreGames(): void {
    if (this.isLoadingMore()) return;

    this.isLoadingMore.set(true);
    const offset = this.currentPage * this.ITEMS_PER_PAGE;

    this.gameStore.search(this.searchInput(), this.ITEMS_PER_PAGE, offset);
    this.currentPage++;
  }

  private resetAndSearch(): void {
    this.allGames.set([]);
    this.currentPage = 1;
    this.hasMore.set(true);
    this.isLoadingMore.set(false);

    this.utils.scrollToTop();

    this.gameStore.search(this.searchInput(), this.ITEMS_PER_PAGE, 0);
  }
}
