import { Inject, Injectable } from '@nestjs/common';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';

@Injectable()
export class GetJoinableAnnouncementCountUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler
  ) {}

  async execute(gameId: string): Promise<number> {
    return this.announcementQueryHandler.countJoinableAnnouncements(gameId);
  }
}
