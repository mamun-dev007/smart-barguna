import { SAMPLE_NOTIFICATIONS } from "./HeaderMenus";

export const MAX_VISIBLE_NOTICES = 3;

export type NoticeBarItem = {
  id: string;
  title: string;
  detail: string;
  isSampleData: true;
};

export const NOTICE_BAR_ITEMS: NoticeBarItem[] = SAMPLE_NOTIFICATIONS.map(
  (item) => ({
    id: String(item.id),
    title: item.title,
    detail: item.detail,
    isSampleData: true,
  }),
);
