import { Component, computed, input } from '@angular/core';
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
export class Tag {
  public tag = input.required<AnnouncementTag>();
  public isSelected = input(false);

  // Signaux computed qui se mettent à jour automatiquement
  public icon = computed(() => getTagIcon(this.tag()));
  public color = computed(() => getTagColor(this.tag()));
  public title = computed(() => getTagI18nKey(this.tag()) ?? '');
  public variant = computed(() => (this.isSelected() ? 'glowy' : 'standard'));

  public computedClasses = computed(() => {
    const variant = this.variant();
    const tagColor = variant === 'glowy' ? `tag-${this.color()}` : '';
    console.log(`Variant: ${variant}, Tag color: ${tagColor}`);
    return `${variant} ${tagColor}`.trim();
  });
}
