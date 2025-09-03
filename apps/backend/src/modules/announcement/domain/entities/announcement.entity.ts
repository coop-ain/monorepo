import { AnnouncementModel } from '../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/models/Announcement';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';
import { AnnouncementException } from '../exceptions/announcement.exceptions';
import { ICreateAnnouncementData, IUpdateAnnouncementData } from '@shared/src';
import { AnnouncementStatusChangedEvent } from '../events/announcement-status-changed.event';
import { AggregateRoot } from '../../../../shared/domain/aggregate-root.base';
import { ParticipantJoinedEvent } from '../events/participant-joined.event';
import { ParticipantLeftEvent } from '../events/participant-left.event';
import { AnnouncementCreatedEvent } from '../events/announcement-created.event';
import { SessionDateUpdatedEvent } from '../events/session-date-updated.event';

export class Announcement extends AggregateRoot {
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
    public readonly estimatedDuration?: number,
    public readonly discordChannelId?: string
  ) {
    super();
  }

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
      data.estimatedDuration,
      data.discordChannelId
    );
  }

  static create(
    data: ICreateAnnouncementData,
    hasOtherAnnouncement: boolean
  ): ICreateAnnouncementData {
    if (hasOtherAnnouncement) throw AnnouncementException.existingActiveAnnouncement();

    this.validateSessionDate(data.sessionDate);

    this.validateTitle(data.title);

    if (!data.tags?.length) throw AnnouncementException.emptyTags();

    this.validateDescription(data.description);

    this.validateNbWantedPlayers(data.nbWantedPlayers, 0);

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
      throw AnnouncementException.cannotReducePlayerCount();
  }

  private static validateSessionDate(sessionDate: number): void {
    const now = Math.floor(Date.now() / 1000);
    const oneYearFromNow = now + 365 * 24 * 60 * 60;

    if (!Number.isInteger(sessionDate)) {
      throw AnnouncementException.invalidSessionDateFormat();
    }

    if (sessionDate <= now) {
      throw AnnouncementException.pastSessionDate();
    }

    if (sessionDate > oneYearFromNow) {
      throw AnnouncementException.sessionDateTooFar();
    }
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

  emitCreatedEvent(): void {
    this.addDomainEvent(new AnnouncementCreatedEvent(this));
  }

  validateCanBeCancelled(callerId: string): boolean {
    if (callerId !== this.userId) throw AnnouncementException.notOwner();
    if (this.status === AnnouncementStatus.CLOSED) return false;
    return true;
  }

  cancelAnnouncement(): void {
    const oldStatus = this.status;
    this.status = AnnouncementStatus.CANCELLED;
    this.addDomainEvent(new AnnouncementStatusChangedEvent(this.id, oldStatus, this.status, this));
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

  addParticipant(callerId: string): void {
    this.canAddParticipant(callerId);
    this.participantIds.push(callerId);
    this.addDomainEvent(new ParticipantJoinedEvent(this.id, callerId, this));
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
      Announcement.validateSessionDate(updateData.sessionDate);
    }

    if (updateData.status !== undefined && updateData.status !== this.status) {
      if (
        updateData.status === AnnouncementStatus.FULL ||
        this.status === AnnouncementStatus.CLOSED
      )
        throw AnnouncementException.notManualStatus(updateData.status);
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

  emitSessionDateUpdatedEvent(oldSessionDate: number, newSessionDate: number): void {
    if (oldSessionDate !== newSessionDate) {
      this.addDomainEvent(new SessionDateUpdatedEvent(this.id, oldSessionDate, newSessionDate));
    }
  }

  validateCanLeave(userId: string): void {
    if (userId === this.userId) throw AnnouncementException.cannotLeaveSelfAnnouncement();
    if (!this.participantIds.includes(userId)) throw AnnouncementException.notParticipant();
    if (this.isClosed()) throw AnnouncementException.cannotLeaveClosedAnnouncement();
    if (this.isCancelled()) throw AnnouncementException.cannotLeaveCancelledAnnouncement();
  }

  removeParticipant(userId: string): void {
    this.validateCanLeave(userId);
    this.participantIds = this.participantIds.filter(id => id !== userId);
    this.addDomainEvent(new ParticipantLeftEvent(this.id, userId, this));
  }

  canLeave(userId: string): boolean {
    return userId !== this.userId && this.participantIds.includes(userId);
  }

  canJoin(userId: string): boolean {
    return userId !== this.userId && !this.isFull() && !this.participantIds.includes(userId);
  }

  validateCanEdit(userId: string, newStatus?: AnnouncementStatus): boolean {
    if (userId !== this.userId) {
      throw AnnouncementException.notOwner();
    }
    if (this.isClosed()) {
      throw AnnouncementException.cannotEditClosedAnnouncement();
    }
    if (this.isCancelled()) {
      if (newStatus === undefined || newStatus !== AnnouncementStatus.OPEN)
        throw AnnouncementException.cannotEditCancelledAnnouncement();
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
   * Vérifie et corrige le statut, retourne true si changement et ajoute un évènement
   */
  ensureCorrectStatus(): boolean {
    const oldStatus = this.status;
    const newStatus = this.updateStatusBasedOnConditions();
    if (newStatus && newStatus !== oldStatus) {
      this.addDomainEvent(
        new AnnouncementStatusChangedEvent(this.id, oldStatus, this.status, this)
      );
      return true;
    }
    return false;
  }
}
