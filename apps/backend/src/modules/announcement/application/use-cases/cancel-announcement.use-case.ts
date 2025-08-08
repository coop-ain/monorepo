// import {
//   ANNOUNCEMENT_REPOSITORY,
//   IAnnouncementRepository,
// } from '../../domain/ports/announcement.repository.interface';
// import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
// import { IAnnouncementWithRelations } from '@shared/src/lib/interfaces/announcement/announcement-with-relations.interface';
// import { Announcement } from '../../domain/entities/announcement.entity';
// import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
//
// @Injectable()
// export class CancelAnnouncementUseCase {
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
//     if (!Announcement.canBeCancelled(userId, existing.owner.id, existing.announcement.status)) {
//       throw new ForbiddenException('This announcement cannot be cancelled');
//     }
//
//     return this.announcementRepository.update(announcementId, {
//       status: AnnouncementStatus.CANCELLED,
//     });
//   }
// }
