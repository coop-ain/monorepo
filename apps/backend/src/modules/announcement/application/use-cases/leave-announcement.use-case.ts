// import { ANNOUNCEMENT_REPOSITORY, IAnnouncementRepository } from '../../domain/ports/announcement.repository.interface';
// import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
// import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
// import { IAnnouncementWithRelations } from '@shared/src/lib/interfaces/announcement/announcement-with-relations.interface';
//
// @Injectable()
// export class LeaveAnnouncementUseCase {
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
//     const participantIds =
//       await this.announcementRepository.findAnnouncementParticipantIds(announcementId);
//
//     if (!participantIds.includes(userId)) {
//       throw new BadRequestException('You are not a participant of this announcement');
//     }
//
//     await this.announcementRepository.leave(userId, announcementId);
//
//     if (existing.announcement.status === AnnouncementStatus.FULL) {
//       return await this.announcementRepository.update(announcementId, {
//         status: AnnouncementStatus.OPEN,
//       });
//     } else {
//       return await this.announcementRepository.findById(announcementId);
//     }
//   }
// }
