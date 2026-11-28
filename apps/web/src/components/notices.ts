export const MAX_VISIBLE_NOTICES = 3;

export type NoticeBarItem = {
  id: string;
  title: string;
  detail?: string;
  isSampleData: boolean;
};

export const NOTICE_BAR_ITEMS: NoticeBarItem[] = [
  {
    id: "contact-notice",
    title:
      "প্রতিষ্ঠানের তথ্য অথবা বিজ্ঞাপন প্রকাশের জন্য যোগাযোগ করুন।📞 মোবাইল: 01602500633",
    isSampleData: false,
  },
];
