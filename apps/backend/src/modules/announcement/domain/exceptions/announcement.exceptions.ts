import { DomainException } from '../../../../shared/domain/exceptions/domain.exception';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';

export class AnnouncementException extends DomainException {
  readonly code: string;

  private constructor(message: string, code: string, details?: unknown) {
    super(message, details);
    this.code = code;
  }

  static full(): AnnouncementException {
    return new AnnouncementException('Announcement is full', 'ANNOUNCEMENT_FULL');
  }

  static existingActiveAnnouncement(): AnnouncementException {
    return new AnnouncementException(
      `You already have an active announcement for this game`,
      'ANNOUNCEMENT_EXISTING_ACTIVE_ANNOUNCEMENT'
    );
  }

  static invalidStatus(status: string): AnnouncementException {
    return new AnnouncementException(
      `Cannot add participants to a ${status} announcement`,
      'ANNOUNCEMENT_INVALID_STATUS',
      { status }
    );
  }

  static duplicateParticipant(userId: string): AnnouncementException {
    return new AnnouncementException(
      `User ${userId} is already a participant`,
      'ANNOUNCEMENT_DUPLICATE_PARTICIPANT',
      { userId }
    );
  }

  static selfJoin(): AnnouncementException {
    return new AnnouncementException(
      'Cannot add yourself as a participant',
      'ANNOUNCEMENT_SELF_JOIN'
    );
  }
  static titleTooLong(max: number): AnnouncementException {
    return new AnnouncementException(
      `Title must be less than ${max} characters`,
      'ANNOUNCEMENT_TITLE_TOO_LONG',
      { max }
    );
  }

  static titleTooShort(min: number): AnnouncementException {
    return new AnnouncementException(
      `Title must be at least ${min} characters`,
      'ANNOUNCEMENT_TITLE_TOO_SHORT',
      { min }
    );
  }

  static emptyTags(): AnnouncementException {
    return new AnnouncementException('Tags must not be empty', 'ANNOUNCEMENT_TAGS_EMPTY');
  }

  static emptyDescription(): AnnouncementException {
    return new AnnouncementException(
      'Description must not be empty',
      'ANNOUNCEMENT_DESCRIPTION_EMPTY'
    );
  }

  static descriptionTooLong(max: number): AnnouncementException {
    return new AnnouncementException(
      `Description must be less than ${max} characters`,
      'ANNOUNCEMENT_DESCRIPTION_TOO_LONG',
      { max }
    );
  }

  static descriptionTooShort(min: number): AnnouncementException {
    return new AnnouncementException(
      `Description must be at least ${min} characters`,
      'ANNOUNCEMENT_DESCRIPTION_TOO_SHORT',
      { min }
    );
  }

  static invalidPlayerCount(): AnnouncementException {
    return new AnnouncementException(
      'Number of wanted players must be positive',
      'ANNOUNCEMENT_INVALID_PLAYER_COUNT'
    );
  }

  static tooManyPlayers(max: number): AnnouncementException {
    return new AnnouncementException(
      `Number of wanted players must be less than ${max}`,
      'ANNOUNCEMENT_TOO_MANY_PLAYERS',
      { max }
    );
  }

  static pastSessionDate(): AnnouncementException {
    return new AnnouncementException(
      'Session date must be in the future',
      'ANNOUNCEMENT_PAST_DATE'
    );
  }

  static invalidStatusTransition(
    from: AnnouncementStatus,
    to: AnnouncementStatus
  ): AnnouncementException {
    return new AnnouncementException(
      `Invalid status transition from ${from} to ${to}`,
      'ANNOUNCEMENT_INVALID_STATUS_TRANSITION',
      { from, to }
    );
  }

  static emptyTitle(): AnnouncementException {
    return new AnnouncementException('Title must not be empty', 'ANNOUNCEMENT_TITLE_EMPTY');
  }
}
