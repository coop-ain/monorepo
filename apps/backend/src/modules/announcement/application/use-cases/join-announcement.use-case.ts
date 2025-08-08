// import { Inject, Injectable, NotFoundException } from '@nestjs/common';
// import {
//   ANNOUNCEMENT_REPOSITORY,
//   IAnnouncementRepository,
// } from '../../domain/ports/announcement.repository.interface';
// import { Announcement } from '../../domain/entities/announcement.entity';
// import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
// import {
//   IAnnouncementWithRelations
// } from '@shared/src/lib/interfaces/announcement/announcement-with-relations.interface';
//
// @Injectable()
// export class JoinAnnouncementUseCase {
//   constructor(
//     @Inject(ANNOUNCEMENT_REPOSITORY)
//     private readonly announcementRepository: IAnnouncementRepository
//   ) {}
//
//   async execute(announcementId: string, userId: string): Promise<IAnnouncementWithRelations> {
//     const existing = await this.announcementRepository.findById(announcementId);
//     if (!existing) {
//       throw new NotFoundException('Announcement not found');
//     }
//
//     const participantIds = existing.participants.map(participant => participant.id);
//
//     Announcement.canAddParticipant(
//       userId,
//       existing.owner.id,
//       participantIds,
//       existing.announcement.status,
//       existing.announcement.nbWantedPlayers
//     );
//
//     await this.announcementRepository.join(userId, announcementId);
//
//     const newParticipantCount = participantIds.length + 1;
//     if (
//       Announcement.areWantedPlayersFull(newParticipantCount, existing.announcement.nbWantedPlayers)
//     ) {
//       return await this.announcementRepository.update(announcementId, {
//         status: AnnouncementStatus.FULL,
//       });
//     } else {
//       return await this.announcementRepository.findById(announcementId);
//     }
//   }
// }
