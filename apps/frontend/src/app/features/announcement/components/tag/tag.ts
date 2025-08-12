import { Component, computed, input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';
import { getTagColor, getTagI18nKey, getTagIcon } from '../../constants/tag.config';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-tag',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './tag.html',
  styleUrl: './tag.scss',
})
export class Tag implements OnChanges {
  public tag = input.required<AnnouncementTag>();
  public isSelected = input(false);
  public icon = '';
  public color = '';
  public title = '';
  public variant = 'standard';

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['tag']) {
      this.icon = getTagIcon(this.tag());
      this.color = getTagColor(this.tag());
      this.title = getTagI18nKey(this.tag()) ?? '';
    }
    if (changes['isSelected']) {
      if (this.isSelected()) {
        this.variant = 'glowy';
      } else {
        this.variant = 'standard';
      }
    }
  }

  public computedClasses = computed(() => {
    const variant = this.variant;
    const tagColor = variant === 'glowy' ? `tag-${this.color}` : '';
    return `${variant} ${tagColor}`.trim();
  });
}
