import type { ReadingSet } from '../types/reading';
import { JLPT_EXTRA_READING_SETS } from './jlptReadingSets';
import { TOEIC_EXTRA_READING_SETS } from './toeicReadingSets';

export const JLPT_N2_MOCK_SET: ReadingSet = {
  id: 'jlpt-n2-remote-work-relocation',
  exam: 'JLPT_N2',
  title: 'リモートワークの普及と地方移住の課題',
  targetTimeSec: 420,
  passages: [
    {
      id: 'jlpt-p1',
      label: '本文',
      content: [
        '近年[きんねん]、リモートワークの普及[ふきゅう]に伴[ともな]い、都市部[としぶ]から地方[ちほう]への移住[いじゅう]を検討[けんとう]する働[はたら]き手[て]が急増[きゅうぞう]している。住居費[じゅうきょひ]を抑[おさ]えながら豊[ゆた]かな自然[しぜん]環境[かんきょう]で暮[く]らせる点[てん]は、特[とく]に子育[こそだ]て世代[せだい]にとって大[おお]きな魅力[みりょく]である。',
        'ところが、実際[じっさい]に移住[いじゅう]してみても、予想外[よそうがい]の壁[かべ]に直面[ちょくめん]する人[ひと]は少[すく]なくない。医療機関[いりょうきかん]や公共交通[こうきょうこうつう]の不足[ふそく]に加[くわ]え、自動車[じどうしゃ]の維持費[いじひ]が家計[かけい]を圧迫[あっぱく]することもある。また、地域[ちいき]特有[とくゆう]の慣習[かんしゅう]や人間関係[にんげんかんけい]に馴染[なじ]めず、数年[すうねん]以内[いない]に再[ふたた]び都市部[としぶ]へ戻[もど]る事例[じれい]も目立[めだ]つ。',
        '一方[いっぽう]、多[おお]くの自治体[じちたい]は補助金[ほじょきん]の支給[しきゅう]などによって移住者[いじゅうしゃ]の呼[よ]び込[こ]みに力[ちから]を入[い]れている。しかし、金銭的[きんせんてき]な支援[しえん]だけで定着[ていちゃく]に結[むす]び付[つ]くわけではない。元[もと]からの住民[じゅうみん]と新[あら]たな移住者[いじゅうしゃ]が互[たが]いの価値観[かちかん]を理解[りかい]し合[あ]う場[ば]を設[もう]け、生活[せいかつ]基盤[きばん]を丁寧[ていねい]に整[ととの]える取[と]り組[く]みこそが不可欠[ふかけつ]なのである。',
      ].join('\n\n'),
    },
  ],
  questions: [
    {
      id: 'jlpt-q1',
      prompt: '都市部[としぶ]から地方[ちほう]への移住[いじゅう]が注目[ちゅうもく]されている背景[はいけい]として、本文[ほんぶん]に合[あ]うものはどれか。',
      options: [
        '地方[ちほう]の医療機関[いりょうきかん]や交通網[こうつうもう]が都市部[としぶ]以上[いじょう]に充実[じゅうじつ]したため。',
        '在宅勤務[ざいたくきんむ]が広[ひろ]がり、住居[じゅうきょ]コストを低[ひく]く抑[おさ]えて自然[しぜん]の中[なか]で生活[せいかつ]できるようになったため。',
        '自治体[じちたい]からの補助金[ほじょきん]だけで自動車[じどうしゃ]の維持費[いじひ]が全額[ぜんがく]まかなえるため。',
        '都市部[としぶ]での人間関係[にんげんかんけい]が希薄[きはく]になり、伝統的[でんとうてき]な地域[ちいき]慣習[かんしゅう]を求[もと]める人[ひと]が増[ふ]えたため。',
      ],
      answerIndex: 1,
      explanation:
        'Đoạn 1 nêu rõ nhờ リモートワークの普及 (làm việc từ xa phổ biến), người lao động có thể 住居費を抑えながら豊かな自然環境で暮らせる (giảm chi phí nhà ở và sống gần thiên nhiên). Các phương án khác bóp méo hoặc trái ngược với đoạn 2–3.',
    },
    {
      id: 'jlpt-q2',
      prompt: '移住後[いじゅうご]に再[ふたた]び都市部[としぶ]へ戻[もど]る人[ひと]がいる理由[りゆう]として、本文[ほんぶん]で述[の]べられていないものはどれか。',
      options: [
        '病院[びょういん]や公共交通機関[こうきょうこうつうきかん]が十分[じゅうぶん]でないこと。',
        '車[くるま]を維持[いじ]するための費用[ひよう]が負担[ふたん]になること。',
        'リモートワークの通信環境[つうしんかんきょう]が整[ととの]わず業務[ぎょうむ]ができなくなること。',
        'その土地[とち]ならではの人付[ひとづ]き合[あ]いや習慣[しゅうかん]に適応[てきおう]できないこと。',
      ],
      answerIndex: 2,
      explanation:
        'Đoạn 2 liệt kê 3 trở ngại: thiếu cơ sở y tế & giao thông công cộng (A), chi phí duy trì ô tô gây áp lực tài chính (B), không hòa nhập được với tập quán/quan hệ địa phương (D). Bài đọc KHÔNG đề cập đến đường truyền mạng hay không thể làm việc từ xa (C).',
    },
    {
      id: 'jlpt-q3',
      prompt: '地方移住[ちほういじゅう]の定着[ていちゃく]について、筆者[ひっしゃ]が最[もっと]も言[い]いたいことは何[なに]か。',
      options: [
        '自治体[じちたい]は補助金[ほじょきん]の金額[きんがく]をさらに増[ふ]やして移住者[いじゅうしゃ]を増[ふ]やすべきだ。',
        '経済的[けいざいてき]な援助[えんじょ]だけでなく、住民[じゅうみん]同士[どうし]の相互理解[そうごりかい]と生活[せいかつ]環境[かんきょう]の整備[せいび]が欠[か]かせない。',
        '移住者[いじゅうしゃ]は地方[ちほう]の慣習[かんしゅう]を優先[ゆうせん]し、自分[じぶん]の価値観[かちかん]を変[か]える必要[ひつよう]がある。',
        '公共交通[こうきょうこうつう]が整[ととの]うまで、子育[こそだ]て世代[せだい]の移住[いじゅう]は控[ひか]えるべきだ。',
      ],
      answerIndex: 1,
      explanation:
        'Câu kết đoạn 3 dùng cấu trúc nhấn mạnh「〜わけではない。〜こそが不可欠なのである」: trợ cấp tài chính đơn thuần không đủ giúp định cư lâu dài; điều không thể thiếu là tạo diễn đàn thấu hiểu giá trị giữa cư dân cũ–mới và xây dựng nền tảng đời sống.',
    },
  ],
};

