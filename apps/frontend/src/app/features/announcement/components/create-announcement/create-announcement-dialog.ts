import { Component, computed, effect, inject, input, model, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Dialog } from 'primeng/dialog';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { TranslatePipe } from '@ngx-translate/core';
import { Button } from 'primeng/button';
import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';
import { InputNumber } from 'primeng/inputnumber';
import { DatePicker } from 'primeng/datepicker';
import { PrimeTemplate } from 'primeng/api';
import { Tag } from '../tag/tag';
import { toSignal } from '@angular/core/rxjs-interop';
import { AnnouncementStore } from '../../stores/announcement.store';
import { CreateAnnouncement } from '@shared/src/lib/interfaces/announcement/create-announcement.interface';
import { IUpdateAnnouncementData } from '@shared/src/lib/domain/modules/announcement/update-announcement-data.interface';
import { IAnnouncement, IAnnouncementWithRelations, IGame } from '@shared/src';

@Component({
  selector: 'app-create-announcement-dialog',
  imports: [
    CommonModule,
    Dialog,
    ReactiveFormsModule,
    InputText,
    Textarea,
    TranslatePipe,
    Button,
    InputNumber,
    DatePicker,
    PrimeTemplate,
    Tag,
  ],
  templateUrl: './create-announcement-dialog.html',
  styleUrl: './create-announcement-dialog.scss',
})
export class CreateAnnouncementDialog {
  public game = input.required<IGame>();
  public visible = model<boolean>(true);
  public editMode = input<boolean>(false);
  public existingAnnouncement = input<IAnnouncement>();
  public isSubmitting = signal(false);
  public minDate = new Date();
  public isMobile = computed(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });
  public titleErrorMessage = computed(() => {
    const control = this.titleControl();
    if (control.hasError('required')) return 'Le titre est requis';
    if (control.hasError('minlength')) return 'Le titre doit contenir au moins 5 caractères';
    if (control.hasError('maxlength')) return 'Le titre ne peut pas dépasser 100 caractères';
    return '';
  });
  public descriptionErrorMessage = computed(() => {
    const control = this.descriptionControl();
    if (control.hasError('required')) return 'La description est requise';
    if (control.hasError('minlength')) return 'La description doit contenir au moins 10 caractères';
    if (control.hasError('maxlength')) return 'La description ne peut pas dépasser 1000 caractères';
    return '';
  });
  protected readonly AnnouncementTag = AnnouncementTag;
  protected readonly Object = Object;
  private readonly announcementStore = inject(AnnouncementStore);
  private readonly fb = inject(FormBuilder);
  private readonly futureDateValidator = (control: AbstractControl) => {
    const value = control.value;
    if (!value) return null;

    const now = new Date();
    return value > now ? null : { futureDate: true };
  };
  private readonly atLeastOneTagValidator = (control: AbstractControl) => {
    const tags = control.value as AnnouncementTag[];
    return tags && tags.length > 0 ? null : { required: true };
  };
  public form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
    nbWantedPlayers: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
    sessionTimestamp: [null as Date | null, [Validators.required, this.futureDateValidator]],
    gameId: ['', Validators.required],
    estimatedDuration: [null as number | null, [Validators.min(1), Validators.max(480)]],
    tags: [[] as AnnouncementTag[], [Validators.required, this.atLeastOneTagValidator]],
  });
  public titleControl = computed(() => this.form.controls.title);
  public descriptionControl = computed(() => this.form.controls.description);
  public playersControl = computed(() => this.form.controls.nbWantedPlayers);
  public dateControl = computed(() => this.form.controls.sessionTimestamp);
  private readonly formValueSignal = toSignal(this.form.valueChanges, {
    initialValue: this.form.value,
  });
  public selectedTags = computed(() => {
    this.formValueSignal();
    return this.form.controls.tags.value;
  });
  public tagsInvalid = computed(() => {
    this.formValueSignal();
    return this.form.controls.tags.invalid && this.form.controls.tags.touched;
  });
  public sessionDateForDisplay = computed(() => {
    this.formValueSignal();
    return this.form.controls.sessionTimestamp.value;
  });
  private readonly formStatusSignal = toSignal(this.form.statusChanges, {
    initialValue: this.form.status,
  });
  public isFormValid = computed(() => {
    this.formStatusSignal();
    return this.form.valid && this.selectedTags().length > 0;
  });

  public constructor() {
    effect(() => {
      this.form.patchValue({ gameId: this.game().id });
    });

    effect(() => {
      if (!this.visible()) {
        this.resetForm();
      }
    });

    effect(() => {
      const existing = this.existingAnnouncement();
      const isEdit = this.editMode();
      if (existing && isEdit) {
        this.populateFormForEdit(existing);
      }
    });
  }

  public toggleTag(tag: AnnouncementTag): void {
    const currentTags = this.form.controls.tags.value || [];

    let newTags: AnnouncementTag[];
    if (currentTags.includes(tag)) {
      newTags = currentTags.filter(t => t !== tag);
    } else {
      newTags = [...currentTags, tag];
    }

    this.form.controls.tags.setValue(newTags);
    this.form.controls.tags.markAsTouched();
  }

  public isTagSelected(tag: AnnouncementTag): boolean {
    return this.selectedTags().includes(tag);
  }

  public formatDateForUser(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'full',
      timeStyle: 'short',
    }).format(date);
  }

  public formatDuration(hours: number): string {
    return `${hours}h`;
  }

  public onSubmit(): void {
    console.log('🚀 Form submission started');
    console.log('📋 Form valid:', this.isFormValid());
    console.log('🏷️ Selected tags:', this.selectedTags());

    if (!this.isFormValid()) {
      console.log('❌ Form invalid, marking all as touched');
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const formValue = this.form.getRawValue();

    const sessionTimestamp = formValue.sessionTimestamp
      ? Math.floor(formValue.sessionTimestamp.getTime() / 1000)
      : 0;

    if (this.editMode()) {
      const updateData: IUpdateAnnouncementData = {
        title: formValue.title,
        description: formValue.description,
        nbWantedPlayers: formValue.nbWantedPlayers,
        sessionDate: sessionTimestamp,
        tags: formValue.tags,
        estimatedDuration: formValue.estimatedDuration || undefined,
      };
      const announcementId = this.existingAnnouncement()?.id;
      if (!announcementId) return;
      this.announcementStore
        .updateAnnouncement(announcementId, updateData)
        .subscribe((result: IAnnouncementWithRelations | undefined) => {
          console.log('CreateAnnouncementDialog: updateAnnouncement result: ', result);
          this.isSubmitting.set(false);
          if (result) {
            this.visible.set(false);
          }
        });
    } else {
      const announcement: CreateAnnouncement = {
        title: formValue.title,
        description: formValue.description,
        nbWantedPlayers: formValue.nbWantedPlayers,
        sessionDate: sessionTimestamp,
        tags: formValue.tags,
        gameId: formValue.gameId,
        estimatedDuration: formValue.estimatedDuration || undefined,
      };

      this.announcementStore.createAnnouncement(announcement).then(result => {
        this.isSubmitting.set(false);
        if (result) {
          this.visible.set(false);
        }
      });
    }
  }

  public onCancel(): void {
    this.visible.set(false);
  }

  public getDialogTitle(): string {
    return this.editMode() ? 'announcement.edit.title' : 'announcement.create.title';
  }

  private populateFormForEdit(announcement: IAnnouncement): void {
    const sessionDate = announcement.sessionDate ? new Date(announcement.sessionDate * 1000) : null;

    this.form.patchValue({
      title: announcement.title || '',
      description: announcement.description || '',
      nbWantedPlayers: announcement.nbWantedPlayers || 1,
      sessionTimestamp: sessionDate,
      estimatedDuration: announcement.estimatedDuration || null,
      tags: announcement.tags || [],
    });
  }

  private resetForm(): void {
    const isEdit = this.editMode();
    const existing = this.existingAnnouncement();

    if (isEdit && existing) {
      this.populateFormForEdit(existing);
    } else {
      this.form.reset({
        title: '',
        description: '',
        nbWantedPlayers: 1,
        sessionTimestamp: null,
        gameId: this.game().id,
        estimatedDuration: null,
        tags: [],
      });
    }

    this.isSubmitting.set(false);
  }
}
