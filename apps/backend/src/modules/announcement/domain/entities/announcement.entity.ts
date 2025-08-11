import { AnnouncementModel } from '../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/models/Announcement';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';
import { AnnouncementException } from '../exceptions/announcement.exceptions';
import { ICreateAnnouncementData, IUpdateAnnouncementData } from '@shared/src';

export class Announcement {
  static readonly ONE_HOUR_S = 60 * 60;
  static readonly MAX_TITLE = 100;
  static readonly MIN_TITLE = 5;
  static readonly MAX_DESCRIPTION = 1000;
  static readonly MIN_DESCRIPTION = 10;
  static readonly MAX_PLAYERS = 20;

  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string,
    public readonly nbWantedPlayers: number,
    public readonly sessionDate: number,
    public status: AnnouncementStatus,
    public readonly tags: AnnouncementTag[],
    public readonly createdAt: number,
    public readonly updatedAt: number,
    public readonly userId: string,
    public readonly gameId: string,
    public participantIds: string[] = [],
    public readonly estimatedDuration?: number
  ) {}

  static fromDbModel(
    data: AnnouncementModel & {
      participants?: { userId: string }[];
    }
  ): Announcement {
    return new Announcement(
      data.id,
      data.title,
      data.description,
      data.nbWantedPlayers,
      data.sessionDate,
      data.status as AnnouncementStatus,
      data.tags as AnnouncementTag[],
      data.createdAt,
      data.updatedAt,
      data.userId,
      data.gameId,
      data.participants?.map(p => p.userId) || [],
      data.estimatedDuration
    );
  }

  static create(
    data: ICreateAnnouncementData,
    hasOtherAnnouncement: boolean
  ): ICreateAnnouncementData {
    if (hasOtherAnnouncement) throw AnnouncementException.existingActiveAnnouncement();
    this.validateTitle(data.title);

    if (!data.tags?.length) throw AnnouncementException.emptyTags();

    this.validateDescription(data.description);

    this.validateNbWantedPlayers(data.nbWantedPlayers, 0);

    if (data.sessionDate <= Math.floor(Date.now() / 1000))
      throw AnnouncementException.pastSessionDate();

    return {
      ...data,
      status: AnnouncementStatus.OPEN,
    };
  }

  static areWantedPlayersFull(nbPlayers: number, nbWantedPlayer: number): boolean {
    return nbPlayers === nbWantedPlayer;
  }

  private static validateDescription(description: string): void {
    if (!description?.trim()) throw AnnouncementException.emptyDescription();
    if (description.length > this.MAX_DESCRIPTION)
      throw AnnouncementException.descriptionTooLong(this.MAX_DESCRIPTION);
    if (description.length < this.MIN_DESCRIPTION)
      throw AnnouncementException.descriptionTooShort(this.MIN_DESCRIPTION);
  }

  private static validateNbWantedPlayers(
    nbWantedPlayers: number,
    nbCurrentParticipants: number
  ): void {
    if (nbWantedPlayers <= 0) throw AnnouncementException.invalidPlayerCount();
    if (nbWantedPlayers > this.MAX_PLAYERS)
      throw AnnouncementException.tooManyPlayers(this.MAX_PLAYERS);
    if (nbWantedPlayers < nbCurrentParticipants)
      throw Error('You cannot reduce the number of players');
  }

  private static validateTitle(title: string): void {
    if (!title?.trim()) throw AnnouncementException.emptyTitle();
    if (title.length > Announcement.MAX_TITLE)
      throw AnnouncementException.titleTooLong(Announcement.MAX_TITLE);
    if (title.length < Announcement.MIN_TITLE)
      throw AnnouncementException.titleTooShort(Announcement.MIN_TITLE);
  }

  private static canChangeTo(
    newStatus: AnnouncementStatus,
    currentStatus: AnnouncementStatus,
    updatedSessionDate: number,
    updatedNbWantedPlayers: number,
    currentNbPlayers: number
  ): boolean {
    if (currentStatus === AnnouncementStatus.CANCELLED && newStatus !== AnnouncementStatus.OPEN)
      return false;

    if (newStatus === AnnouncementStatus.CLOSED) {
      return updatedSessionDate <= Date.now();
    }

    if (newStatus === AnnouncementStatus.FULL && currentNbPlayers === updatedNbWantedPlayers) {
      return true;
    }
    if (newStatus === AnnouncementStatus.CANCELLED && currentStatus === AnnouncementStatus.CLOSED) {
      return false;
    }
    return true;
  }

  validateCanBeCancelled(callerId: string): boolean {
    if (callerId !== this.userId) throw new Error('You are not the owner of this announcement');
    if (this.status === AnnouncementStatus.CLOSED) return false;
    return true;
  }

  canAddParticipant(callerId: string): boolean {
    if (this.status !== AnnouncementStatus.OPEN)
      throw AnnouncementException.invalidStatus(this.status);

    if (callerId === this.userId) throw AnnouncementException.selfJoin();

    if (this.participantIds.length >= this.nbWantedPlayers) throw AnnouncementException.full();

    if (this.participantIds.includes(callerId))
      throw AnnouncementException.duplicateParticipant(callerId);
    return true;
  }

  validateUpdate(updateData: IUpdateAnnouncementData, callerId: string): void {
    this.validateCanEdit(callerId, updateData.status as AnnouncementStatus);
    if (updateData.title !== undefined) {
      Announcement.validateTitle(updateData.title);
    }

    if (updateData.description !== undefined) {
      Announcement.validateDescription(updateData.description);
    }

    if (updateData.nbWantedPlayers !== undefined) {
      Announcement.validateNbWantedPlayers(updateData.nbWantedPlayers, this.participantIds.length);
    }

    if (updateData.sessionDate !== undefined) {
      if (updateData.sessionDate <= Date.now() / 1000)
        throw AnnouncementException.pastSessionDate();
    }

    if (updateData.status !== undefined && updateData.status !== this.status) {
      if (
        !Announcement.canChangeTo(
          updateData.status as AnnouncementStatus,
          this.status,
          updateData.sessionDate,
          updateData.nbWantedPlayers,
          this.participantIds.length
        )
      ) {
        throw AnnouncementException.invalidStatusTransition(
          this.status,
          updateData.status as AnnouncementStatus
        );
      }
    }
    if (updateData.tags !== undefined) {
      if (!updateData.tags?.length) throw AnnouncementException.emptyTags();
    }
  }

  validateCanLeave(userId: string): void {
    if (userId === this.userId) throw new Error('You cannot leave your own announcement');
    if (!this.participantIds.includes(userId))
      throw new Error('You are not a participant of this announcement');
    if (this.isClosed()) throw new Error('You cannot leave a closed announcement');
    if (this.isCancelled()) throw new Error('You cannot leave a cancelled announcement');
  }

  canLeave(userId: string): boolean {
    return userId !== this.userId && this.participantIds.includes(userId);
  }

  canJoin(userId: string): boolean {
    return userId !== this.userId && !this.isFull() && !this.participantIds.includes(userId);
  }

  validateCanEdit(userId: string, newStatus?: AnnouncementStatus): boolean {
    if (userId !== this.userId) {
      throw new Error('You are not the owner of this announcement');
    }
    if (this.isClosed()) {
      throw new Error('You cannot edit a closed announcement');
    }
    if (this.isCancelled()) {
      if (newStatus === undefined || newStatus !== AnnouncementStatus.OPEN)
        throw new Error('You cannot edit a cancelled announcement');
    }
    return true;
  }

  canEdit(userId: string): boolean {
    if (userId !== this.userId) {
      return false;
    }
    if (this.isClosed()) {
      return false;
    }
    if (this.isCancelled()) {
      return false;
    }
    return true;
  }

  canCancel(userId: string): boolean {
    return userId === this.userId && !this.isClosed() && !this.isCancelled();
  }

  isStartingSoon(): boolean {
    return this.sessionDate - Math.floor(Date.now() / 1000) < Announcement.ONE_HOUR_S;
  }

  isFull(): boolean {
    return this.participantIds.length === this.nbWantedPlayers;
  }

  isCancelled(): boolean {
    return this.status === AnnouncementStatus.CANCELLED;
  }

  isClosed(): boolean {
    return this.status === AnnouncementStatus.CLOSED;
  }

  isOpen(): boolean {
    return this.status === AnnouncementStatus.OPEN;
  }

  /**
   * Met à jour le statut de l'annonce selon son état actuel
   * @returns Le nouveau statut si changé, undefined sinon
   */
  updateStatusBasedOnConditions(): AnnouncementStatus | undefined {
    const currentTime = Math.floor(Date.now() / 1000);
    let newStatus: AnnouncementStatus | undefined;

    if (currentTime >= this.sessionDate && this.status !== AnnouncementStatus.CLOSED) {
      newStatus = AnnouncementStatus.CLOSED;
    } else if (this.isFull() && this.status === AnnouncementStatus.OPEN) {
      newStatus = AnnouncementStatus.FULL;
    } else if (
      !this.isFull() &&
      this.status === AnnouncementStatus.FULL &&
      currentTime < this.sessionDate
    ) {
      newStatus = AnnouncementStatus.OPEN;
    }

    if (newStatus && newStatus !== this.status) {
      this.status = newStatus;
      return newStatus;
    }

    return undefined;
  }
  /**
   * Vérifie et corrige le statut, retourne true si changement
   */
  ensureCorrectStatus(): boolean {
    const newStatus = this.updateStatusBasedOnConditions();
    return newStatus !== undefined;
  }
}