export const TOEIC_MOCK_SET: ReadingSet = {
  id: 'toeic-p7-green-logistics-forum',
  exam: 'TOEIC',
  title: 'Pacific Green Logistics Forum — Exhibitor Notice & Schedule',
  targetTimeSec: 360,
  passages: [
    {
      id: 'toeic-p1-email',
      label: 'Email',
      content: [
        'To: Registered Exhibitors <exhibitors@pglforum.org>',
        'From: Hannah Morales, Operations Director <h.morales@pglforum.org>',
        'Date: October 14',
        'Subject: Revised Setup Procedures and Parking Policy — November 5 Forum',
        '',
        'Dear Exhibitors,',
        '',
        'We appreciate your participation in the upcoming Pacific Green Logistics Forum at the Harbor Convention Center. Please review several operational updates before your team arrives.',
        '',
        'First, as an incentive for early confirmation, companies that finalize booth registration prior to October 25 are eligible for complimentary underground parking during the event. Exhibitors who have already purchased the $85 daily parking pass will be reimbursed automatically to their original payment method within ten business days.',
        '',
        'Second, due to an unexpected airline schedule change affecting our keynote speaker, Dr. Kenji Takahashi, his opening address has been moved from 10:00 A.M. to 11:15 A.M. Consequently, the Zero-Emission Fleet Workshop originally placed at 11:15 A.M. has been swapped into the 10:00 A.M. slot.',
        '',
        'Finally, booth assembly begins at 7:00 A.M. on November 5, and all shipping crates must be cleared from exhibition aisles prior to the mandatory 9:30 A.M. safety inspection. Please note that requests for dedicated electrical outlets should be directed exclusively to facilities@pglforum.org rather than the general registration desk.',
        '',
        'Best regards,',
        'Hannah Morales',
        'Operations Director',
      ].join('\n'),
    },
    {
      id: 'toeic-p2-schedule',
      label: 'Schedule',
      content: [
        'PACIFIC GREEN LOGISTICS FORUM — REVISED DAY 1 SCHEDULE',
        'Date: Thursday, November 5 | Venue: Harbor Convention Center',
        '------------------------------------------------------------------',
        '07:00 – 09:30   Exhibitor Booth Setup & Crate Clearance (Main Hall)',
        '09:30 – 09:50   Fire & Safety Inspection (Exhibition Floor Closed)',
        '10:00 – 11:00   Zero-Emission Fleet Workshop — Harbor Room B*',
        '11:15 – 12:15   Opening Keynote: Dr. Kenji Takahashi — Grand Ballroom',
        '12:30 – 13:45   Executive Networking Luncheon — Bayview Terrace',
        '14:00 – 15:30   Cross-Border Customs Automation Panel — Pacific Hall A',
        '------------------------------------------------------------------',
        'IMPORTANT VENUE ADVISORIES:',
        '* Room Change: The Zero-Emission Fleet Workshop was previously assigned to Pacific Hall A and has been relocated due to audio-visual maintenance.',
        '** Parking Validation: Complimentary parking stickers must be picked up at the West Security Desk upon check-in. Underground garage access is strictly limited to passenger vehicles under 2.2 meters in height; commercial delivery vans must use the South Loading Dock ($40 flat fee, non-refundable).',
      ].join('\n'),
    },
  ],
  questions: [
    {
      id: 'toeic-q1',
      prompt: 'According to the email, what will happen to exhibitors who already paid for a daily parking pass?',
      options: [
        'They will receive a credit toward next year’s booth fee.',
        'They must submit a written receipt to the West Security Desk.',
        'They will automatically receive a refund within ten business days.',
        'They will be upgraded to space at the South Loading Dock.',
      ],
      answerIndex: 2,
      explanation:
        'Bẫy paraphrase 850+: Email ghi "will be reimbursed automatically... within ten business days". Động từ "reimbursed" tương đương với "receive a refund" ở đáp án C.',
    },
    {
      id: 'toeic-q2',
      prompt: 'Where will the session that exchanged time slots with Dr. Takahashi’s keynote be held?',
      options: [
        'Grand Ballroom',
        'Pacific Hall A',
        'Bayview Terrace',
        'Harbor Room B',
      ],
      answerIndex: 3,
      explanation:
        'Câu hỏi liên kết 2 văn bản: Email cho biết phiên đổi khung giờ với bài phát biểu của Dr. Takahashi là "Zero-Emission Fleet Workshop" (chuyển lên 10:00 A.M.). Tra sang Schedule, workshop này diễn ra tại "Harbor Room B*" (bẫy cực gắt là Pacific Hall A — phòng cũ đã bị đổi).',
    },
    {
      id: 'toeic-q3',
      prompt: 'What is indicated about an exhibitor who registered on October 20 and arrives in a 2.5-meter commercial delivery van?',
      options: [
        'The exhibitor qualifies for free parking in the underground garage.',
        'The exhibitor must pay a non-refundable $40 fee at the South Loading Dock.',
        'The exhibitor can waive the dock charge by requesting a sticker at the West Security Desk.',
        'The exhibitor will not be permitted to unload crates before 9:30 A.M.',
      ],
      answerIndex: 1,
      explanation:
        'Liên kết Email + Footnote Schedule: Dù đăng ký ngày 20/10 (trước hạn 25/10 để được miễn phí gửi xe ngầm), ghi chú ** trong Schedule nêu rõ hầm chỉ nhận xe dưới 2.2m; xe tải giao hàng thương mại bắt buộc dùng South Loading Dock với phí $40 không hoàn lại.',
    },
    {
      id: 'toeic-q4',
      prompt: 'What are exhibitors instructed to do if they require dedicated electrical hookups?',
      options: [
        'Contact the general registration desk before October 25.',
        'Notify inspectors during the 9:30 A.M. safety walk-through.',
        'Send their request specifically to facilities@pglforum.org.',
        'Wait until booth assembly concludes in the Main Hall.',
      ],
      answerIndex: 2,
      explanation:
        'Đoạn cuối Email ghi rõ: "requests for dedicated electrical outlets should be directed exclusively to facilities@pglforum.org rather than the general registration desk" ("exclusively" ↔ "specifically").',
    },
  ],
};

export const DEFAULT_READING_SETS: ReadingSet[] = [
  JLPT_N2_MOCK_SET,
  ...JLPT_EXTRA_READING_SETS,
  TOEIC_MOCK_SET,
  ...TOEIC_EXTRA_READING_SETS,
];
