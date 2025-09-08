import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Avatar } from 'primeng/avatar';
import { Button } from 'primeng/button';
import { Divider } from 'primeng/divider';
import { Textarea } from 'primeng/textarea';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { FloatLabel } from 'primeng/floatlabel';
import { AuthStore } from '../../../authentication/stores/auth.store';
import { UtilsService } from '../../../../core/services/utils.service';
import { LanguageService } from '../../../../core/services/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { env } from '../../../../../environments/environment';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-profile',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    Avatar,
    Button,
    Divider,
    Textarea,
    ToggleSwitch,
    FloatLabel,
    TranslatePipe,
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  public readonly isEditMode = signal(false);
  public readonly isSaving = signal(false);
  public readonly isExporting = signal(false);
  public profileForm: FormGroup;
  protected readonly authStore = inject(AuthStore);
  public readonly user = computed(() => this.authStore.user());
  protected readonly utils = inject(UtilsService);
  protected readonly router = inject(Router);
  protected readonly languageService = inject(LanguageService);
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);

  public constructor() {
    this.profileForm = this.fb.group({
      description: ['', [Validators.maxLength(500)]],
      isStreamer: [false],
    });

    effect(() => {
      const currentUser = this.user();
      if (currentUser) {
        this.profileForm.patchValue({
          description: currentUser.description || '',
          isStreamer: currentUser.isStreamer || false,
        });
      }
    });
  }

  public toggleEditMode(): void {
    if (this.isEditMode()) {
      const currentUser = this.user();
      if (currentUser) {
        this.profileForm.patchValue({
          description: currentUser.description || '',
          isStreamer: currentUser.isStreamer || false,
        });
      }
    }
    this.isEditMode.set(!this.isEditMode());
  }

  public async saveProfile(): Promise<void> {
    if (this.profileForm.invalid || this.isSaving()) return;
    this.isSaving.set(true);
    try {
      const formValue = this.profileForm.value;
      await this.authStore.updateProfile({
        description: formValue.description,
        isStreamer: formValue.isStreamer,
      });
      this.utils.showSuccessToast(this.utils.translate('profile.edit.saveSuccess'));
      this.isEditMode.set(false);
    } catch {
      this.utils.showErrorToast(this.utils.translate('profile.edit.saveError'));
    } finally {
      this.isSaving.set(false);
    }
  }

  public async deleteAccount(): Promise<void> {
    const confirmed = await this.utils.showConfirmDialog(
      this.utils.translate('profile.danger.deleteAccount.confirmMessage'),
      this.utils.translate('profile.danger.deleteAccount.confirmTitle'),
      'pi pi-exclamation-triangle'
    );

    if (confirmed) {
      try {
        await this.authStore.deleteAccount();
        this.utils.showSuccessToast(this.utils.translate('profile.danger.deleteAccount.success'));
        void this.router.navigate(this.languageService.buildRoute(['home']));
      } catch {
        this.utils.showErrorToast(this.utils.translate('profile.danger.deleteAccount.error'));
      }
    }
  }

  public async exportData(): Promise<void> {
    if (this.isExporting()) return;

    this.isExporting.set(true);
    try {
      const response = await firstValueFrom(
        this.http.get(`${env.apiUrl}/users/@me/export`, {
          withCredentials: true,
        })
      );

      const dataStr = JSON.stringify(response, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
      const fileName = `coopain-data-export-${new Date().toISOString().split('T')[0]}.json`;

      const link = document.createElement('a');
      link.href = dataUri;
      link.download = fileName;
      link.click();

      this.utils.showSuccessToast(this.utils.translate('profile.danger.exportData.success'));
    } catch {
      this.utils.showErrorToast(this.utils.translate('profile.danger.exportData.error'));
    } finally {
      this.isExporting.set(false);
    }
  }
}
