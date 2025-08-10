import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  OnDestroy,
  signal,
  untracked,
  viewChild,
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
import { IGameLight, IPaginationResponse } from '@shared/src';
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
  protected readonly isLoading = computed(() => this.gameResource().isLoading());
  protected readonly searchInput = signal('');
  protected readonly allGames = signal<IGameLight[]>([]);
  protected readonly hasMore = signal(true);
  protected readonly isLoadingMore = signal(false);
  protected readonly canLoadMore = computed(
    () => this.hasMore() && !this.isLoadingMore() && !this.isLoading()
  );
  protected readonly isEmpty = computed(
    () => this.allGames().length === 0 && !this.isLoading() && !this.isLoadingMore()
  );
  private readonly scrollAnchor = viewChild.required<ElementRef<HTMLElement>>('scrollAnchor');
  private readonly gameStore = inject(GameStore);
  protected readonly gameResource = computed(() => this.gameStore.searchResource);
  private readonly utils = inject(UtilsService);
  private readonly destroy$ = new Subject<void>();
  private readonly searchSubject = new Subject<string>();
  private currentPage = 1;
  private readonly ITEMS_PER_PAGE = this.gameStore.itemsPerPage;
  private readonly SCROLL_THRESHOLD = 600;
  private isInitialLoad = true;
  private intersectionObserver?: IntersectionObserver;

  public constructor() {
    this.initializeSearchDebounce();
    this.initializeGameResourceEffect();
    this.setupScrollListener();
    this.loadInitialGames();
  }

  public ngAfterViewInit(): void {
    this.gameStore.initSearch.set(true);
    this.initIntersectionObserver();
  }

  public ngOnDestroy(): void {
    this.cleanup();
  }

  public onSearch(): void {
    this.resetAndSearch();
  }

  public onSearchInput(): void {
    this.searchSubject.next(this.searchInput());
  }

  public onTrackSearchInput(): void {
    if (this.searchInput().trim() === '') {
      this.resetAndSearch();
    }
  }

  private initializeSearchDebounce(): void {
    this.searchSubject
      .pipe(debounceTime(300), takeUntil(this.destroy$))
      .subscribe(() => this.resetAndSearch());
  }

  private initializeGameResourceEffect(): void {
    effect(() => {
      const resource = this.gameResource().value();
      const isLoading = this.gameResource().isLoading();

      untracked(() => {
        this.handleResourceUpdate(resource, isLoading);
      });
    });
  }

  private handleResourceUpdate(
    resource: IPaginationResponse<IGameLight>,
    isLoading: boolean
  ): void {
    if (isLoading) return;

    if (resource.data.length > 0) {
      this.handleGamesLoaded(resource);
    } else if (this.currentPage === 1) {
      this.handleEmptyResult();
    }
  }

  private handleGamesLoaded(resource: IPaginationResponse<IGameLight>): void {
    if (this.isInitialLoad || this.currentPage === 1) {
      this.allGames.set(resource.data);
      this.isInitialLoad = false;
    } else {
      this.allGames.update(current => this.mergeUniqueGames(current, resource.data));
    }

    this.hasMore.set(resource.hasMore);
    this.isLoadingMore.set(false);
  }

  private handleEmptyResult(): void {
    this.allGames.set([]);
    this.hasMore.set(false);
    this.isLoadingMore.set(false);
  }

  private mergeUniqueGames(current: IGameLight[], newGames: IGameLight[]): IGameLight[] {
    const merged = [...current, ...newGames];
    return Array.from(new Map(merged.map(game => [game.igdbId, game])).values());
  }

  private initIntersectionObserver(): void {
    this.intersectionObserver = new IntersectionObserver(this.handleIntersection.bind(this), {
      root: null,
      threshold: 0.9,
    });

    const anchorElement = this.scrollAnchor()?.nativeElement;
    if (anchorElement) {
      this.intersectionObserver.observe(anchorElement);
    }
  }

  private handleIntersection(entries: IntersectionObserverEntry[]): void {
    for (const entry of entries) {
      if (entry.isIntersecting && this.canLoadMore()) {
        this.loadMoreGames();
        break;
      }
    }
  }

  private setupScrollListener(): void {
    const scrollContainer = document.querySelector('.games-page-container');
    if (!scrollContainer) return;

    const handleScroll = this.createScrollHandler();
    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });

    this.destroy$.subscribe(() => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    });
  }

  private createScrollHandler(): () => void {
    return () => {
      if (!this.canLoadMore()) return;

      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;

      if (distanceFromBottom <= this.SCROLL_THRESHOLD) {
        this.loadMoreGames();
      }
    };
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
    this.batchStateReset();
    this.utils.scrollToTop();
    this.gameStore.search(this.searchInput(), this.ITEMS_PER_PAGE, 0);
  }

  private batchStateReset(): void {
    this.allGames.set([]);
    this.currentPage = 1;
    this.hasMore.set(true);
    this.isLoadingMore.set(false);
    this.isInitialLoad = true;
  }

  private cleanup(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.gameStore.initSearch.set(false);
    this.intersectionObserver?.disconnect();
  }
}
