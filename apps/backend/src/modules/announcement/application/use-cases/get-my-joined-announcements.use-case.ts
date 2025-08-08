// import { IAnnouncementWithRelations } from '@shared/src/lib/interfaces/announcement/announcement-with-relations.interface';
// import { Inject, Injectable } from '@nestjs/common';
// import { ANNOUNCEMENT_REPOSITORY, IAnnouncementRepository } from '../../domain/ports/announcement.repository.interface';
// import { IAnnouncementFilters } from '@shared/src/lib/interfaces/announcement/announcement-filter.interface';
// import { IPaginationResponse } from '@shared/src';
//
// @Injectable()
// export class GetMyJoinedAnnouncementsUseCase {
//   constructor(
//     @Inject(ANNOUNCEMENT_REPOSITORY)
//     private readonly announcementRepository: IAnnouncementRepository
//   ) {}
//
//   async execute(
//     userId: string,
//     filters: IAnnouncementFilters = {}
//   ): Promise<IPaginationResponse<IAnnouncementWithRelations>> {
//     return this.announcementRepository.findJoinedAnnouncements(userId, filters);
//   }
// }
