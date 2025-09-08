import { Component, computed, inject, signal } from '@angular/core';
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
import { UserStore } from '../../stores/user.store';
import { UtilsService } from '../../../../core/services/utils.service';
import { LanguageService } from '../../../../core/services/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { env } from '../../../../../environments/environment';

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
  protected readonly authStore = inject(AuthStore);
  protected readonly userStore = inject(UserStore);
  protected readonly utils = inject(UtilsService);
  protected readonly router = inject(Router);
  protected readonly languageService = inject(LanguageService);
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);

  public readonly user = computed(() => this.authStore.user());
  public readonly library = computed(() => this.userStore.library());
  public readonly isLibraryLoading = computed(() => this.userStore.isLibraryLoading());
  public readonly isEditMode = signal(false);
  public readonly isSaving = signal(false);

  public profileForm: FormGroup;

  public readonly libraryStats = computed(() => {
    const lib = this.library();
    const totalGames = lib.total;

    return {
      totalGames,
      favoriteGenres: this.getFavoriteGenres(),
    };
  });

  public constructor() {
    this.profileForm = this.fb.group({
      description: ['', [Validators.maxLength(500)]],
      isStreamer: [false],
    });

    // Initialize form when user data is available
    const userEffect = () => {
      const currentUser = this.user();
      if (currentUser) {
        this.profileForm.patchValue({
          description: currentUser.description || '',
          isStreamer: currentUser.isStreamer || false,
        });
      }
    };
    userEffect();
  }

  private getFavoriteGenres(): string[] {
    return [];
  }

  public toggleEditMode(): void {
    if (this.isEditMode()) {
      // Cancel edit - reset form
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
    } catch (error) {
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
      } catch (error) {
        this.utils.showErrorToast(this.utils.translate('profile.danger.deleteAccount.error'));
      }
    }
  }

  public async exportData(): Promise<void> {
    try {
      const response = await this.http
        .get(`${env.apiUrl}/users/@me/export`, {
          withCredentials: true,
        })
        .toPromise();

      const dataStr = JSON.stringify(response, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

      const exportFileDefaultName = `coopain-data-export-${new Date().toISOString().split('T')[0]}.json`;

      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();

      this.utils.showSuccessToast(this.utils.translate('profile.danger.exportData.success'));
    } catch (error) {
      this.utils.showErrorToast(this.utils.translate('profile.danger.exportData.error'));
    }
  }
}
