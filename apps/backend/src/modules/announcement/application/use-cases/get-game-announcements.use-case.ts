// import {
//   ANNOUNCEMENT_REPOSITORY,
//   IAnnouncementRepository,
// } from '../../domain/ports/announcement.repository.interface';
// import { Inject, Injectable } from '@nestjs/common';
// import { IAnnouncementFilters } from '@shared/src/lib/interfaces/announcement/announcement-filter.interface';
// import { IPaginationResponse } from '@shared/src';
// import { IAnnouncementWithRelations } from '@shared/src/lib/interfaces/announcement/announcement-with-relations.interface';
//
// @Injectable()
// export class GetGameAnnouncementsUseCase {
//   constructor(
//     @Inject(ANNOUNCEMENT_REPOSITORY)
//     private readonly announcementRepository: IAnnouncementRepository
//   ) {}
//
//   async execute(
//     gameId: string,
//     filters: IAnnouncementFilters
//   ): Promise<IPaginationResponse<IAnnouncementWithRelations>> {
//     return this.announcementRepository.findGameAnnouncements(gameId, filters);
//   }
// }
