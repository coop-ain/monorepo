import { Announcement } from '../../../../../../src/modules/announcement/domain/entities/announcement.entity';
import {
  AnnouncementStatus,
  AnnouncementTag,
  ICreateAnnouncementData,
  IUpdateAnnouncementData,
} from '../../../../../../../../shared/src';
import fc from 'fast-check';
import { AnnouncementException } from '../../../../../../src/modules/announcement/domain/exceptions/announcement.exceptions';

describe('Announcement Entity', () => {
  const stringArb = fc.oneof(
    fc.constant(''),
    fc.constant('   '),
    fc.constant('\t\n  \r'),
    fc.constant(' '.repeat(20)),
    fc.constant('a'.repeat(4)),
    fc.constant('a'.repeat(5)),
    fc.constant('a'.repeat(100)),
    fc.constant('a'.repeat(101)),
    fc.constant('a'.repeat(5000)),
    fc.string({ maxLength: 100 }),
    fc.string({ minLength: 100, maxLength: 5000 })
  );
  const integerArb = fc.oneof(
    fc.integer({ min: -1000000, max: -1 }),
    fc.constant(0),
    fc.integer({ min: 1, max: 1000000 })
  );

  const createValidAnnouncement = (
    overrides: Partial<{
      id: string;
      title: string;
      description: string;
      nbWantedPlayers: number;
      sessionDate: number;
      status: AnnouncementStatus;
      tags: AnnouncementTag[];
      createdAt: number;
      updatedAt: number;
      userId: string;
      gameId: string;
      participantIds: string[];
      estimatedDuration?: number;
    }> = {}
  ) => {
    const defaults = {
      id: 'announcement123',
      title: 'Valid Title',
      description: 'Valid description with enough characters',
      nbWantedPlayers: 4,
      sessionDate: Math.floor(Date.now() / 1000) + 3600,
      status: AnnouncementStatus.OPEN,
      tags: [AnnouncementTag.COMPETITIVE],
      createdAt: Math.floor(Date.now() / 1000),
      updatedAt: Math.floor(Date.now() / 1000),
      userId: 'owner123',
      gameId: 'game456',
      participantIds: [],
      ...overrides,
    };

    return new Announcement(
      defaults.id,
      defaults.title,
      defaults.description,
      defaults.nbWantedPlayers,
      defaults.sessionDate,
      defaults.status,
      defaults.tags,
      defaults.createdAt,
      defaults.updatedAt,
      defaults.userId,
      defaults.gameId,
      defaults.participantIds,
      defaults.estimatedDuration
    );
  };

  describe('property-based invariants', () => {
    it('should handle all titles robustly', () => {
      fc.assert(
        fc.property(stringArb, title => {
          try {
            const result = Announcement.create(createValidAnnouncement({ title }), false);
            expect(result).toBeDefined();
            expect(result.title.trim()).toBeTruthy();
            expect(result.title.length).toBeGreaterThanOrEqual(Announcement.MIN_TITLE);
            expect(result.title.length).toBeLessThanOrEqual(Announcement.MAX_TITLE);
          } catch (error) {
            const errCode = error.code;
            expect([
              'ANNOUNCEMENT_TITLE_EMPTY',
              'ANNOUNCEMENT_TITLE_TOO_SHORT',
              'ANNOUNCEMENT_TITLE_TOO_LONG',
            ]).toContain(errCode);
          }
        })
      );
    });
    it('should handle all descriptions robustly', () => {
      fc.assert(
        fc.property(stringArb, description => {
          try {
            const result = Announcement.create(createValidAnnouncement({ description }), false);
            expect(result).toBeDefined();
            expect(result.description.trim()).toBeTruthy();
            expect(result.description.length).toBeGreaterThanOrEqual(Announcement.MIN_DESCRIPTION);
            expect(result.description.length).toBeLessThanOrEqual(Announcement.MAX_DESCRIPTION);
          } catch (error) {
            const errCode = error.code;
            expect([
              'ANNOUNCEMENT_DESCRIPTION_EMPTY',
              'ANNOUNCEMENT_DESCRIPTION_TOO_LONG',
              'ANNOUNCEMENT_DESCRIPTION_TOO_SHORT',
            ]).toContain(errCode);
          }
        })
      );
    });
    it('should handle sessionDate robustly', () => {
      fc.assert(
        fc.property(integerArb, sessionDate => {
          try {
            const result = Announcement.create(
              createValidAnnouncement({ sessionDate: sessionDate }),
              false
            );
            expect(result).toBeDefined();
          } catch (error) {
            const errCode = error.code;
            expect([
              'ANNOUNCEMENT_INVALID_SESSION_DATE_FORMAT',
              'ANNOUNCEMENT_PAST_DATE',
              'ANNOUNCEMENT_SESSION_DATE_TOO_FAR',
            ]).toContain(errCode);
          }
        })
      );
    });
  });

  describe('Announcement.create', () => {
    let createData: ICreateAnnouncementData;

    beforeEach(() => {
      createData = {
        title: 'Test Title',
        description: 'Test description for the announcement',
        nbWantedPlayers: 4,
        sessionDate: Math.floor(Date.now() / 1000) + 3600,
        tags: [AnnouncementTag.COMPETITIVE],
        gameId: 'game123',
        estimatedDuration: 120,
        status: AnnouncementStatus.OPEN,
      };
    });

    it('should create valid announcement', () => {
      const result = Announcement.create(createData, false);
      expect(result.status).toBe(AnnouncementStatus.OPEN);
      expect(result.title).toBe(createData.title);
    });

    it('should throw when user has existing active announcement', () => {
      expect(() => Announcement.create(createData, true)).toThrow(
        AnnouncementException.existingActiveAnnouncement()
      );
    });

    it('should throw when tags are empty', () => {
      const data = {
        ...createData,
        tags: [],
      };

      expect(() => Announcement.create(data, false)).toThrow(AnnouncementException.emptyTags());
    });
  });

  describe('Validate update', () => {
    let announcement: Announcement;

    beforeEach(() => {
      announcement = createValidAnnouncement();
    });

    it('should accept valid updates', () => {
      const updateValues: IUpdateAnnouncementData = {
        title: 'Updated Title',
        description: 'Updated description',
        nbWantedPlayers: 5,
        sessionDate: Math.floor(Date.now() / 1000) + 3600,
        status: AnnouncementStatus.OPEN,
        tags: [AnnouncementTag.COMPETITIVE],
        estimatedDuration: 120,
      };
      announcement.validateUpdate(updateValues, 'owner123');
    });
    it('should accept owner to cancel announcement that is open', () => {
      const updateValues: IUpdateAnnouncementData = {
        status: AnnouncementStatus.CANCELLED,
      };
      announcement.validateUpdate(updateValues, 'owner123');
    });
    it('should not allow user to update himself with full status', () => {
      const updateValues: IUpdateAnnouncementData = {
        status: AnnouncementStatus.FULL,
      };
      expect(() => announcement.validateUpdate(updateValues, 'owner123')).toThrow(
        AnnouncementException.notManualStatus(updateValues.status)
      );
    });
    it('should not allow a user not owner to update the announcement', () => {
      const updateValues: IUpdateAnnouncementData = {
        title: 'Updated Title',
      };
      expect(() => announcement.validateUpdate(updateValues, 'toto')).toThrow(
        AnnouncementException.notOwner()
      );
    });
  });

  describe('validateCanBeCancelled', () => {
    let announcement: Announcement;

    beforeEach(() => {
      announcement = createValidAnnouncement();
    });

    it('should accept owner cancelling announcement', () => {
      expect(() => announcement.validateCanBeCancelled('owner123')).not.toThrow();
    });

    it('should throw when non-owner tries to cancel', () => {
      expect(() => announcement.validateCanBeCancelled('user-2')).toThrow(
        AnnouncementException.notOwner()
      );
    });

    it('should return false when announcement is closed', () => {
      announcement.status = AnnouncementStatus.CLOSED;
      const result = announcement.validateCanBeCancelled('owner123');
      expect(result).toBe(false);
    });

    it('should return true for open announcement', () => {
      const result = announcement.validateCanBeCancelled('owner123');
      expect(result).toBe(true);
    });
  });

  describe('validateCanEdit', () => {
    let announcement: Announcement;

    beforeEach(() => {
      announcement = createValidAnnouncement();
    });

    it('should accept owner editing open announcement', () => {
      expect(() => announcement.validateCanEdit('owner123')).not.toThrow();
    });

    it('should throw when non-owner tries to edit', () => {
      expect(() => announcement.validateCanEdit('user-2')).toThrow(
        AnnouncementException.notOwner()
      );
    });

    it('should throw when trying to edit closed announcement', () => {
      announcement.status = AnnouncementStatus.CLOSED;
      expect(() => announcement.validateCanEdit('owner123')).toThrow(
        AnnouncementException.cannotEditClosedAnnouncement()
      );
    });

    it('should throw when trying to edit cancelled announcement', () => {
      announcement.status = AnnouncementStatus.CANCELLED;
      expect(() => announcement.validateCanEdit('owner123')).toThrow(
        AnnouncementException.cannotEditCancelledAnnouncement()
      );
    });

    it('should accept owner editing cancelled announcement to reopen', () => {
      announcement.status = AnnouncementStatus.CANCELLED;
      expect(() => announcement.validateCanEdit('owner123', AnnouncementStatus.OPEN)).not.toThrow();
    });
  });

  describe('areWantedPlayersFull', () => {
    it('should return true when players equal wanted players', () => {
      expect(Announcement.areWantedPlayersFull(4, 4)).toBe(true);
    });

    it('should return false when players less than wanted', () => {
      expect(Announcement.areWantedPlayersFull(3, 4)).toBe(false);
    });

    it('should return false when players more than wanted', () => {
      expect(Announcement.areWantedPlayersFull(5, 4)).toBe(false);
    });

    it('should return true for zero players and zero wanted', () => {
      expect(Announcement.areWantedPlayersFull(0, 0)).toBe(true);
    });
  });

  describe('canLeave', () => {
    let announcement: Announcement;

    beforeEach(() => {
      announcement = createValidAnnouncement({ participantIds: ['user-2'] });
    });

    it('should return true for participant who is not owner', () => {
      expect(announcement.canLeave('user-2')).toBe(true);
    });

    it('should return false for owner', () => {
      expect(announcement.canLeave('owner123')).toBe(false);
    });

    it('should return false for non-participant', () => {
      expect(announcement.canLeave('user-3')).toBe(false);
    });
  });

  describe('canJoin', () => {
    let announcement: Announcement;

    beforeEach(() => {
      announcement = createValidAnnouncement();
    });

    it('should return true for valid user', () => {
      expect(announcement.canJoin('user-2')).toBe(true);
    });

    it('should return false for owner', () => {
      expect(announcement.canJoin('owner123')).toBe(false);
    });

    it('should return false when announcement is full', () => {
      announcement.participantIds = ['u1', 'u2', 'u3', 'u4'];
      expect(announcement.canJoin('user-2')).toBe(false);
    });

    it('should return false for existing participant', () => {
      announcement.participantIds = ['user-2'];
      expect(announcement.canJoin('user-2')).toBe(false);
    });
  });

  describe('ensureCorrectStatus', () => {
    it('should return true when status changed to closed', () => {
      const pastDate = Math.floor(Date.now() / 1000) - 3600;
      const announcement = createValidAnnouncement({ sessionDate: pastDate });

      const result = announcement.ensureCorrectStatus();

      expect(result).toBe(true);
      expect(announcement.status).toBe(AnnouncementStatus.CLOSED);
    });

    it('should return true when status changed to full', () => {
      const announcement = createValidAnnouncement();
      announcement.participantIds = ['u1', 'u2', 'u3', 'u4'];

      const result = announcement.ensureCorrectStatus();

      expect(result).toBe(true);
      expect(announcement.status).toBe(AnnouncementStatus.FULL);
    });

    it('should return true when status changed from full to open', () => {
      const announcement = createValidAnnouncement({
        status: AnnouncementStatus.FULL,
        participantIds: ['u1', 'u2'],
      });

      const result = announcement.ensureCorrectStatus();

      expect(result).toBe(true);
      expect(announcement.status).toBe(AnnouncementStatus.OPEN);
    });

    it('should return false when no status change needed', () => {
      const announcement = createValidAnnouncement();

      const result = announcement.ensureCorrectStatus();

      expect(result).toBe(false);
      expect(announcement.status).toBe(AnnouncementStatus.OPEN);
    });
  });

  describe('Title validation', () => {
    it('should accept valid titles', () => {
      expect(() => Announcement['validateTitle']('Valid')).not.toThrow();
      expect(() => Announcement['validateTitle']('A'.repeat(100))).not.toThrow();
    });

    it('should throw on empty title', () => {
      expect(() => Announcement['validateTitle']('')).toThrow(AnnouncementException.emptyTitle());
      expect(() => Announcement['validateTitle']('   ')).toThrow(
        AnnouncementException.emptyTitle()
      );
    });

    it('should throw on title too short', () => {
      expect(() => Announcement['validateTitle']('Hi')).toThrow(
        AnnouncementException.titleTooShort(5)
      );
    });

    it('should throw on title too long', () => {
      expect(() => Announcement['validateTitle']('A'.repeat(101))).toThrow(
        AnnouncementException.titleTooLong(100)
      );
    });
  });

  describe('Description validation', () => {
    it('should accept valid descriptions', () => {
      expect(() => Announcement['validateDescription']('Valid desc!')).not.toThrow();
      expect(() => Announcement['validateDescription']('A'.repeat(1000))).not.toThrow();
    });

    it('should throw on empty description', () => {
      expect(() => Announcement['validateDescription']('')).toThrow(
        AnnouncementException.emptyDescription()
      );
      expect(() => Announcement['validateDescription']('   ')).toThrow(
        AnnouncementException.emptyDescription()
      );
    });

    it('should throw on description too short', () => {
      expect(() => Announcement['validateDescription']('Short')).toThrow(
        AnnouncementException.descriptionTooShort(10)
      );
    });

    it('should throw on description too long', () => {
      expect(() => Announcement['validateDescription']('A'.repeat(1001))).toThrow(
        AnnouncementException.descriptionTooLong(1000)
      );
    });
  });

  describe('Session date validation', () => {
    it('should accept valid future dates', () => {
      const futureDate = Math.floor(Date.now() / 1000) + 3600;
      expect(() => Announcement['validateSessionDate'](futureDate)).not.toThrow();
    });

    it('should throw on past dates', () => {
      const pastDate = Math.floor(Date.now() / 1000) - 3600;
      expect(() => Announcement['validateSessionDate'](pastDate)).toThrow(
        AnnouncementException.pastSessionDate()
      );
    });

    it('should throw on current time', () => {
      const now = Math.floor(Date.now() / 1000);
      expect(() => Announcement['validateSessionDate'](now)).toThrow(
        AnnouncementException.pastSessionDate()
      );
    });

    it('should throw on non-integer dates', () => {
      expect(() => Announcement['validateSessionDate'](123.45)).toThrow(
        AnnouncementException.invalidSessionDateFormat()
      );
    });

    it('should throw on dates too far in future', () => {
      const tooFar = Math.floor(Date.now() / 1000) + 366 * 24 * 60 * 60; // > 1 year
      expect(() => Announcement['validateSessionDate'](tooFar)).toThrow(
        AnnouncementException.sessionDateTooFar()
      );
    });
  });

  describe('Player count validation', () => {
    it('should accept valid player counts', () => {
      expect(() => Announcement['validateNbWantedPlayers'](4, 0)).not.toThrow();
      expect(() => Announcement['validateNbWantedPlayers'](20, 10)).not.toThrow();
    });

    it('should throw on zero or negative players', () => {
      expect(() => Announcement['validateNbWantedPlayers'](0, 0)).toThrow(
        AnnouncementException.invalidPlayerCount()
      );
      expect(() => Announcement['validateNbWantedPlayers'](-1, 0)).toThrow(
        AnnouncementException.invalidPlayerCount()
      );
    });

    it('should throw on too many players', () => {
      expect(() => Announcement['validateNbWantedPlayers'](21, 0)).toThrow(
        AnnouncementException.tooManyPlayers(20)
      );
    });

    it('should throw when reducing below current participants', () => {
      expect(() => Announcement['validateNbWantedPlayers'](3, 5)).toThrow(
        AnnouncementException.cannotReducePlayerCount()
      );
    });
  });

  describe('Status checks', () => {
    let announcement: Announcement;

    beforeEach(() => {
      announcement = createValidAnnouncement();
    });

    it('should identify open status', () => {
      expect(announcement.isOpen()).toBe(true);
      expect(announcement.isClosed()).toBe(false);
      expect(announcement.isCancelled()).toBe(false);
    });

    it('should identify if full', () => {
      announcement.participantIds = ['user1', 'user2', 'user3', 'user4'];
      expect(announcement.isFull()).toBe(true);
    });

    it('should identify if starting soon', () => {
      const soonDate = Math.floor(Date.now() / 1000) + 1800; // 30 minutes
      const announcement = createValidAnnouncement({ sessionDate: soonDate });
      expect(announcement.isStartingSoon()).toBe(true);
    });
  });

  describe('Participant management', () => {
    let announcement: Announcement;

    beforeEach(() => {
      announcement = createValidAnnouncement();
    });

    describe('canAddParticipant', () => {
      it('should allow valid participant', () => {
        expect(announcement.canAddParticipant('user-2')).toBe(true);
      });

      it('should throw when owner tries to join', () => {
        expect(() => announcement.canAddParticipant('owner123')).toThrow(
          AnnouncementException.selfJoin()
        );
      });

      it('should throw when announcement is full', () => {
        announcement.participantIds = ['u1', 'u2', 'u3', 'u4'];
        expect(() => announcement.canAddParticipant('user-2')).toThrow(
          AnnouncementException.full()
        );
      });

      it('should throw when user already joined', () => {
        announcement.participantIds = ['user-2'];
        expect(() => announcement.canAddParticipant('user-2')).toThrow(
          AnnouncementException.duplicateParticipant('user-2')
        );
      });

      it('should throw when status is not OPEN', () => {
        announcement.status = AnnouncementStatus.CLOSED;
        expect(() => announcement.canAddParticipant('user-2')).toThrow(
          AnnouncementException.invalidStatus(AnnouncementStatus.CLOSED)
        );
      });
    });

    describe('validateCanLeave', () => {
      beforeEach(() => {
        announcement.participantIds = ['user-2'];
      });

      it('should allow participant to leave', () => {
        expect(() => announcement.validateCanLeave('user-2')).not.toThrow();
      });

      it('should throw when owner tries to leave', () => {
        expect(() => announcement.validateCanLeave('owner123')).toThrow(
          AnnouncementException.cannotLeaveSelfAnnouncement()
        );
      });

      it('should throw when non-participant tries to leave', () => {
        expect(() => announcement.validateCanLeave('user-3')).toThrow(
          AnnouncementException.notParticipant()
        );
      });

      it('should throw when announcement is closed', () => {
        announcement.status = AnnouncementStatus.CLOSED;
        expect(() => announcement.validateCanLeave('user-2')).toThrow(
          AnnouncementException.cannotLeaveClosedAnnouncement()
        );
      });
    });
  });

  describe('Other Announcement Actions', () => {
    let announcement: Announcement;

    beforeEach(() => {
      announcement = createValidAnnouncement();
    });

    describe('canEdit', () => {
      it('should allow owner to edit', () => {
        expect(announcement.canEdit('owner123')).toBe(true);
      });

      it('should deny non-owner to edit', () => {
        expect(announcement.canEdit('user-2')).toBe(false);
      });

      it('should deny editing closed announcement', () => {
        announcement.status = AnnouncementStatus.CLOSED;
        expect(announcement.canEdit('owner123')).toBe(false);
      });

      it('should deny editing cancelled announcement', () => {
        announcement.status = AnnouncementStatus.CANCELLED;
        expect(announcement.canEdit('owner123')).toBe(false);
      });
    });

    describe('canCancel', () => {
      it('should allow owner to cancel', () => {
        expect(announcement.canCancel('owner123')).toBe(true);
      });

      it('should deny non-owner to cancel', () => {
        expect(announcement.canCancel('user-2')).toBe(false);
      });

      it('should deny cancelling closed announcement', () => {
        announcement.status = AnnouncementStatus.CLOSED;
        expect(announcement.canCancel('owner123')).toBe(false);
      });
    });
  });

  describe('Edge cases', () => {
    it('should handle empty participant arrays', () => {
      const announcement = createValidAnnouncement({ participantIds: [] });
      expect(announcement.participantIds).toEqual([]);
      expect(announcement.isFull()).toBe(false);
    });

    it('should handle optional estimatedDuration', () => {
      const announcement = createValidAnnouncement({ estimatedDuration: undefined });
      expect(announcement.estimatedDuration).toBe(undefined);
    });
  });
});
