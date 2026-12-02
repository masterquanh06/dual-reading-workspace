import type { ReadingSet } from '../types/reading';

export const TOEIC_EXTRA_READING_SETS: ReadingSet[] = [
  // 1. Vendor Invoice Discrepancy
  {
    id: 'toeic-p7-vendor-invoice',
    exam: 'TOEIC',
    title: 'Vendor Invoice Discrepancy — Email & Billing Policy',
    targetTimeSec: 360,
    passages: [
      {
        id: 'toeic-vi-p1',
        label: 'Email',
        content: [
          'To: Accounts Receivable <billing@northstarpackaging.com>',
          'From: Daniel Cho, Procurement Lead <d.cho@veridianfoods.com>',
          'Date: March 18',
          'Subject: Discrepancy on Invoice #NS-4821',
          '',
          'Dear Billing Team,',
          '',
          'We received Invoice #NS-4821 dated March 5 totaling $4,620 for our February carton shipment. However, our receiving ledger indicates that 120 recycled-fiber boxes were missing from the February 26 delivery, and we were also charged a $180 rush-handling surcharge even though our purchase order was submitted twelve days prior to shipment.',
          '',
          'Please revise the statement before we release payment. Because our quarterly audit closes on March 28, we would appreciate receiving an amended invoice no later than March 24.',
          '',
          'Regards,',
          'Daniel Cho',
        ].join('\n'),
      },
      {
        id: 'toeic-vi-p2',
        label: 'Billing Policy',
        content: [
          'NORTHSTAR PACKAGING — VENDOR BILLING & DISPUTE POLICY',
          'Effective January 1 | Section 4: Invoice Adjustments',
          '------------------------------------------------------------------',
          '1. Standard Payment Terms: Net 30 from invoice issue date.',
          '2. Rush-Handling Fee ($180): Applies exclusively to purchase orders submitted fewer than five business days before scheduled dispatch.',
          '3. Shortage Claims: Any claim for undelivered units must be reported in writing within 14 calendar days of the invoice date and accompanied by a signed warehouse tally sheet.',
          '4. Amended Invoices: Approved credit memos are issued within three business days of receiving complete documentation. Unverified disputes cannot pause standard payment deadlines.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-vi-q1',
        prompt: 'Why did Mr. Cho contact Northstar Packaging?',
        options: [
          'To request an extension on the Net 30 payment window',
          'To contest two charges before authorizing payment',
          'To place a replacement order for March 24 delivery',
          'To update Veridian Foods’ quarterly audit address',
        ],
        answerIndex: 1,
        explanation:
          'Paraphrase 850+: "Discrepancy on Invoice" + "Please revise the statement before we release payment" ↔ "contest two charges before authorizing payment" (release payment = authorize payment).',
      },
      {
        id: 'toeic-vi-q2',
        prompt: 'According to the policy, why should the $180 surcharge be removed from Invoice #NS-4821?',
        options: [
          'Recycled-fiber cartons are exempt from handling charges.',
          'The purchase order was placed well ahead of the five-business-day cutoff.',
          'All February deliveries qualified for a seasonal fee waiver.',
          'Mr. Cho submitted a signed tally sheet with his email.',
        ],
        answerIndex: 1,
        explanation:
          'Liên kết 2 đoạn: Policy Mục 2 quy định phí $180 chỉ áp dụng cho đơn đặt ít hơn 5 ngày làm việc trước khi giao ("fewer than five business days"); Email nêu đơn đặt trước tới 12 ngày ("twelve days prior to shipment") → đủ điều kiện gỡ phí.',
      },
      {
        id: 'toeic-vi-q3',
        prompt: 'What additional item must Mr. Cho provide for Northstar Packaging to process the missing-box claim?',
        options: [
          'A revised quarterly audit report',
          'A signed warehouse tally sheet',
          'Proof of partial payment before March 24',
          'A copy of the January 1 billing policy',
        ],
        answerIndex: 1,
        explanation:
          'Liên kết Email + Policy Mục 3: Mr. Cho báo thiếu 120 thùng vào ngày 18/3 (trong hạn 14 ngày từ hóa đơn ngày 5/3), nhưng Mục 3 bắt buộc kèm "a signed warehouse tally sheet" mà email chưa nhắc tới.',
      },
      {
        id: 'toeic-vi-q4',
        prompt: 'If Mr. Cho submits complete documentation on March 19, when is the latest he can expect an approved credit memo?',
        options: [
          'March 20',
          'Within three business days',
          'March 28',
          'Thirty days after March 5',
        ],
        answerIndex: 1,
        explanation:
          'Policy Mục 4 nêu: "Approved credit memos are issued within three business days of receiving complete documentation" (đáp án B).',
      },
    ],
  },

  // 2. Office HVAC Upgrade
  {
    id: 'toeic-p7-office-hvac',
    exam: 'TOEIC',
    title: 'Office HVAC Upgrade — Memo & Floor Closure Schedule',
    targetTimeSec: 360,
    passages: [
      {
        id: 'toeic-hvac-p1',
        label: 'Memo',
        content: [
          'MEMORANDUM',
          'To: All Riverfront Tower Tenants',
          'From: Building Operations Office',
          'Date: June 2',
          'Subject: Phased Air-Conditioning Duct Replacement',
          '',
          'To improve energy efficiency ahead of peak summer temperatures, contractors will replace main air-handling units across floors 4 through 9 over the next two weeks. While technicians work on a given floor, all suites on that level will be inaccessible for safety reasons.',
          '',
          'Tenants whose suites are affected may reserve temporary hot-desks in the Mezzanine Business Lounge at no charge through the tenant portal at least 24 hours in advance. Please note that freight elevator access will be restricted exclusively to maintenance crews between 8:00 A.M. and 4:00 P.M. on all retrofit days.',
        ].join('\n'),
      },
      {
        id: 'toeic-hvac-p2',
        label: 'Schedule',
        content: [
          'RIVERFRONT TOWER — HVAC RETROFIT CLOSURE SCHEDULE',
          '------------------------------------------------------------------',
          'June 9  (Mon)   Floors 4 & 5   Complete closure (07:30 – 18:00)',
          'June 10 (Tue)   Floors 6 & 7   Complete closure (07:30 – 18:00)',
          'June 12 (Thu)   Floor 8        Complete closure (07:30 – 18:00)*',
          'June 13 (Fri)   Floor 9        Complete closure (07:30 – 18:00)',
          '------------------------------------------------------------------',
          '*Update: Floor 8 work was originally slated for June 11, but was postponed by one day to accommodate Apex Legal Group’s board arbitration hearing.',
          '**Mezzanine Business Lounge capacity is capped at 40 workstations; overflow seating is available at the North Annex (2nd Floor) without prior booking.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-hvac-q1',
        prompt: 'What is the main purpose of the memo?',
        options: [
          'To announce a permanent relocation of the Mezzanine Lounge',
          'To inform tenants of temporary floor closures during HVAC upgrades',
          'To solicit contractor bids for air-handling equipment',
          'To advertise discounted summer office leases',
        ],
        answerIndex: 1,
        explanation:
          'Paraphrase: "suites on that level will be inaccessible" ↔ "temporary floor closures"; "Air-Conditioning Duct Replacement" ↔ "HVAC upgrades".',
      },
      {
        id: 'toeic-hvac-q2',
        prompt: 'On which floor is Apex Legal Group most likely located?',
        options: ['Floor 4', 'Floor 6', 'Floor 8', 'Floor 9'],
        answerIndex: 2,
        explanation:
          'Ghi chú * trong Schedule: "Floor 8 work was originally slated for June 11, but was postponed by one day to accommodate Apex Legal Group’s board arbitration hearing" → Apex Legal Group nằm ở Floor 8.',
      },
      {
        id: 'toeic-hvac-q3',
        prompt: 'What can a tenant on Floor 6 do if the Mezzanine Business Lounge is fully booked on June 10?',
        options: [
          'Work inside their Floor 6 suite after 4:00 P.M.',
          'Use overflow workstations on the second floor without a reservation',
          'Request freight elevator access to move desks to Floor 9',
          'Reschedule the HVAC installation through the tenant portal',
        ],
        answerIndex: 1,
        explanation:
          'Liên kết Memo + Schedule **: Dù Memo yêu cầu đặt trước 24h cho Mezzanine Lounge, ghi chú ** trong Schedule nêu rõ khi hết 40 chỗ thì "overflow seating is available at the North Annex (2nd Floor) without prior booking" ("without prior booking" ↔ "without a reservation").',
      },
      {
        id: 'toeic-hvac-q4',
        prompt: 'What is indicated about the freight elevator on June 13?',
        options: [
          'It will be closed for repairs all day.',
          'Tenants may use it after 4:00 P.M.',
          'It is reserved exclusively for Apex Legal Group.',
          'It requires 24-hour advance portal registration.',
        ],
        answerIndex: 1,
        explanation:
          'Memo đoạn 2: "restricted exclusively to maintenance crews between 8:00 A.M. and 4:00 P.M. on all retrofit days" → ngoài khung 8:00–16:00 (sau 4:00 P.M.) khách thuê được sử dụng.',
      },
    ],
  },

  // 3. Corporate Software Migration
  {
    id: 'toeic-p7-software-migration',
    exam: 'TOEIC',
    title: 'Corporate Software Migration — IT Announcement & FAQ',
    targetTimeSec: 360,
    passages: [
      {
        id: 'toeic-sw-p1',
        label: 'IT Announcement',
        content: [
          'INTERNAL IT BULLETIN — AUGUST 4',
          'Subject: Transition from Legacy MailPro to CloudSuite Workspace',
          '',
          'All regional offices will migrate from Legacy MailPro to CloudSuite Workspace during the weekend of August 16–17. Starting at 6:00 P.M. on Friday, August 15, MailPro accounts will enter read-only mode so engineers can synchronize historical threads.',
          '',
          'Employees must complete the 20-minute onboarding module on the Learning Hub prior to August 15 in order to receive multi-factor authentication credentials automatically on Monday morning. Staff traveling abroad during the cutover weekend should download their offline itinerary packets beforehand.',
        ].join('\n'),
      },
      {
        id: 'toeic-sw-p2',
        label: 'Support FAQ',
        content: [
          'CLOUDSUITE MIGRATION — FREQUENTLY ASKED QUESTIONS',
          '------------------------------------------------------------------',
          'Q1: Will archived folders from MailPro transfer automatically?',
          'A: Emails from the past 24 months will migrate automatically. Older archives remain accessible in read-only mode through the Legacy Vault portal until November 30, after which unexported files will be purged.',
          '',
          'Q2: What if I miss the August 15 training deadline?',
          'A: Employees who do not complete the Learning Hub module on time will not receive automated credentials; instead, they must submit an identity verification ticket to the IT Helpdesk (average turnaround: 4 business hours).',
          '',
          'Q3: Are personal calendar rules carried over?',
          'A: Shared team calendars migrate seamlessly, but custom inbox sorting filters must be recreated manually inside CloudSuite.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-sw-q1',
        prompt: 'What will happen to Legacy MailPro starting Friday evening on August 15?',
        options: [
          'All emails older than two years will be permanently deleted.',
          'Users will be able to view messages but unable to send new ones.',
          'Shared team calendars will be disconnected permanently.',
          'The Learning Hub will close for scheduled maintenance.',
        ],
        answerIndex: 1,
        explanation:
          'Paraphrase 850+: "enter read-only mode" ↔ "able to view messages but unable to send new ones". Bẫy ở A: dữ liệu > 24 tháng chỉ bị xóa sau 30/11 (FAQ Q1).',
      },
      {
        id: 'toeic-sw-q2',
        prompt: 'What must an employee do if they fail to finish the 20-minute module before August 15?',
        options: [
          'Wait until November 30 for the next migration batch',
          'File a verification ticket with the IT Helpdesk to obtain access',
          'Download an offline itinerary packet from MailPro',
          'Recreate all shared team calendars manually',
        ],
        answerIndex: 1,
        explanation:
          'Liên kết Announcement + FAQ Q2: Không học xong trước 15/8 sẽ không nhận credentials tự động mà phải "submit an identity verification ticket to the IT Helpdesk" ("submit" ↔ "file").',
      },
      {
        id: 'toeic-sw-q3',
        prompt: 'Which item will NOT transfer automatically into CloudSuite Workspace?',
        options: [
          'Shared team calendars',
          'Inbox messages received 10 months ago',
          'Personalized email sorting filters',
          'Multi-factor authentication for staff who completed training on time',
        ],
        answerIndex: 2,
        explanation:
          'FAQ Q3 nêu rõ: "custom inbox sorting filters must be recreated manually" ("custom" ↔ "personalized").',
      },
      {
        id: 'toeic-sw-q4',
        prompt: 'What should staff with three-year-old project emails do before November 30?',
        options: [
          'Forward them back into MailPro before August 15',
          'Export them from the Legacy Vault portal to avoid permanent deletion',
          'Ask the Helpdesk to extend read-only mode indefinitely',
          'Move them into a shared team calendar',
        ],
        answerIndex: 1,
        explanation:
          'FAQ Q1: Email quá 24 tháng nằm ở Legacy Vault tới 30/11, "after which unexported files will be purged" ("purged" ↔ "permanent deletion").',
      },
    ],
  },

  // 4. Trade Show Booth Reservation
  {
    id: 'toeic-p7-trade-show-booth',
    exam: 'TOEIC',
    title: 'Trade Show Booth Reservation — Order Form & Organizer Email',
    targetTimeSec: 360,
    passages: [
      {
        id: 'toeic-ts-p1',
        label: 'Order Form',
        content: [
          'MIDWEST MEDTECH EXPO — EXHIBITOR SPACE ORDER FORM',
          'Submitted: April 3 | Order Ref: MME-2094',
          '------------------------------------------------------------------',
          'Company: Solis Diagnostics Inc.',
          'Contact: Elena Rostova (e.rostova@solisdiag.com)',
          'Package Selected: Corner Premium Booth (3m x 6m) — $3,400',
          'Requested Booth Location: Zone C, Aisle 2 (near Main Entrance)',
          'Add-Ons Requested:',
          '  [x] High-Speed Dedicated Wi-Fi Line .............. $250',
          '  [x] 55-inch Mounted Display Monitor .............. $320',
          '  [ ] Lead-Scanner Handheld Devices (2 units) ...... $180',
          'Deposit Paid (50%): $1,985  |  Balance Due: May 10',
        ].join('\n'),
      },
      {
        id: 'toeic-ts-p2',
        label: 'Email',
        content: [
          'To: Elena Rostova <e.rostova@solisdiag.com>',
          'From: Marcus Webb, Exhibitor Relations <m.webb@midwestmedtech.org>',
          'Date: April 7',
          'Subject: Confirmation & Space Update — Order #MME-2094',
          '',
          'Dear Ms. Rostova,',
          '',
          'Thank you for reserving a Corner Premium Booth for the Midwest MedTech Expo. We have logged your 50% deposit and scheduled installation of both add-ons you checked on your order form.',
          '',
          'Unfortunately, all corner spaces along Zone C, Aisle 2 were allocated prior to receipt of your form. We have therefore assigned Solis Diagnostics to Zone B, Aisle 1, directly adjacent to the Keynote Demo Stage, at no additional cost. Because this tier includes two complimentary lead-scanner rentals this year, we have added them to your account automatically. Kindly settle the remaining balance by May 10 to retain your placement.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-ts-q1',
        prompt: 'Why could Solis Diagnostics NOT be placed in Zone C, Aisle 2?',
        options: [
          'That section does not support high-speed Wi-Fi lines.',
          'All corner booths in that area had already been taken.',
          'Ms. Rostova submitted the deposit after May 10.',
          'The Keynote Demo Stage was relocated into Zone C.',
        ],
        answerIndex: 1,
        explanation:
          'Paraphrase: "allocated prior to receipt of your form" ↔ "had already been taken".',
      },
      {
        id: 'toeic-ts-q2',
        prompt: 'How much did Solis Diagnostics pay in total for the add-ons it originally checked on the form?',
        options: ['$250', '$320', '$570', '$750'],
        answerIndex: 2,
        explanation:
          'Order Form: Solis tick chọn 2 hạng mục: Wi-Fi ($250) + Display Monitor ($320) = $570 (Lead-Scanner không tick; Email xác nhận thêm 2 máy quét miễn phí nên không cộng tiền).',
      },
      {
        id: 'toeic-ts-q3',
        prompt: 'What is true about the lead-scanner handheld devices for Solis Diagnostics?',
        options: [
          'Ms. Rostova must pay an extra $180 before May 10.',
          'They will be provided free of charge as part of the Corner Premium package.',
          'They are unavailable in Zone B, Aisle 1.',
          'They were declined by Exhibitor Relations.',
        ],
        answerIndex: 1,
        explanation:
          'Liên kết Order Form + Email: Trên Form Ms. Rostova bỏ trống mục $180, nhưng Email thông báo hạng Corner Premium năm nay tặng kèm "two complimentary lead-scanner rentals" ("complimentary" ↔ "free of charge").',
      },
      {
        id: 'toeic-ts-q4',
        prompt: 'Where will Solis Diagnostics’ booth be situated at the expo?',
        options: [
          'Near the Main Entrance in Zone C',
          'Next to the Keynote Demo Stage in Zone B',
          'Inside the Exhibitor Relations Lounge',
          'At the back of Aisle 2 in Zone C',
        ],
        answerIndex: 1,
        explanation:
          'Paraphrase: "directly adjacent to the Keynote Demo Stage" ↔ "Next to the Keynote Demo Stage" (adjacent = next to).',
      },
    ],
  },

  // 5. Commercial Lease Renewal
  {
    id: 'toeic-p7-commercial-lease',
    exam: 'TOEIC',
    title: 'Commercial Lease Renewal — Letter & Rent Adjustment Table',
    targetTimeSec: 360,
    passages: [
      {
        id: 'toeic-cl-p1',
        label: 'Letter',
        content: [
          'CRESTVIEW COMMERCIAL PROPERTIES',
          'September 12',
          '',
          'Ms. Priya Nair, Managing Partner',
          'Beacon Design Studio — Suite 310 (1,500 sq. ft.)',
          '',
          'Dear Ms. Nair,',
          '',
          'Your current three-year lease for Suite 310 expires on December 31. We truly value Beacon Design Studio as a long-term tenant and would like to invite you to renew under our updated rate schedule enclosed below.',
          '',
          'Tenants who execute a multi-year renewal agreement prior to October 31 will have the standard $650 lease-processing charge waived and will receive one month of complimentary basement storage access. Should you intend to vacate at year-end instead, please notify our office in writing at least 60 days ahead of lease expiration.',
          '',
          'Sincerely,',
          'Arthur Pendelton, Leasing Director',
        ].join('\n'),
      },
      {
        id: 'toeic-cl-p2',
        label: 'Rate Table',
        content: [
          'CRESTVIEW PROPERTIES — SUITE 310 RENEWAL OPTIONS (EFFECTIVE JAN 1)',
          '------------------------------------------------------------------',
          'Term Option        Monthly Base Rent   Annual Escalation   Tenant Improvement Credit',
          '1-Year Renewal     $4,500 / month      N/A                 None',
          '3-Year Renewal     $4,250 / month      2.5% per year       $3,000*',
          '5-Year Renewal     $4,050 / month      2.0% per year       $6,500*',
          '------------------------------------------------------------------',
          '*Improvement credit may be applied solely toward interior lighting, flooring, or acoustic paneling approved by building management and expires 12 months after lease commencement.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-cl-q1',
        prompt: 'By when must Ms. Nair notify Crestview Properties if Beacon Design Studio decides NOT to renew?',
        options: [
          'October 15',
          'October 31',
          'November 1',
          'December 31',
        ],
        answerIndex: 2,
        explanation:
          'Thư ghi hợp đồng hết hạn ngày 31/12 và yêu cầu báo trước bằng văn bản ít nhất 60 ngày ("at least 60 days ahead of lease expiration"): 31 ngày tháng 12 + 29/30 ngày tháng 11 → hạn chót là đầu tháng 11 (November 1; October 31 là hạn nhận ưu đãi miễn phí xử lý khi gia hạn nhiều năm).',
      },
      {
        id: 'toeic-cl-q2',
        prompt: 'What incentive does Beacon Design Studio forfeit if it chooses the 1-Year Renewal on October 20?',
        options: [
          'The $650 processing fee waiver and free storage month',
          'Access to Suite 310 during December',
          'The right to pay monthly base rent',
          'Written notice of lease expiration',
        ],
        answerIndex: 0,
        explanation:
          'Liên kết Letter + Rate Table: Thư nêu ưu đãi miễn phí $650 và 1 tháng kho miễn phí chỉ áp dụng cho "a multi-year renewal agreement" (gia hạn nhiều năm: 3 năm hoặc 5 năm). Chọn gói 1 năm dù ký trước 31/10 vẫn mất ưu đãi này ("forfeit" ↔ không được hưởng).',
      },
      {
        id: 'toeic-cl-q3',
        prompt: 'Under the 3-Year Renewal option, what can the $3,000 credit be used for?',
        options: [
          'Reducing the first month’s base rent',
          'Paying the $650 lease-processing charge',
          'Upgrading approved interior flooring or acoustic panels',
          'Renting additional basement storage space',
        ],
        answerIndex: 2,
        explanation:
          'Ghi chú * ở Rate Table: "applied solely toward interior lighting, flooring, or acoustic paneling approved by building management" ("solely" ↔ chỉ dành cho).',
      },
      {
        id: 'toeic-cl-q4',
        prompt: 'How much monthly base rent would Beacon Design Studio save in Year 1 by selecting the 5-Year Renewal instead of the 1-Year Renewal?',
        options: ['$200', '$250', '$450', '$650'],
        answerIndex: 2,
        explanation:
          'Rate Table: Gói 1 năm là $4,500/tháng; gói 5 năm là $4,050/tháng → chênh lệch tiết kiệm mỗi tháng trong năm đầu = $4,500 - $4,050 = $450.',
      },
    ],
  },

  // 6. Warehouse Shipping Delay
  {
    id: 'toeic-p7-shipping-delay',
    exam: 'TOEIC',
    title: 'Warehouse Shipping Delay — Customer Inquiry & Carrier Notice',
    targetTimeSec: 360,
    passages: [
      {
        id: 'toeic-sd-p1',
        label: 'Inquiry',
        content: [
          'To: Customer Support <support@nordicbrewgear.com>',
          'From: Tomoko Sato, Café Owner <t.sato@kissa-amber.jp>',
          'Date: November 11',
          'Subject: Urgent — Missing Espresso Grinders (Order #NB-7740)',
          '',
          'Hello Support Team,',
          '',
          'We ordered three commercial espresso grinders (Order #NB-7740) on November 4 with Expedited Air Courier selected so they would arrive ahead of our café’s grand opening on November 15. The tracking portal has shown the parcel stuck at the Osaka Customs Hub since November 8 with no further scans.',
          '',
          'Could you verify whether the shipment will clear in time for Friday, November 15? If not, we may need to rent backup machines locally.',
          '',
          'Thank you,',
          'Tomoko Sato',
        ].join('\n'),
      },
      {
        id: 'toeic-sd-p2',
        label: 'Carrier Notice',
        content: [
          'SKYBRIDGE EXPRESS FREIGHT — SERVICE ADVISORY #SB-119',
          'Issued: November 10 | Affected Region: Kansai / Osaka Hub',
          '------------------------------------------------------------------',
          'Due to mandatory x-ray scanner calibration at the Osaka Customs Hub from November 8 to November 10, international commercial parcels routed via Expedited Air Courier are experiencing a 48-hour clearance backlog.',
          '',
          'Normal sorting resumed at 6:00 A.M. on November 11. Shipments delayed at Osaka are scheduled for priority delivery between November 13 and November 14. Customers who paid for Expedited Air Courier on shipments arriving more than 24 hours past their original promise date are eligible for a 50% shipping fee refund through their merchant.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-sd-q1',
        prompt: 'Why is Ms. Sato concerned about Order #NB-7740?',
        options: [
          'She received the wrong model of espresso grinders.',
          'Tracking updates stopped while her café opening date is approaching.',
          'Her credit card was billed twice for Expedited Air Courier.',
          'Skybridge Express lost her customs invoice.',
        ],
        answerIndex: 1,
        explanation:
          'Paraphrase: "no further scans" ↔ "Tracking updates stopped"; "ahead of our café’s grand opening on November 15" ↔ "opening date is approaching".',
      },
      {
        id: 'toeic-sd-q2',
        prompt: 'According to the carrier notice, what caused the backlog at the Osaka Customs Hub?',
        options: [
          'Severe coastal weather grounding cargo aircraft',
          'Required calibration of security scanning equipment',
          'A temporary shortage of local delivery vans',
          'Incorrect customs labels printed by Nordic Brew Gear',
        ],
        answerIndex: 1,
        explanation:
          'Paraphrase: "mandatory x-ray scanner calibration" ↔ "Required calibration of security scanning equipment" (mandatory = required).',
      },
      {
        id: 'toeic-sd-q3',
        prompt: 'Based on both documents, will Ms. Sato likely need to rent backup grinders for November 15?',
        options: [
          'Yes, because sorting will not resume until November 16.',
          'Yes, because commercial parcels are excluded from priority delivery.',
          'Probably not, as delayed Osaka shipments are slated to arrive by November 14.',
          'Probably not, because she already received two machines on November 8.',
        ],
        answerIndex: 2,
        explanation:
          'Liên kết 2 đoạn: Ms. Sato khai trương ngày 15/11; Carrier Notice thông báo hàng bị kẹt tại Osaka sẽ được giao ưu tiên trong ngày 13–14/11 ("between November 13 and November 14") → kịp trước ngày khai trương.',
      },
      {
        id: 'toeic-sd-q4',
        prompt: 'How should Ms. Sato pursue a partial shipping refund if her delivery arrives over 24 hours late?',
        options: [
          'Submit a claim directly at the Osaka Customs Hub',
          'Request it through Nordic Brew Gear',
          'Cancel Order #NB-7740 before November 13',
          'Apply a voucher to her next Skybridge Express flight',
        ],
        answerIndex: 1,
        explanation:
          'Carrier Notice câu cuối: "eligible for a 50% shipping fee refund through their merchant" — merchant bán hàng trong Inquiry là Nordic Brew Gear.',
      },
    ],
  },

  // 7. Employee Wellness Reimbursement
  {
    id: 'toeic-p7-wellness-reimbursement',
    exam: 'TOEIC',
    title: 'Employee Wellness Reimbursement — Policy Memo & Claim Receipt',
    targetTimeSec: 360,
    passages: [
      {
        id: 'toeic-wr-p1',
        label: 'Policy Memo',
        content: [
          'HUMAN RESOURCES POLICY UPDATE — WELLNESS STIPEND',
          'Effective: January 1 | Applies to Full-Time Staff (90+ Days Tenure)',
          '------------------------------------------------------------------',
          'Brightpath Consulting reimburses eligible employees up to $600 per calendar year for approved wellness expenses:',
          '  • Eligible: Gym memberships, yoga/pilates classes, swimming passes, and ergonomic home-office chairs.',
          '  • Ineligible: Athletic apparel, nutritional supplements, wearable fitness trackers, and initiation/sign-up fees.',
          '',
          'Claims must be uploaded to the HR Benefits Portal within 45 days of the purchase date, accompanied by an itemized receipt displaying the employee’s name. Approved reimbursements are deposited with the second payroll cycle of the following month.',
        ].join('\n'),
      },
      {
        id: 'toeic-wr-p2',
        label: 'Receipt',
        content: [
          'HARBORVIEW ATHLETIC CLUB — ITEMIZED RECEIPT',
          'Receipt #: HAC-90312  |  Purchase Date: February 14',
          'Member Name: Kevin Alvarez',
          '------------------------------------------------------------------',
          'New Member Initiation Fee ............................ $75.00',
          'Quarterly Gym Membership (Feb 15 – May 14) .......... $270.00',
          'Club Branded Training T-Shirt ........................ $35.00',
          'Guided Yoga 5-Class Pack ............................ $110.00',
          '------------------------------------------------------------------',
          'Total Charged to Visa ****4418 ...................... $490.00',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-wr-q1',
        prompt: 'Who qualifies for Brightpath Consulting’s annual wellness stipend?',
        options: [
          'All part-time and seasonal interns from their start date',
          'Full-time employees who have worked at the company for at least 90 days',
          'Any staff member who purchases an ergonomic chair before January 1',
          'Managers who upload claims before the second payroll cycle',
        ],
        answerIndex: 1,
        explanation:
          'Paraphrase: "Full-Time Staff (90+ Days Tenure)" ↔ "Full-time employees who have worked at the company for at least 90 days".',
      },
      {
        id: 'toeic-wr-q2',
        prompt: 'Assuming Mr. Alvarez meets tenure requirements and has made no prior claims this year, how much of Receipt #HAC-90312 will be reimbursed?',
        options: ['$270.00', '$380.00', '$455.00', '$490.00'],
        answerIndex: 1,
        explanation:
          'Liên kết Policy + Receipt (câu tính toán bẫy cực gắt 900+): Initiation Fee ($75) và Athletic Apparel / T-Shirt ($35) nằm trong danh sách Ineligible. Chỉ 2 mục hợp lệ: Quarterly Gym Membership ($270) + Guided Yoga 5-Class Pack ($110) = $380.00.',
      },
      {
        id: 'toeic-wr-q3',
        prompt: 'What is the deadline for Mr. Alvarez to submit Receipt #HAC-90312 on the HR Benefits Portal?',
        options: [
          'Within 14 days of February 14',
          'Within 45 days of February 14',
          'By May 14 when the membership ends',
          'Before December 31 of the calendar year',
        ],
        answerIndex: 1,
        explanation:
          'Policy Memo: "uploaded to the HR Benefits Portal within 45 days of the purchase date" + Receipt ghi Purchase Date: February 14.',
      },
      {
        id: 'toeic-wr-q4',
        prompt: 'If Mr. Alvarez submits his claim on February 20 and it is approved, when will he receive the funds?',
        options: [
          'Immediately via a credit to Visa ****4418',
          'On the last business day of February',
          'During the second payroll cycle in March',
          'At the end of the quarterly membership period',
        ],
        answerIndex: 2,
        explanation:
          'Policy Memo câu cuối: "deposited with the second payroll cycle of the following month" — nộp tháng 2 thì tháng kế tiếp là tháng 3 (second payroll cycle in March).',
      },
    ],
  },

  // 8. Hotel Group Booking Change
  {
    id: 'toeic-p7-hotel-group-booking',
    exam: 'TOEIC',
    title: 'Hotel Group Booking Change — Confirmation & Coordinator Email',
    targetTimeSec: 360,
    passages: [
      {
        id: 'toeic-hb-p1',
        label: 'Confirmation',
        content: [
          'GRAND CEDAR HOTEL — GROUP RESERVATION CONFIRMATION',
          'Block Code: GCH-5518  |  Issued: July 2',
          '------------------------------------------------------------------',
          'Organization: Meridian Biotech Symposium',
          'Check-In: September 18  |  Check-Out: September 20 (2 Nights)',
          'Rooms Reserved: 25 Deluxe King Rooms @ $210 / night',
          'Meeting Space: Maple Boardroom (Sept 19, 09:00 – 17:00) — Included',
          'Attrition & Cancellation Terms:',
          '  • Room count may be reduced by up to 20% without penalty until August 25.',
          '  • Reductions exceeding 20%, or any change after August 25, incur a one-night room charge per dropped room.',
          '  • Final guest name roster is due September 4.',
        ].join('\n'),
      },
      {
        id: 'toeic-hb-p2',
        label: 'Email',
        content: [
          'To: Group Sales Desk <groups@grandcedarhotel.com>',
          'From: Victor Lin, Event Coordinator <v.lin@meridianbio.com>',
          'Date: August 19',
          'Subject: Headcount Revision & Room Request — Block #GCH-5518',
          '',
          'Dear Group Sales Team,',
          '',
          'Two regional delegations have shifted to virtual attendance, so we need to trim our room block from 25 rooms down to 18 Deluxe King Rooms for September 18–20. In addition, because our keynote panel will now host 45 attendees, the Maple Boardroom (capacity 30) is no longer large enough; please let us know whether a larger meeting room is open on September 19.',
          '',
          'We will send the completed attendee name list by September 2, ahead of your cutoff.',
          '',
          'Best,',
          'Victor Lin',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-hb-q1',
        prompt: 'Why is Mr. Lin requesting a different meeting space for September 19?',
        options: [
          'The Maple Boardroom lacks video-conferencing equipment.',
          'Expected panel attendance exceeds the Maple Boardroom’s seating limit.',
          'Two regional delegations asked to meet on September 18 instead.',
          'He wants to eliminate the meeting space to save on room fees.',
        ],
        answerIndex: 1,
        explanation:
          'Paraphrase: "host 45 attendees, the Maple Boardroom (capacity 30) is no longer large enough" ↔ "exceeds the seating limit".',
      },
      {
        id: 'toeic-hb-q2',
        prompt: 'Based on the attrition terms, how many dropped rooms will incur a penalty fee for Meridian Biotech?',
        options: ['0 rooms', '2 rooms', '5 rooms', '7 rooms'],
        answerIndex: 1,
        explanation:
          'Liên kết 2 đoạn (bẫy tính % chuẩn 900+): Đặt ban đầu 25 phòng, báo giảm ngày 19/8 (trước hạn 25/8). Được giảm miễn phí tối đa 20% của 25 phòng = 5 phòng. Mr. Lin giảm từ 25 xuống 18 phòng = giảm 7 phòng → vượt mức miễn phí đúng 7 - 5 = 2 phòng bị phạt ($210/phòng).',
      },
      {
        id: 'toeic-hb-q3',
        prompt: 'What is indicated about Meridian Biotech’s guest name roster?',
        options: [
          'It was already attached to the August 19 email.',
          'It will be delivered two days prior to the hotel’s deadline.',
          'It is delayed because of virtual attendees.',
          'It cannot be modified after August 25.',
        ],
        answerIndex: 1,
        explanation:
          'Liên kết Confirmation + Email: Hạn nộp danh sách là September 4; Mr. Lin hẹn gửi vào September 2 → sớm hơn hạn 2 ngày ("two days prior to the deadline").',
      },
      {
        id: 'toeic-hb-q4',
        prompt: 'In the email, the word "trim" in paragraph 1 is closest in meaning to:',
        options: ['decorate', 'reduce', 'inspect', 'confirm'],
        answerIndex: 1,
        explanation:
          'Ngữ cảnh "trim our room block from 25 rooms down to 18" — động từ "trim" mang nghĩa cắt giảm ("reduce").',
      },
    ],
  },

  // 9. Product Recall & Replacement
  {
    id: 'toeic-p7-product-recall',
    exam: 'TOEIC',
    title: 'Product Recall & Replacement — Press Release & Service Notice',
    targetTimeSec: 360,
    passages: [
      {
        id: 'toeic-pr-p1',
        label: 'Press Release',
        content: [
          'FOR IMMEDIATE RELEASE — MAY 6',
          'AEROFLOW APPLIANCES ISSUES VOLUNTARY RECALL FOR SMART PURIFIER SERIES',
          '',
          'AeroFlow Appliances today announced a voluntary safety recall covering approximately 14,000 units of its AirPure X400 portable air purifiers manufactured between October 2024 and January 2025 (serial prefixes AF-2410 through AF-2501). A faulty power regulator inside affected batches may overheat during continuous overnight operation.',
          '',
          'No injuries have been reported. Owners of affected serial numbers are advised to unplug the appliance immediately and visit an authorized service center or register online at recall.aeroflow.com for a complimentary upgraded replacement unit or a full purchase refund. Models AirPure X300 and X500 are unaffected.',
        ].join('\n'),
      },
      {
        id: 'toeic-pr-p2',
        label: 'Service Notice',
        content: [
          'METRO APPLIANCE CARE (AUTHORIZED AEROFLOW SERVICE PARTNER)',
          'Notice to Walk-In Customers — AirPure X400 Recall Processing',
          '------------------------------------------------------------------',
          '• Drop-off Hours: Mon–Sat, 09:00 – 17:30 (No appointment required for recall verification).',
          '• Original sales receipts are NOT required to receive a replacement X400 unit; technicians will confirm eligibility strictly via the serial label on the underside of the base.',
          '• Customers selecting a full cash/card refund instead of a replacement MUST submit their claim through recall.aeroflow.com, as regional service partners handle hardware exchanges only.',
          '• Replacement stock arrives weekly on Tuesdays; walk-in exchanges are fulfilled on a first-come, first-served basis.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-pr-q1',
        prompt: 'Why is AeroFlow Appliances recalling certain AirPure X400 purifiers?',
        options: [
          'Several customers reported minor burns during nighttime use.',
          'A defective internal component poses an overheating hazard.',
          'Filter cartridges from October 2024 fail to trap allergens.',
          'The X400 model is being discontinued in favor of the X500.',
        ],
        answerIndex: 1,
        explanation:
          'Paraphrase: "A faulty power regulator... may overheat" ↔ "defective internal component poses an overheating hazard" (faulty = defective). Bẫy ở A: Press Release ghi rõ "No injuries have been reported".',
      },
      {
        id: 'toeic-pr-q2',
        prompt: 'Which customer is eligible for a complimentary replacement under this recall?',
        options: [
          'An owner of an AirPure X500 purchased in December 2024',
          'An owner of an AirPure X400 with serial number AF-2411-8821 and no receipt',
          'An owner of an AirPure X400 with serial number AF-2504-1102',
          'An owner of an AirPure X300 bought at Metro Appliance Care',
        ],
        answerIndex: 1,
        explanation:
          'Liên kết 2 đoạn: Press Release quy định mã thuộc dải AF-2410 đến AF-2501 (nên AF-2411 hợp lệ, AF-2504 và X300/X500 không thuộc diện thu hồi); Service Notice xác nhận KHÔNG cần hóa đơn gốc ("Original sales receipts are NOT required").',
      },
      {
        id: 'toeic-pr-q3',
        prompt: 'What must a customer do if they prefer a monetary refund rather than a replacement unit?',
        options: [
          'Visit Metro Appliance Care on a Tuesday morning',
          'Bring the original sales receipt to a regional service partner',
          'Register their refund request online at recall.aeroflow.com',
          'Schedule an appointment with a Metro Appliance Care technician',
        ],
        answerIndex: 2,
        explanation:
          'Service Notice Mục 3: "selecting a full cash/card refund... MUST submit their claim through recall.aeroflow.com, as regional service partners handle hardware exchanges only" ("monetary refund" ↔ "cash/card refund").',
      },
      {
        id: 'toeic-pr-q4',
        prompt: 'How do technicians at Metro Appliance Care verify whether a unit qualifies for exchange?',
        options: [
          'By inspecting the serial number printed underneath the base',
          'By calling AeroFlow Appliances’ press office',
          'By checking the customer’s original credit card statement',
          'By testing the power regulator overnight',
        ],
        answerIndex: 0,
        explanation:
          'Paraphrase: "serial label on the underside of the base" ↔ "serial number printed underneath the base".',
      },
    ],
  },

  // ==================== 2 TOEIC PART 5 SPEED DRILLS (850-900+) ====================
  {
    id: 'toeic-p5-speed-drill-1',
    exam: 'TOEIC',
    section: 'part5',
    title: 'Part 5 Speed Drill #1 — Word Forms & Prepositions',
    targetTimeSec: 200,
    passages: [],
    questions: [
      {
        id: 'toeic-p5-1-q1',
        prompt:
          'The regional board recommended that every branch manager ________ an updated contingency budget before Friday.',
        options: ['submits', 'submit', 'submitted', 'submitting'],
        answerIndex: 1,
        explanation:
          'Cấu trúc giả định thức (Subjunctive Mood): "recommend / insist / require + that + S + V(bare infinitive)" bất kể chủ ngữ số ít ("every branch manager") → chọn động từ nguyên mẫu không "s": "submit".',
      },
      {
        id: 'toeic-p5-1-q2',
        prompt:
          '________ prolonged supply-chain disruptions across coastal ports, Meridian Textiles met all third-quarter shipment targets.',
        options: ['Although', 'Despite', 'Whereas', 'Even though'],
        answerIndex: 1,
        explanation:
          'Phía sau chỗ trống là cụm danh từ "prolonged supply-chain disruptions" (không có động từ chính) nên bắt buộc dùng giới từ "Despite". Cả 3 phương án còn lại đều là liên từ đòi hỏi mệnh đề S + V.',
      },
      {
        id: 'toeic-p5-1-q3',
        prompt:
          'All expense claims ________ after the fifth business day of the month will be rolled over to the subsequent payroll cycle.',
        options: ['submitting', 'submission', 'submitted', 'submit'],
        answerIndex: 2,
        explanation:
          'Mệnh đề quan hệ rút gọn dạng bị động: "All expense claims (which are) submitted after..." — hồ sơ chi phí "được nộp" nên dùng quá khứ phân từ "submitted".',
      },
      {
        id: 'toeic-p5-1-q4',
        prompt:
          'Operating costs fell ________ once the warehouse automated its nightly inventory reconciliation.',
        options: ['considerable', 'considerably', 'consideration', 'considerate'],
        answerIndex: 1,
        explanation:
          'Cần trạng từ bổ nghĩa cho động từ nội "fell" (giảm đáng kể) → "considerably". Bẫy từ vựng: "considerate" nghĩa là chu đáo/ân cần (khác với "considerable" = đáng kể).',
      },
      {
        id: 'toeic-p5-1-q5',
        prompt:
          'Access to the clinical archive is strictly ________ to personnel who have completed annual data-privacy certification.',
        options: ['restricted', 'restricting', 'restriction', 'restrictive'],
        answerIndex: 0,
        explanation:
          'Cụm cố định TOEIC 850+: "be restricted to + N/personnel" (chỉ giới hạn cho...). Bẫy từ loại: "restrictive" dùng để mô tả tính chất quy định ("restrictive policy"), không đi với giới từ "to" theo nghĩa giới hạn quyền truy cập.',
      },
      {
        id: 'toeic-p5-1-q6',
        prompt:
          'Upon ________ of the final architectural inspection, the municipality will issue an occupancy permit within 48 hours.',
        options: ['complete', 'completing', 'completion', 'completely'],
        answerIndex: 2,
        explanation:
          'Bẫy kinh điển giữa Danh từ gốc và V-ing: phía sau có giới từ "of" ("Upon ___ of the final inspection") nên PHẢI chọn danh từ "completion" ("Upon completion of N"). Nếu dùng V-ing "completing" thì sau nó là tân ngữ trực tiếp không có "of".',
      },
      {
        id: 'toeic-p5-1-q7',
        prompt:
          '________ to Section 9 of the vendor agreement, either party may terminate the contract with sixty days’ written notice.',
        options: ['Pursuant', 'Adjacent', 'Relevant', 'Comparable'],
        answerIndex: 0,
        explanation:
          'Collocation pháp lý/hợp đồng cực hay ra ở mức 850+: "Pursuant to + Section/Clause/Article" (chiếu theo / căn cứ theo Điều khoản...). "Adjacent to" là liền kề về vị trí địa lý.',
      },
      {
        id: 'toeic-p5-1-q8',
        prompt:
          'Travel reimbursements will be approved ________ itemized digital receipts are uploaded to the finance portal.',
        options: ['unless', 'provided that', 'except for', 'in spite of'],
        answerIndex: 1,
        explanation:
          'Ngữ nghĩa điều kiện: khoản hoàn công tác phí sẽ được duyệt "miễn là / với điều kiện là" hóa đơn chi tiết được tải lên → liên từ điều kiện "provided that" (= on the condition that).',
      },
      {
        id: 'toeic-p5-1-q9',
        prompt:
          'The newly installed solar microgrid has made ________ possible for the logistics hub to operate independently during peak outages.',
        options: ['that', 'this', 'it', 'them'],
        answerIndex: 2,
        explanation:
          'Cấu trúc tân ngữ giả (Dummy Object): "make + it + adj (possible) + for sb + to V". Chỉ duy nhất đại từ "it" được dùng làm tân ngữ giả đứng trước tính từ.',
      },
      {
        id: 'toeic-p5-1-q10',
        prompt:
          'Neither the lead architect nor the structural engineers ________ notified about the zoning revision prior to Tuesday’s hearing.',
        options: ['was', 'were', 'has been', 'is being'],
        answerIndex: 1,
        explanation:
          'Hòa hợp chủ vị với "Neither A nor B": động từ chia theo chủ ngữ gần nó nhất ("the structural engineers" — số nhiều) và mốc quá khứ ("prior to Tuesday’s hearing") → "were".',
      },
    ],
  },
  {
    id: 'toeic-p5-speed-drill-2',
    exam: 'TOEIC',
    section: 'part5',
    title: 'Part 5 Speed Drill #2 — Collocations & Advanced Syntax',
    targetTimeSec: 200,
    passages: [],
    questions: [
      {
        id: 'toeic-p5-2-q1',
        prompt:
          '________ you require additional seating for the shareholder briefing, please notify Corporate Events by noon on Thursday.',
        options: ['Had', 'Were', 'Should', 'Unless'],
        answerIndex: 2,
        explanation:
          'Đảo ngữ câu điều kiện loại 1 (Formal TOEIC): "Should + S + V(bare), imperative..." (= If you should require...). Bẫy: "Had" dùng cho loại 3 (đi với V3/ed), "Were" dùng cho loại 2 (đi với "to V").',
      },
      {
        id: 'toeic-p5-2-q2',
        prompt:
          'Final disbursement of the research grant is ________ upon verification of all quarterly laboratory benchmarks.',
        options: ['contingent', 'consistent', 'compliant', 'consecutive'],
        answerIndex: 0,
        explanation:
          'Collocation 900+: "be contingent upon/on N" (phụ thuộc vào điều kiện...). Bẫy giới từ: "consistent with", "compliant with", còn "consecutive" không đi với "upon".',
      },
      {
        id: 'toeic-p5-2-q3',
        prompt:
          'The manufacturing plant was certified as fully operating in ________ with international emissions standards.',
        options: ['comply', 'compliant', 'compliance', 'complied'],
        answerIndex: 2,
        explanation:
          'Cụm giới từ cố định: "in compliance with + standards/regulations" (tuân thủ đúng quy chuẩn). Sau "in" cần danh từ "compliance".',
      },
      {
        id: 'toeic-p5-2-q4',
        prompt:
          'Clients ________ annual service agreements exceed $50,000 receive dedicated 24-hour technical account support.',
        options: ['who', 'whom', 'whose', 'which'],
        answerIndex: 2,
        explanation:
          'Phía sau chỗ trống là cụm danh từ "annual service agreements" thuộc sở hữu của "Clients" → đại từ quan hệ sở hữu "whose" ("Clients whose annual service agreements...").',
      },
      {
        id: 'toeic-p5-2-q5',
        prompt:
          'Despite rising raw-material prices, Helion Electronics has managed to remain ________ in the mid-tier audio market.',
        options: ['compete', 'competitively', 'competitive', 'competition'],
        answerIndex: 2,
        explanation:
          'Động từ nối (Linking verb) "remain + Adjective": giữ vững sức cạnh tranh → "remain competitive". Bẫy phổ biến là chọn trạng từ "competitively".',
      },
      {
        id: 'toeic-p5-2-q6',
        prompt:
          'By the time the external auditors arrived in October, the accounting team ________ all legacy ledgers into the cloud platform.',
        options: ['migrates', 'had migrated', 'will migrate', 'is migrating'],
        answerIndex: 1,
        explanation:
          'Mốc "By the time + S + V(quá khứ đơn)" (arrived) diễn tả hành động hoàn tất TRƯỚC một thời điểm trong quá khứ → bắt buộc dùng Quá khứ hoàn thành "had migrated".',
      },
      {
        id: 'toeic-p5-2-q7',
        prompt:
          'The municipal committee launched the commuter rail study with a view to ________ peak-hour highway congestion.',
        options: ['alleviate', 'alleviating', 'alleviation', 'alleviated'],
        answerIndex: 1,
        explanation:
          'Bẫy kinh điển "to + V-ing" mức 850+: trong cụm "with a view to + V-ing" (với mục đích nhằm...), "to" là giới từ chứ không phải "to-infinitive" nên phía sau dùng danh động từ "alleviating" (có tân ngữ "peak-hour highway congestion").',
      },
      {
        id: 'toeic-p5-2-q8',
        prompt:
          'All laboratory instruments must be recalibrated ________ to conducting any Phase II durability trials.',
        options: ['before', 'prior', 'ahead', 'earlier'],
        answerIndex: 1,
        explanation:
          'Chỉ có "prior" đi trực tiếp với giới từ "to + V-ing" ("prior to conducting..."). "Before" không đi với "to", còn "ahead" đi với "of".',
      },
      {
        id: 'toeic-p5-2-q9',
        prompt:
          'The updated packaging proved ________ more resilient during cold-chain transit than the previous corrugated design.',
        options: ['substantial', 'substantially', 'substance', 'substantiate'],
        answerIndex: 1,
        explanation:
          'Cần trạng từ nhấn mạnh đứng trước cấu trúc so sánh hơn "more resilient" → "substantially more resilient" (bền chắc hơn đáng kể).',
      },
      {
        id: 'toeic-p5-2-q10',
        prompt:
          'Under the revised security protocol, contractors are required to display temporary badges at all times ________ on company premises.',
        options: ['while', 'during', 'throughout', 'amid'],
        answerIndex: 0,
        explanation:
          'Rút gọn mệnh đề trạng ngữ cùng chủ ngữ: "while (they are) on company premises". Các giới từ "during / throughout / amid" bắt buộc đi với cụm danh từ (không đi trực tiếp với cụm giới từ chỉ nơi chốn "on company premises").',
      },
    ],
  },

  // ==================== 2 TOEIC PART 6 TEXT COMPLETION SETS (850-900+) ====================
  {
    id: 'toeic-p6-policy-update',
    exam: 'TOEIC',
    section: 'part6',
    title: 'Part 6 Text Completion — Hybrid Work Reimbursement Notice',
    targetTimeSec: 240,
    passages: [
      {
        id: 'toeic-p6-policy-p1',
        label: 'Notice',
        content: [
          'INTERNAL POLICY NOTICE — HYBRID WORKPLACE STIPEND',
          'Effective Date: July 1 | Issued by: Human Resources & Finance',
          '',
          'Beginning next quarter, Claridge Analytics will transition from one-time home-office equipment grants to a recurring annual workspace allowance. Under the revised framework, eligible full-time employees working remotely at least two days per week may claim up to $450 per calendar year toward ergonomic furniture, high-speed internet upgrades, or peripheral hardware [1] for daily business duties.',
          '',
          'To streamline processing, all reimbursement claims must be [2] through the MyClaridge Expense Portal within thirty days of purchase, accompanied by an itemized vendor receipt showing the payment date and total tax. [3] Claims lacking verifiable documentation or submitted past the thirty-day window will be automatically declined.',
          '',
          'Please note that mobile phone plans remain covered under a separate departmental telecommunications policy and are therefore excluded from this allowance. [4] Employees who intend to purchase specialized dual-monitor stands above the $450 cap may still apply for supplemental IT approval prior to ordering.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-p6-policy-q1',
        prompt: 'Choose the best word to fill in blank [1].',
        options: ['essential', 'essentially', 'essence', 'essentials'],
        answerIndex: 0,
        explanation:
          'Vị trí [1] là cụm tính từ rút gọn bổ nghĩa cho danh từ đứng trước ("peripheral hardware (which is) essential for daily business duties") → tính từ "essential".',
      },
      {
        id: 'toeic-p6-policy-q2',
        prompt: 'Choose the best word to fill in blank [2].',
        options: ['filed', 'settled', 'drafted', 'deferred'],
        answerIndex: 0,
        explanation:
          'Collocation chuẩn công sở TOEIC: "file a claim" (nộp đơn yêu cầu hoàn tiền/bồi thường). "Settle a claim" là giải quyết/thanh toán đơn (do công ty thực hiện, không hợp với ngữ cảnh nhân viên nộp qua portal).',
      },
      {
        id: 'toeic-p6-policy-q3',
        prompt: 'Choose the best sentence to insert into blank [3].',
        options: [
          'Direct deposits for approved expenses are normally released on the final Friday of each month.',
          'Managers will also review employee attendance logs during the annual performance summit.',
          'Old office chairs may be donated to local schools once the downtown branch relocates.',
          'The previous one-time grant was originally introduced in response to summer commuting surveys.',
        ],
        answerIndex: 0,
        explanation:
          'Liên kết mạch văn đoạn 2: Câu trước nói về quy trình nộp đơn qua portal, câu sau cảnh báo đơn thiếu chứng từ sẽ bị từ chối. Chèn câu A ("Direct deposits for approved expenses are normally released...") hoàn thiện trọn vẹn quy trình xử lý hoàn tiền trước khi nêu ngoại lệ bị từ chối.',
      },
      {
        id: 'toeic-p6-policy-q4',
        prompt: 'Choose the best transition word or phrase to fill in blank [4].',
        options: ['Consequently,', 'Nevertheless,', 'Otherwise,', 'Specifically,'],
        answerIndex: 1,
        explanation:
          'Quan hệ nhượng bộ giữa 2 câu đoạn 3: câu trước nêu giới hạn/loại trừ (trần $450 và ngoại lệ), câu sau dùng chữ "may still apply for supplemental IT approval" (vẫn có thể xin phê duyệt bổ sung) → trạng từ nối tương phản "Nevertheless," (Tuy nhiên).',
      },
    ],
  },
  {
    id: 'toeic-p6-client-renewal',
    exam: 'TOEIC',
    section: 'part6',
    title: 'Part 6 Text Completion — Enterprise Subscription Renewal Email',
    targetTimeSec: 240,
    passages: [
      {
        id: 'toeic-p6-renewal-p1',
        label: 'Email',
        content: [
          'To: Elena Rostova, VP of Operations <e.rostova@kestrelfreight.com>',
          'From: Marcus Vance, Enterprise Account Lead <m.vance@quantaflow.io>',
          'Date: November 3',
          'Subject: Upcoming Annual Renewal & Complimentary Tier Migration',
          '',
          'Dear Ms. Rostova,',
          '',
          'Your organization’s annual subscription to QuantaFlow Supply Suite is scheduled to renew on December 1. Over the past twelve months, your logistics planners have achieved an [1] 28 percent reduction in route-scheduling turnaround using our predictive dispatch module.',
          '',
          'Because Kestrel Freight has maintained an active enterprise license for three consecutive years, we are pleased to upgrade your workspace to our new Analytics Plus tier at your existing rate. [2] Our onboarding engineers will coordinate directly with your IT administrator so that zero downtime occurs during the cutover.',
          '',
          'To lock in this multi-year loyalty pricing and [3] the standard $1,200 platform migration fee, please execute the attached renewal addendum no later than November 20. [4] you wish to adjust your seat count before billing closes, simply reply to this message and I will prepare a revised quote within one business day.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-p6-renewal-q1',
        prompt: 'Choose the best word to fill in blank [1].',
        options: ['impress', 'impressive', 'impressively', 'impression'],
        answerIndex: 1,
        explanation:
          'Cần tính từ đứng giữa mạo từ "an" và cụm danh từ "28 percent reduction" → "impressive" (mức giảm ấn tượng 28%).',
      },
      {
        id: 'toeic-p6-renewal-q2',
        prompt: 'Choose the best sentence to insert into blank [2].',
        options: [
          'This enhanced tier adds real-time customs alerting and unlimited historical data exports.',
          'Please remember to return any leased barcode scanners to our regional depot by Friday.',
          'Unfortunately, legacy maintenance contracts cannot be transferred across subsidiary offices.',
          'We will be hosting a public recruiting fair at our Seattle headquarters next Tuesday.',
        ],
        answerIndex: 0,
        explanation:
          'Liên kết trực tiếp với câu liền trước ("upgrade your workspace to our new Analytics Plus tier"): cụm đại từ chỉ định "This enhanced tier" giải thích cụ thể tính năng mới trước khi câu tiếp theo nói về quá trình chuyển đổi không gián đoạn ("cutover").',
      },
      {
        id: 'toeic-p6-renewal-q3',
        prompt: 'Choose the best verb to fill in blank [3].',
        options: ['incur', 'accrue', 'waive', 'levy'],
        answerIndex: 2,
        explanation:
          'Collocation 850–900+: "waive a fee" (miễn phí chuyển đổi $1,200 như ưu đãi gia hạn sớm). Bẫy từ vựng: "incur a fee" = gánh chịu phí; "levy a fee" = áp đặt thu phí; "accrue" = tích lũy lãi/phí.',
      },
      {
        id: 'toeic-p6-renewal-q4',
        prompt: 'Choose the best word to fill in blank [4].',
        options: ['Should', 'Unless', 'Despite', 'Whether'],
        answerIndex: 0,
        explanation:
          'Đảo ngữ điều kiện loại 1 trang trọng trong email thương mại: "Should you wish to adjust..., simply reply..." (= If you wish to adjust...). Chú ý động từ nguyên mẫu "wish" xác nhận cấu trúc "Should + S + V(bare)".',
      },
    ],
  },

  // ==================== 6 NEW TOEIC PART 5 SPEED DRILLS (850-900+, WITH KEYPOINTS) ====================
  {
    id: 'toeic-p5-speed-drill-3',
    exam: 'TOEIC',
    section: 'part5',
    title: 'Part 5 Speed Drill #3 — Participial Adjectives & Adv + Prep',
    targetTimeSec: 200,
    passages: [],
    questions: [
      {
        id: 'toeic-p5-3-q1',
        prompt:
          'Because the merger timeline is exceptionally ________, the advisory committee assigned two additional analysts to the audit team.',
        options: ['demand', 'demanded', 'demanding', 'demandingly'],
        answerIndex: 2,
        explanation:
          'Cần tính từ phân từ chủ động mô tả tính chất khắt khe của "timeline" → "demanding" (đòi hỏi cao, áp lực lớn). Bẫy: "demanded" là bị động (được yêu cầu), không mô tả đặc tính lịch trình.',
      },
      {
        id: 'toeic-p5-3-q2',
        prompt:
          'Construction of the outpatient wing stayed ________ within the approved municipal budget despite rising steel prices.',
        options: ['strict', 'strictly', 'strictness', 'stricter'],
        answerIndex: 1,
        explanation:
          'Trạng từ bổ nghĩa trực tiếp cho cụm giới từ "within the approved municipal budget" → "strictly within" (hoàn toàn nằm trong khuôn khổ ngân sách). Bẫy: thấy động từ nối "stayed" dễ chọn nhầm tính từ "strict".',
      },
      {
        id: 'toeic-p5-3-q3',
        prompt:
          'Before approving the bridge reopening, civil engineers conducted an ________ structural review of every suspension cable.',
        options: ['exhausted', 'exhausting', 'exhaustive', 'exhaustion'],
        answerIndex: 2,
        explanation:
          'Cặp bẫy 900+ kinh điển: "exhaustive" = toàn diện, thấu đáo (exhaustive review/study). Bẫy: "exhausted" = kiệt sức (chỉ người); "exhausting" = gây mệt mỏi.',
      },
      {
        id: 'toeic-p5-3-q4',
        prompt:
          'The automated baggage-sorting hub is situated ________ beneath the international arrivals concourse.',
        options: ['direct', 'direction', 'directly', 'directive'],
        answerIndex: 2,
        explanation:
          'Trạng từ bổ nghĩa cho cụm giới từ chỉ vị trí "beneath the international arrivals concourse" → "directly beneath" (nằm ngay phía dưới).',
      },
      {
        id: 'toeic-p5-3-q5',
        prompt:
          'Transparent cost breakdowns allow procurement officers to make a more ________ purchasing decision.',
        options: ['informative', 'informed', 'informing', 'information'],
        answerIndex: 1,
        explanation:
          'Cặp bẫy 850+: "an informed decision" (quyết định sáng suốt dựa trên đầy đủ thông tin). Bẫy: "informative" nghĩa là giàu thông tin (dùng cho bài báo, hội thảo: "informative brochure").',
      },
      {
        id: 'toeic-p5-3-q6',
        prompt:
          '________ after the quarterly earnings call concluded, senior executives met with institutional investors.',
        options: ['Short', 'Shorten', 'Shortly', 'Shortness'],
        answerIndex: 2,
        explanation:
          'Trạng từ thời gian bổ nghĩa cho liên từ/giới từ "after": "Shortly after..." (ngay sau khi...). Không dùng tính từ "Short" đứng trước "after".',
      },
      {
        id: 'toeic-p5-3-q7',
        prompt:
          'Enterprise accounts receive access to a ________ onboarding specialist throughout their first ninety days.',
        options: ['dedicate', 'dedicating', 'dedicated', 'dedication'],
        answerIndex: 2,
        explanation:
          'Tính từ phân từ "dedicated" (chuyên trách / dành riêng) đứng trước cụm danh từ "onboarding specialist".',
      },
      {
        id: 'toeic-p5-3-q8',
        prompt:
          'The rooftop conference lounge is reserved ________ for platinum-tier members and their invited guests.',
        options: ['exclusive', 'exclusively', 'exclude', 'exclusivity'],
        answerIndex: 1,
        explanation:
          'Trạng từ bổ nghĩa cho cụm giới từ "for platinum-tier members" → "reserved exclusively for" (dành riêng độc quyền cho).',
      },
      {
        id: 'toeic-p5-3-q9',
        prompt:
          'Early laboratory trials have yielded ________ data regarding the battery’s performance in sub-zero temperatures.',
        options: ['promise', 'promised', 'promising', 'promisingly'],
        answerIndex: 2,
        explanation:
          'Tính từ phân từ chủ động "promising" (đầy hứa hẹn, khả quan) bổ nghĩa cho danh từ "data". Bẫy: "promised" = đã được hứa hẹn.',
      },
      {
        id: 'toeic-p5-3-q10',
        prompt:
          'Third-quarter exports expanded ________ beyond the ministry’s initial annual projection.',
        options: ['well', 'good', 'better', 'best'],
        answerIndex: 0,
        explanation:
          'Bẫy trạng từ nhấn mạnh trước giới từ cực hay gặp ở TOEIC 900+: "well beyond / well above / well ahead of" (vượt xa mức dự báo ban đầu). "Good" là tính từ không bổ nghĩa cho giới từ "beyond".',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p5-3-kp1',
        questionId: 'toeic-p5-3-q1',
        term: 'demanding (adj) vs demanded',
        meaning: 'Đòi hỏi cao, áp lực lớn (mô tả lịch trình, công việc).',
        category: 'grammar',
        note: 'Phân từ V-ing diễn tả bản chất gây ra cảm giác/yêu cầu; V-ed là bị động.',
      },
      {
        id: 'toeic-p5-3-kp2',
        questionId: 'toeic-p5-3-q2',
        term: 'strictly within + NP (Adv + Prep)',
        meaning: 'Hoàn toàn nằm trong giới hạn/ngân sách quy định.',
        category: 'trap',
        note: 'Bẫy: dù trước đó là "stay", trạng từ bổ nghĩa cho cụm giới từ "within..." chứ không làm bổ ngữ tính từ.',
      },
      {
        id: 'toeic-p5-3-kp3',
        questionId: 'toeic-p5-3-q3',
        term: 'exhaustive vs exhausted',
        meaning: 'exhaustive = toàn diện, kỹ lưỡng; exhausted = kiệt sức.',
        category: 'trap',
        note: 'Collocation ETS 900+: exhaustive review / exhaustive investigation / exhaustive list.',
      },
      {
        id: 'toeic-p5-3-kp4',
        questionId: 'toeic-p5-3-q4',
        term: 'directly beneath / above / across',
        meaning: 'Ngay phía dưới / ngay phía trên (trạng từ bổ nghĩa cụm giới từ nơi chốn).',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-3-kp5',
        questionId: 'toeic-p5-3-q5',
        term: 'informed decision vs informative',
        meaning: 'informed = có căn cứ/hiểu biết đầy đủ; informative = cung cấp nhiều thông tin hữu ích.',
        category: 'trap',
        note: 'Collocation vàng: make an informed decision / choice.',
      },
      {
        id: 'toeic-p5-3-kp6',
        questionId: 'toeic-p5-3-q6',
        term: 'shortly after / before',
        meaning: 'Ngay sau khi / ngay trước khi.',
        category: 'grammar',
        note: 'Cặp trạng từ + giới từ thời gian hay ra: shortly after, immediately prior to, long before.',
      },
      {
        id: 'toeic-p5-3-kp7',
        questionId: 'toeic-p5-3-q7',
        term: 'dedicated + noun',
        meaning: 'Chuyên trách, dành riêng cho một mục đích/khách hàng cụ thể.',
        category: 'vocab',
        note: 'Ví dụ ETS: dedicated support team, dedicated phone line, dedicated parking.',
      },
      {
        id: 'toeic-p5-3-kp8',
        questionId: 'toeic-p5-3-q8',
        term: 'exclusively for + NP',
        meaning: 'Độc quyền / chỉ dành riêng cho nhóm đối tượng nhất định.',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-3-kp9',
        questionId: 'toeic-p5-3-q9',
        term: 'promising (adj)',
        meaning: 'Đầy triển vọng, khả quan (dùng cho kết quả, dữ liệu, ứng viên).',
        category: 'vocab',
      },
      {
        id: 'toeic-p5-3-kp10',
        questionId: 'toeic-p5-3-q10',
        term: 'well beyond / well ahead of',
        meaning: 'Vượt xa hơn nhiều so với mốc/dự báo.',
        category: 'trap',
        note: 'Trong ETS Part 5, "well" là trạng từ tăng cường đứng ngay trước giới từ "beyond / over / under / ahead of".',
      },
    ],
  },
  {
    id: 'toeic-p5-speed-drill-4',
    exam: 'TOEIC',
    section: 'part5',
    title: 'Part 5 Speed Drill #4 — Business Collocations & Fixed Phrases',
    targetTimeSec: 200,
    passages: [],
    questions: [
      {
        id: 'toeic-p5-4-q1',
        prompt:
          'In ________ of recent customs tariff adjustments, the finance team has revised its fourth-quarter margin forecast.',
        options: ['spite', 'light', 'case', 'terms'],
        answerIndex: 1,
        explanation:
          'Cụm giới từ cố định TOEIC 850+: "In light of + N" (xét tới / cân nhắc tình hình mới phát sinh). Bẫy: "in spite of" = mặc dù (trái nghĩa); "in case of" = phòng trường hợp; "in terms of" = xét về mặt khía cạnh.',
      },
      {
        id: 'toeic-p5-4-q2',
        prompt:
          'All promotional airfare discounts are ________ to seat availability and blackout dates during national holidays.',
        options: ['liable', 'prone', 'bound', 'subject'],
        answerIndex: 3,
        explanation:
          'Collocation thương mại chuẩn ETS: "be subject to + N" (tùy thuộc vào / chịu sự chi phối của điều kiện...). Bẫy: "liable for" đi với "for" (chịu trách nhiệm bồi thường); "prone to" đi với rủi ro xấu (prone to errors).',
      },
      {
        id: 'toeic-p5-4-q3',
        prompt:
          'Passengers traveling on international charters must verify visa requirements at least 72 hours ________ to departure.',
        options: ['ahead', 'before', 'prior', 'previous'],
        answerIndex: 2,
        explanation:
          'Cụm giới từ cố định: "prior to + N" (trước khi khởi hành). Bẫy: "ahead" đi với "of"; "before" không đi với "to"; "previous" là tính từ đứng trước danh từ (previous departure) chứ không đứng trước "to" làm giới từ ghép chuẩn như "prior to".',
      },
      {
        id: 'toeic-p5-4-q4',
        prompt:
          'The revised architectural blueprints have been placed on hold ________ approval from the historic preservation board.',
        options: ['pending', 'during', 'until', 'except'],
        answerIndex: 0,
        explanation:
          'Collocation 900+: "pending approval / pending review" (trong khi chờ phê duyệt). "Pending" là giới từ chuyên dùng trong văn bản thương mại/pháp lý đi trực tiếp với danh từ không cần mạo từ.',
      },
      {
        id: 'toeic-p5-4-q5',
        prompt:
          'Vanguard BioLabs offers a competitive compensation package ________ with each candidate’s clinical research experience.',
        options: ['comparable', 'compatible', 'commensurate', 'consistent'],
        answerIndex: 2,
        explanation:
          'Collocation tuyển dụng 900+: "commensurate with + experience/qualifications" (tương xứng với kinh nghiệm/năng lực). Bẫy: "comparable to" (đi với "to"); "compatible with" (tương thích thiết bị/phần mềm); "consistent with" (nhất quán với chính sách).',
      },
      {
        id: 'toeic-p5-4-q6',
        prompt:
          'All hazardous chemical containers must be labeled in ________ with federal workplace safety regulations.',
        options: ['accord', 'accordance', 'according', 'accorded'],
        answerIndex: 1,
        explanation:
          'Cụm cố định: "in accordance with + regulations/law" (tuân thủ đúng quy định). Bẫy: "according to" không có "in" và đi với "to".',
      },
      {
        id: 'toeic-p5-4-q7',
        prompt:
          'Temporary remote-work extensions may be granted at the ________ of the employee’s immediate department director.',
        options: ['distinction', 'disposition', 'disruption', 'discretion'],
        answerIndex: 3,
        explanation:
          'Collocation hành chính 900+: "at the discretion of + sb" (tùy theo quyết định/quyền tự quyết của ai). Bẫy từ vựng gần âm: "distinction" (sự khác biệt/xuất sắc), "disruption" (sự gián đoạn).',
      },
      {
        id: 'toeic-p5-4-q8',
        prompt:
          'Under the freight insurance waiver, the carrier is not ________ for delays caused by customs inspections.',
        options: ['subject', 'liable', 'eligible', 'entitled'],
        answerIndex: 1,
        explanation:
          'Cụm pháp lý cố định: "be liable for + damages/delays" (chịu trách nhiệm pháp lý/bồi thường đối với...). Bẫy giới từ: "subject to", "entitled to", còn "eligible for" nghĩa là đủ điều kiện hưởng quyền lợi.',
      },
      {
        id: 'toeic-p5-4-q9',
        prompt:
          'Acoustic wall panels were installed throughout the open floor plan to create an atmosphere more ________ to focused work.',
        options: ['conducive', 'constructive', 'inclusive', 'conclusive'],
        answerIndex: 0,
        explanation:
          'Collocation 900+: "be conducive to + N/V-ing" (có lợi cho / tạo điều kiện thuận lợi cho việc tập trung làm việc). Các tính từ khác không đi với giới từ "to" theo nghĩa này.',
      },
      {
        id: 'toeic-p5-4-q10',
        prompt:
          'Full-time employees who have completed six months of continuous service are ________ for tuition assistance.',
        options: ['qualified', 'capable', 'eligible', 'available'],
        answerIndex: 2,
        explanation:
          'Collocation HR chuẩn ETS: "be eligible for + benefit/program" (đủ điều kiện hưởng chế độ hỗ trợ học phí). Bẫy: "capable of" đi với "of"; "qualified for" thường dùng cho vị trí công việc/chuyên môn hơn là chế độ phúc lợi theo thâm niên.',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p5-4-kp1',
        questionId: 'toeic-p5-4-q1',
        term: 'in light of + NP',
        meaning: 'Xét tới / Căn cứ vào tình huống hay dữ kiện mới phát sinh.',
        category: 'vocab',
        note: 'Phân biệt với "in spite of" (mặc dù — mang nghĩa tương phản) và "in terms of" (xét về khía cạnh).',
      },
      {
        id: 'toeic-p5-4-kp2',
        questionId: 'toeic-p5-4-q2',
        term: 'be subject to + NP',
        meaning: 'Tùy thuộc vào / Chịu sự điều chỉnh của (điều kiện, thuế phí, phê duyệt).',
        category: 'vocab',
        note: 'Collocation tần suất cao nhất Part 5 & Part 7: subject to change / availability / approval.',
      },
      {
        id: 'toeic-p5-4-kp3',
        questionId: 'toeic-p5-4-q3',
        term: 'prior to + NP / V-ing',
        meaning: 'Trước mốc thời gian hoặc hành động nào đó (trang trọng hơn "before").',
        category: 'grammar',
        note: 'Bẫy giới từ: prior TO ≠ ahead OF ≠ before (không có "to").',
      },
      {
        id: 'toeic-p5-4-kp4',
        questionId: 'toeic-p5-4-q4',
        term: 'pending approval / review',
        meaning: 'Trong lúc chờ đợi phê duyệt / xem xét.',
        category: 'vocab',
        note: '"Pending" đóng vai trò giới từ trước danh từ không cần thêm mạo từ hay động từ.',
      },
      {
        id: 'toeic-p5-4-kp5',
        questionId: 'toeic-p5-4-q5',
        term: 'commensurate with + NP',
        meaning: 'Tương xứng với (thường gặp trong mô tả lương thưởng gắn với kinh nghiệm).',
        category: 'vocab',
        note: 'Cặp giới từ chuẩn 900+: salary commensurate WITH experience.',
      },
      {
        id: 'toeic-p5-4-kp6',
        questionId: 'toeic-p5-4-q6',
        term: 'in accordance with + NP',
        meaning: 'Tuân theo / Đúng theo quy định, luật lệ hoặc hướng dẫn.',
        category: 'vocab',
        note: 'Đồng nghĩa với "in compliance with"; tránh nhầm thành "in according with".',
      },
      {
        id: 'toeic-p5-4-kp7',
        questionId: 'toeic-p5-4-q7',
        term: 'at the discretion of + sb',
        meaning: 'Tùy thuộc vào quyền quyết định/cân nhắc của ai.',
        category: 'vocab',
      },
      {
        id: 'toeic-p5-4-kp8',
        questionId: 'toeic-p5-4-q8',
        term: 'be liable for + NP',
        meaning: 'Chịu trách nhiệm pháp lý hoặc bồi thường đối với tổn thất/sự chậm trễ.',
        category: 'trap',
        note: 'Phân biệt giới từ: liable FOR (chịu trách nhiệm về) vs subject TO (chịu tác động của).',
      },
      {
        id: 'toeic-p5-4-kp9',
        questionId: 'toeic-p5-4-q9',
        term: 'be conducive to + NP',
        meaning: 'Có lợi cho / Tạo môi trường thuận lợi cho việc gì.',
        category: 'vocab',
      },
      {
        id: 'toeic-p5-4-kp10',
        questionId: 'toeic-p5-4-q10',
        term: 'be eligible for + NP',
        meaning: 'Đủ tư cách / Đủ điều kiện nhận quyền lợi, trợ cấp hoặc ưu đãi.',
        category: 'vocab',
        note: 'Đi cùng giới từ "for" + danh từ, hoặc "to + V" (eligible to apply).',
      },
    ],
  },
  {
    id: 'toeic-p5-speed-drill-5',
    exam: 'TOEIC',
    section: 'part5',
    title: 'Part 5 Speed Drill #5 — Relative Clauses & Reductions',
    targetTimeSec: 200,
    passages: [],
    questions: [
      {
        id: 'toeic-p5-5-q1',
        prompt:
          'Solstice Logistics introduced a tiered rebate model ________ high-volume clients earn quarterly shipping credits.',
        options: ['which', 'whereby', 'whose', 'what'],
        answerIndex: 1,
        explanation:
          'Phía sau chỗ trống là một mệnh đề hoàn chỉnh đủ S + V + O ("high-volume clients earn quarterly shipping credits") mô tả cơ chế vận hành của "model" → dùng trạng từ quan hệ "whereby" (= by which / theo đó). "Which" cần thiếu chủ ngữ hoặc tân ngữ.',
      },
      {
        id: 'toeic-p5-5-q2',
        prompt:
          'The factory tested eighty prototype valves, most of ________ withstood extreme pressure for over 500 hours.',
        options: ['them', 'those', 'which', 'whom'],
        answerIndex: 2,
        explanation:
          'Bẫy kinh điển giữa đại từ thường và đại từ quan hệ: hai mệnh đề chỉ nối nhau bằng dấu phẩy (không có "and") nên PHẢI dùng đại từ quan hệ "most of which" thay cho "valves" (vật). Dùng "most of them" sẽ phạm lỗi comma splice.',
      },
      {
        id: 'toeic-p5-5-q3',
        prompt:
          '________ supervises the weekend warehouse shift is responsible for verifying the cold-storage temperature logs.',
        options: ['Who', 'Whom', 'Whoever', 'Whomever'],
        answerIndex: 2,
        explanation:
          'Cần đại từ quan hệ ghép làm chủ ngữ cho cả động từ "supervises" lẫn động từ chính "is responsible" → "Whoever" (= Anyone who). "Whomever" chỉ làm tân ngữ.',
      },
      {
        id: 'toeic-p5-5-q4',
        prompt:
          'Any parcel ________ temperature-sensitive pharmaceuticals must be routed through Priority Terminal C.',
        options: ['contains', 'contained', 'containing', 'container'],
        answerIndex: 2,
        explanation:
          'Rút gọn mệnh đề quan hệ dạng chủ động: "Any parcel (which contains) → containing temperature-sensitive pharmaceuticals". Vì phía sau có động từ chính "must be routed", chọn "contains" sẽ tạo 2 động từ chính sai ngữ pháp.',
      },
      {
        id: 'toeic-p5-5-q5',
        prompt:
          'Diagnostic clinics ________ with the MetroHealth network share a unified patient-referral portal.',
        options: ['affiliating', 'affiliated', 'affiliate', 'affiliation'],
        answerIndex: 1,
        explanation:
          'Rút gọn mệnh đề quan hệ dạng bị động: "Diagnostic clinics (which are) affiliated with..." → quá khứ phân từ "affiliated".',
      },
      {
        id: 'toeic-p5-5-q6',
        prompt:
          '________ wishing to submit proposals for the civic plaza renovation should register on the vendor portal by May 10.',
        options: ['They', 'Them', 'Those', 'Who'],
        answerIndex: 2,
        explanation:
          'Cấu trúc rút gọn chỉ người chuẩn ETS: "Those (who are) wishing to submit..." (= Những người muốn nộp hồ sơ). Đại từ nhân xưng "They" không đứng trực tiếp trước cụm phân từ rút gọn như vậy trong văn phong chuẩn.',
      },
      {
        id: 'toeic-p5-5-q7',
        prompt:
          'Regional rail services resumed two days ahead of schedule, ________ alleviated congestion along the coastal highway.',
        options: ['that', 'what', 'which', 'where'],
        answerIndex: 2,
        explanation:
          'Mệnh đề quan hệ không xác định đứng sau dấu phẩy thay thế cho CẢ mệnh đề phía trước ("việc tàu chạy lại sớm 2 ngày") → bắt buộc dùng ", which". Tuyệt đối không dùng "that" sau dấu phẩy.',
      },
      {
        id: 'toeic-p5-5-q8',
        prompt:
          '________ distinguishes the Apex X4 turbine from competing models is its remarkably low acoustic output.',
        options: ['That', 'Which', 'What', 'Whether'],
        answerIndex: 2,
        explanation:
          'Mệnh đề danh ngữ làm chủ ngữ ("Điều tạo nên sự khác biệt...") thiếu chủ ngữ trước "distinguishes" và không có danh từ tiền ngữ → dùng "What" (= The thing that).',
      },
      {
        id: 'toeic-p5-5-q9',
        prompt:
          'Auditors praised the meticulous manner ________ client confidentiality records were archived across branch offices.',
        options: ['which', 'in which', 'of which', 'whom'],
        answerIndex: 1,
        explanation:
          'Cụm cố định: "the manner / way in which + S + V" (cách thức mà trong đó...). Vì mệnh đề sau bị động đã đầy đủ thành phần ("records were archived"), cần "in which" thay cho trạng ngữ cách thức.',
      },
      {
        id: 'toeic-p5-5-q10',
        prompt:
          'Operations managers may select ________ freight carrier guarantees next-morning customs clearance.',
        options: ['whatever', 'whichever', 'however', 'whenever'],
        answerIndex: 1,
        explanation:
          'Cần từ hạn định quan hệ đứng trước danh từ đếm được "freight carrier" trong phạm vi lựa chọn các hãng vận tải → "whichever + N" (bất kỳ hãng vận chuyển nào trong số đó).',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p5-5-kp1',
        questionId: 'toeic-p5-5-q1',
        term: 'whereby + complete clause',
        meaning: 'Theo đó / Thông qua cơ chế đó (đi sau system, process, model, agreement, policy).',
        category: 'grammar',
        note: 'Mẹo 900+: thấy danh từ chỉ hệ thống/quy trình + mệnh đề phía sau đã ĐỦ S-V-O → chọn "whereby".',
      },
      {
        id: 'toeic-p5-5-kp2',
        questionId: 'toeic-p5-5-q2',
        term: ', most/all/some of which',
        meaning: 'Mệnh đề quan hệ chỉ số lượng nối sau dấu phẩy (không cần "and").',
        category: 'trap',
        note: 'Bẫy cực gắt: không có liên từ "and" → CẤM chọn "most of them", bắt buộc chọn "most of which / whom".',
      },
      {
        id: 'toeic-p5-5-kp3',
        questionId: 'toeic-p5-5-q3',
        term: 'Whoever + V (Noun Clause)',
        meaning: 'Bất cứ ai làm việc gì... (đóng vai trò chủ ngữ cho cả mệnh đề phụ lẫn mệnh đề chính).',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-5-kp4',
        questionId: 'toeic-p5-5-q4',
        term: 'Reduced Relative Clause (Active: N + V-ing)',
        meaning: 'Rút gọn mệnh đề quan hệ chủ động khi câu đã có động từ chính phía sau.',
        category: 'grammar',
        note: 'Luôn quét tìm động từ chính ("must be routed") để loại ngay động từ chia thì ("contains").',
      },
      {
        id: 'toeic-p5-5-kp5',
        questionId: 'toeic-p5-5-q5',
        term: 'N + affiliated with (Reduced Passive)',
        meaning: 'Rút gọn mệnh đề quan hệ bị động ("which are affiliated with").',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-5-kp6',
        questionId: 'toeic-p5-5-q6',
        term: 'Those + V-ing / who + V',
        meaning: 'Những người đang/muốn... (cấu trúc chuẩn thay thế cho "people who").',
        category: 'trap',
        note: 'Không dùng "They wishing..." hay "Them wishing..." trong văn phong học thuật/ETS.',
      },
      {
        id: 'toeic-p5-5-kp7',
        questionId: 'toeic-p5-5-q7',
        term: ', which + V (Sentential Relative)',
        meaning: 'Điều đó đã... (đại từ "which" sau dấu phẩy thay cho cả mệnh đề đứng trước).',
        category: 'trap',
        note: 'Bẫy: tuyệt đối không dùng "that" hoặc "what" ngay sau dấu phẩy trong mệnh đề không xác định.',
      },
      {
        id: 'toeic-p5-5-kp8',
        questionId: 'toeic-p5-5-q8',
        term: 'What + V ... is ...',
        meaning: 'Điều mà... chính là... (mệnh đề danh ngữ làm chủ ngữ số ít).',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-5-kp9',
        questionId: 'toeic-p5-5-q9',
        term: 'the manner in which + S + V',
        meaning: 'Cách thức mà trong đó một việc được thực hiện.',
        category: 'grammar',
        note: 'Bẫy: không chọn "which" đứng trơ trọi khi mệnh đề sau đã đủ thành phần bị động.',
      },
      {
        id: 'toeic-p5-5-kp10',
        questionId: 'toeic-p5-5-q10',
        term: 'whichever + N',
        meaning: 'Bất kỳ [danh từ] nào trong tập hợp lựa chọn.',
        category: 'grammar',
      },
    ],
  },
  {
    id: 'toeic-p5-speed-drill-6',
    exam: 'TOEIC',
    section: 'part5',
    title: 'Part 5 Speed Drill #6 — Subjunctive, Inversion & Conditionals',
    targetTimeSec: 200,
    passages: [],
    questions: [
      {
        id: 'toeic-p5-6-q1',
        prompt:
          '________ the primary component supplier to miss Friday’s shipment cutoff, automatic penalty clauses would take effect.',
        options: ['Should', 'Had', 'Were', 'Did'],
        answerIndex: 2,
        explanation:
          'Đảo ngữ điều kiện loại 2 trang trọng: "Were + S + to V, S + would V" (= If the supplier were to miss...). Bẫy: "Should" đi với V(bare) không có "to"; "Had" đi với V3/ed (loại 3).',
      },
      {
        id: 'toeic-p5-6-q2',
        prompt:
          '________ the external auditors detected the ledger discrepancy in March, the quarterly restatement could have been avoided.',
        options: ['Should', 'Were', 'Had', 'Unless'],
        answerIndex: 2,
        explanation:
          'Đảo ngữ điều kiện loại 3: "Had + S + V3 (detected), S + could have V3". Nhận diện ngay cặp "detected" + "could have been avoided".',
      },
      {
        id: 'toeic-p5-6-q3',
        prompt:
          '________ any calibration sensor malfunction during startup, technicians must immediately halt the assembly line.',
        options: ['Were', 'Had', 'Should', 'If'],
        answerIndex: 2,
        explanation:
          'Đảo ngữ điều kiện loại 1: "Should + S (any calibration sensor) + V(bare: malfunction)...". Chú ý chủ ngữ số ít "any calibration sensor" đi với động từ không "s" ("malfunction") nên loại "If" (nếu dùng "If" phải là "malfunctions").',
      },
      {
        id: 'toeic-p5-6-q4',
        prompt:
          'Not only ________ the loyalty redesign increase repeat bookings, but it also lowered customer-acquisition costs.',
        options: ['has', 'did', 'was', 'does'],
        answerIndex: 1,
        explanation:
          'Đảo ngữ sau trạng từ phủ định đầu câu "Not only + trợ động từ + S + V(bare)". Vế sau chia quá khứ đơn ("lowered") và động từ là nguyên mẫu "increase" → chọn "did".',
      },
      {
        id: 'toeic-p5-6-q5',
        prompt:
          'It is imperative that every visiting contractor ________ briefed on clean-room protocols prior to entry.',
        options: ['is', 'was', 'be', 'being'],
        answerIndex: 2,
        explanation:
          'Giả định thức (Subjunctive) dạng bị động sau "It is imperative / essential / vital + that + S + (should) be + V3" → bắt buộc chọn nguyên mẫu "be" bất kể chủ ngữ số ít "every visiting contractor".',
      },
      {
        id: 'toeic-p5-6-q6',
        prompt:
          'Section 14 of the commercial lease stipulates that the tenant ________ comprehensive fire and liability insurance.',
        options: ['maintains', 'maintained', 'maintain', 'maintaining'],
        answerIndex: 2,
        explanation:
          'Động từ yêu cầu/quy định pháp lý "stipulate that + S + V(bare infinitive)" (điều khoản quy định rằng người thuê phải duy trì bảo hiểm) → chọn "maintain" không chia "s".',
      },
      {
        id: 'toeic-p5-6-q7',
        prompt:
          'Only after reviewing the full telemetry logs ________ the systems engineers pinpoint the root cause of the outage.',
        options: ['did', 'were', 'had', 'have'],
        answerIndex: 0,
        explanation:
          'Đảo ngữ mệnh đề chính sau cụm giới hạn thời gian đầu câu "Only after + V-ing / clause + did + S + V(bare: pinpoint)". Vì "pinpoint" là động từ nguyên mẫu (không phải V3), loại "were / had / have".',
      },
      {
        id: 'toeic-p5-6-q8',
        prompt:
          '________ severe coastal storms force the port authority to suspend ferry service, cargo will be rerouted by rail.',
        options: ['In spite of', 'In the event that', 'Regardless of', 'Owing to'],
        answerIndex: 1,
        explanation:
          'Phía sau chỗ trống là một mệnh đề hoàn chỉnh S + V ("severe coastal storms force...") diễn tả tình huống giả định → cần liên từ điều kiện "In the event that" (= If). Cả 3 phương án còn lại đều là giới từ chỉ đi với cụm danh từ.',
      },
      {
        id: 'toeic-p5-6-q9',
        prompt:
          '________ the emergency backup generator, the pharmaceutical warehouse would have lost its entire refrigerated inventory.',
        options: ['Unless', 'Provided that', 'But for', 'Even if'],
        answerIndex: 2,
        explanation:
          'Cụm giới từ giả định loại 3 chuẩn 900+: "But for + NP" (= Without / Nếu không có máy phát dự phòng thì...). Ba phương án còn lại đều là liên từ đòi hỏi mệnh đề S + V.',
      },
      {
        id: 'toeic-p5-6-q10',
        prompt:
          '________ did the product team anticipate that preorders in Southeast Asia would triple within forty-eight hours.',
        options: ['Few', 'Little', 'Scarce', 'Hard'],
        answerIndex: 1,
        explanation:
          'Đảo ngữ nhấn mạnh phủ định chuẩn ETS 900+: "Little did + S + know / realize / anticipate..." (Đội ngũ sản phẩm hầu như không ngờ rằng...).',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p5-6-kp1',
        questionId: 'toeic-p5-6-q1',
        term: 'Were + S + to V (Type 2 Inversion)',
        meaning: 'Đảo ngữ câu điều kiện loại 2 trang trọng (= If S were to V...).',
        category: 'grammar',
        note: 'Mẹo 3 giây: thấy "to V" sau chủ ngữ + "would V" ở vế sau → chọn "Were".',
      },
      {
        id: 'toeic-p5-6-kp2',
        questionId: 'toeic-p5-6-q2',
        term: 'Had + S + V3 (Type 3 Inversion)',
        meaning: 'Đảo ngữ câu điều kiện loại 3 trái quá khứ (= If S had V3...).',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-6-kp3',
        questionId: 'toeic-p5-6-q3',
        term: 'Should + S + V(bare) vs If',
        meaning: 'Đảo ngữ điều kiện loại 1 (= If S should V...).',
        category: 'trap',
        note: 'Bẫy siêu tinh vi: chủ ngữ số ít ("any sensor") nhưng động từ không "s" ("malfunction") → PHẢI chọn "Should", loại "If"!',
      },
      {
        id: 'toeic-p5-6-kp4',
        questionId: 'toeic-p5-6-q4',
        term: 'Not only + aux + S + V, but also',
        meaning: 'Không những... mà còn... (bắt buộc đảo trợ động từ lên trước chủ ngữ khi đặt đầu câu).',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-6-kp5',
        questionId: 'toeic-p5-6-q5',
        term: 'It is imperative that + S + be + V3',
        meaning: 'Cực kỳ cấp thiết rằng... (giả định thức dạng bị động luôn giữ nguyên "be").',
        category: 'trap',
        note: 'Các tính từ kích hoạt giả định thức: imperative, essential, vital, mandatory, crucial.',
      },
      {
        id: 'toeic-p5-6-kp6',
        questionId: 'toeic-p5-6-q6',
        term: 'stipulate that + S + V(bare)',
        meaning: 'Quy định rõ trong hợp đồng/điều khoản rằng... (giả định thức không chia "s").',
        category: 'grammar',
        note: 'Động từ cùng nhóm: stipulate, mandate, recommend, insist, demand, propose.',
      },
      {
        id: 'toeic-p5-6-kp7',
        questionId: 'toeic-p5-6-q7',
        term: 'Only after ... + did + S + V(bare)',
        meaning: 'Chỉ sau khi A thì B mới xảy ra (đảo ngữ diễn ra ở mệnh đề chính).',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-6-kp8',
        questionId: 'toeic-p5-6-q8',
        term: 'In the event that + S + V',
        meaning: 'Trong trường hợp mà... (liên từ điều kiện trang trọng thay cho "If").',
        category: 'vocab',
        note: 'Phân biệt: "In the event OF + NP" (giới từ) vs "In the event THAT + S + V" (liên từ).',
      },
      {
        id: 'toeic-p5-6-kp9',
        questionId: 'toeic-p5-6-q9',
        term: 'But for + NP (= Without)',
        meaning: 'Nếu không có... (giới từ thay cho mệnh đề điều kiện phủ định).',
        category: 'trap',
        note: 'Theo sau là cụm danh từ (không có động từ chia thì) → loại các liên từ Unless / Even if.',
      },
      {
        id: 'toeic-p5-6-kp10',
        questionId: 'toeic-p5-6-q10',
        term: 'Little did + S + know / anticipate',
        meaning: 'Hầu như không hề biết / không hề lường trước rằng...',
        category: 'grammar',
      },
    ],
  },
  {
    id: 'toeic-p5-speed-drill-7',
    exam: 'TOEIC',
    section: 'part5',
    title: 'Part 5 Speed Drill #7 — Confusable Vocabulary Traps (850–900+)',
    targetTimeSec: 200,
    passages: [],
    questions: [
      {
        id: 'toeic-p5-7-q1',
        prompt:
          'Registered summit attendees will receive ________ airport shuttle transfers between the convention center and partner hotels.',
        options: ['complementary', 'complimentary', 'compliant', 'complicated'],
        answerIndex: 1,
        explanation:
          'Cặp bẫy kinh điển TOEIC: "complimentary" (chữ "i") = miễn phí, tặng kèm (free). "Complementary" (chữ "e") = bổ trợ cho nhau tạo thành tổng thể hoàn chỉnh.',
      },
      {
        id: 'toeic-p5-7-q2',
        prompt:
          'One hundred percent of the ________ from Friday’s charity auction will fund regional STEM scholarships.',
        options: ['procedures', 'processes', 'proceeds', 'precedents'],
        answerIndex: 2,
        explanation:
          'Cặp bẫy phát âm/mặt chữ: "proceeds" (danh từ luôn số nhiều) = tiền thu được từ sự kiện/bán hàng/đấu giá. Bẫy: "procedures" = quy trình thủ tục; "precedents" = tiền lệ.',
      },
      {
        id: 'toeic-p5-7-q3',
        prompt:
          'Prolonged drought conditions had an ________ impact on regional coffee yields throughout the harvest season.',
        options: ['averse', 'diverse', 'reverse', 'adverse'],
        answerIndex: 3,
        explanation:
          'Cặp bẫy 900+: "adverse" = bất lợi, có hại (adverse impact / adverse weather). Bẫy: "averse" = không thích, ngại (luôn dùng dạng "be averse to + N", vd: risk-averse investors).',
      },
      {
        id: 'toeic-p5-7-q4',
        prompt:
          'Account managers must promptly ________ clients of any customs delays affecting scheduled container deliveries.',
        options: ['apprise', 'appraise', 'approve', 'apply'],
        answerIndex: 0,
        explanation:
          'Cặp bẫy 900+ sát mặt chữ: "apprise sb of sth" = thông báo cho ai biết về điều gì. Bẫy: "appraise sth" = thẩm định, đánh giá giá trị tài sản/hiệu suất.',
      },
      {
        id: 'toeic-p5-7-q5',
        prompt:
          'The software migration is structured into four ________ phases so each regional branch can validate data independently.',
        options: ['discreet', 'discretion', 'discrete', 'discrepancy'],
        answerIndex: 2,
        explanation:
          'Cặp đồng âm cực khó: "discrete" = tách biệt, riêng rẽ (discrete phases/modules). Bẫy: "discreet" = kín đáo, thận trọng giữ bí mật (discreet inquiry).',
      },
      {
        id: 'toeic-p5-7-q6',
        prompt:
          'Following unusual vibration readings, plant engineers warned of an ________ bearing failure on Turbine 3.',
        options: ['eminent', 'imminent', 'prominent', 'permanent'],
        answerIndex: 1,
        explanation:
          'Cặp bẫy sát âm: "imminent" = sắp xảy ra ngay lập tức (thường là rủi ro/sự kiện khẩn cấp). Bẫy: "eminent" = xuất chúng, danh tiếng (chỉ chuyên gia/học giả).',
      },
      {
        id: 'toeic-p5-7-q7',
        prompt:
          'Automated bar-code scanning was deployed across all depots to ________ that outgoing pallets match manifest records.',
        options: ['insure', 'assure', 'reassure', 'ensure'],
        answerIndex: 3,
        explanation:
          'Bộ ba kinh điển TOEIC: "ensure + that-clause" = đảm bảo chắc chắn điều gì xảy ra. Bẫy: "insure" = mua bảo hiểm tài chính; "assure / reassure" bắt buộc có tân ngữ chỉ NGƯỜI theo sau ("assure clients that...").',
      },
      {
        id: 'toeic-p5-7-q8',
        prompt:
          'After the morning keynote concluded, delegates dispersed to their ________ breakout rooms for workshops.',
        options: ['respective', 'prospective', 'respectful', 'respectable'],
        answerIndex: 0,
        explanation:
          'Cặp bẫy hậu tố "-ive/-ful/-able": "their respective + N" = tương ứng của riêng từng người/nhóm. Bẫy: "prospective" = tiềm năng (prospective clients); "respectful" = lễ phép; "respectable" = đáng kính/khá tốt.',
      },
      {
        id: 'toeic-p5-7-q9',
        prompt:
          'Because packaging accounts for less than one percent of unit cost, the paper surcharge had a ________ effect on retail prices.',
        options: ['negligent', 'neglected', 'negligible', 'neglecting'],
        answerIndex: 2,
        explanation:
          'Cặp bẫy 900+: "negligible" = không đáng kể, quá nhỏ đến mức có thể bỏ qua (negligible effect/difference). Bẫy: "negligent" = cẩu thả, tắc trách (chỉ hành vi con người).',
      },
      {
        id: 'toeic-p5-7-q10',
        prompt:
          'All requests for branded letterhead, envelopes, and other office ________ should be submitted through Facilities.',
        options: ['stationary', 'stationery', 'stations', 'stature'],
        answerIndex: 1,
        explanation:
          'Cặp đồng âm kinh điển văn phòng: "stationery" (chữ "e" = envelope) = văn phòng phẩm (giấy tiêu đề, phong bì). Bẫy: "stationary" (chữ "a") = đứng yên một chỗ, cố định.',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p5-7-kp1',
        questionId: 'toeic-p5-7-q1',
        term: 'complimentary vs complementary',
        meaning: 'complimentary = miễn phí; complementary = bổ sung/bổ trợ cho nhau.',
        category: 'trap',
        note: 'Mẹo nhớ: "complImentary" có chữ "I" → Free for "I" (tặng miễn phí); "complEmentary" → complEte (bổ sung cho trọn vẹn).',
      },
      {
        id: 'toeic-p5-7-kp2',
        questionId: 'toeic-p5-7-q2',
        term: 'proceeds (n, pl) vs procedures',
        meaning: 'proceeds = doanh thu/tiền thu được (từ bán vé, đấu giá); procedures = quy trình thủ tục.',
        category: 'trap',
      },
      {
        id: 'toeic-p5-7-kp3',
        questionId: 'toeic-p5-7-q3',
        term: 'adverse vs averse',
        meaning: 'adverse = bất lợi, gây hại (adverse impact/weather); averse (to) = ác cảm, ngại rủi ro.',
        category: 'trap',
      },
      {
        id: 'toeic-p5-7-kp4',
        questionId: 'toeic-p5-7-q4',
        term: 'apprise (sb of) vs appraise (sth)',
        meaning: 'apprise = thông báo cho ai biết; appraise = thẩm định, định giá.',
        category: 'trap',
      },
      {
        id: 'toeic-p5-7-kp5',
        questionId: 'toeic-p5-7-q5',
        term: 'discrete vs discreet',
        meaning: 'discrete = riêng biệt, tách rời; discreet = kín đáo, tế nhị.',
        category: 'trap',
        note: 'Mẹo nhớ: "disc-r-e-t-e" có chữ "t" ngăn cách 2 chữ "e" → tách biệt!',
      },
      {
        id: 'toeic-p5-7-kp6',
        questionId: 'toeic-p5-7-q6',
        term: 'imminent vs eminent',
        meaning: 'imminent = sắp xảy ra ngay trước mắt; eminent = lỗi lạc, nổi tiếng.',
        category: 'trap',
      },
      {
        id: 'toeic-p5-7-kp7',
        questionId: 'toeic-p5-7-q7',
        term: 'ensure vs assure vs insure',
        meaning: 'ensure + that (đảm bảo); assure + sb + that (trấn an ai); insure + sth (mua bảo hiểm).',
        category: 'trap',
        note: 'Nhìn ngay sau chỗ trống: nếu không có tân ngữ chỉ người trước "that" → loại ngay "assure"!',
      },
      {
        id: 'toeic-p5-7-kp8',
        questionId: 'toeic-p5-7-q8',
        term: 'respective vs prospective',
        meaning: 'respective = tương ứng của mỗi bên; prospective = tiềm năng, dự kiến trong tương lai.',
        category: 'trap',
      },
      {
        id: 'toeic-p5-7-kp9',
        questionId: 'toeic-p5-7-q9',
        term: 'negligible vs negligent',
        meaning: 'negligible = không đáng kể; negligent = cẩu thả, thiếu trách nhiệm.',
        category: 'trap',
      },
      {
        id: 'toeic-p5-7-kp10',
        questionId: 'toeic-p5-7-q10',
        term: 'stationery vs stationary',
        meaning: 'stationery (n) = văn phòng phẩm; stationary (adj) = đứng yên, không di chuyển.',
        category: 'trap',
        note: 'Mẹo nhớ: "stationEry" chứa chữ "E" như "Envelopes / pEn / papEr".',
      },
    ],
  },
  {
    id: 'toeic-p5-speed-drill-8',
    exam: 'TOEIC',
    section: 'part5',
    title: 'Part 5 Speed Drill #8 — Advanced Syntax & Mixed 900+',
    targetTimeSec: 200,
    passages: [],
    questions: [
      {
        id: 'toeic-p5-8-q1',
        prompt:
          'By the end of next quarter, the fleet engineering division ________ the retrofit of all sixty electric delivery vans.',
        options: ['completes', 'completed', 'will have completed', 'has completed'],
        answerIndex: 2,
        explanation:
          'Mốc "By + thời điểm tương lai" ("By the end of next quarter") diễn tả hành động sẽ hoàn tất TRƯỚC một mốc trong tương lai → chia Tương lai hoàn thành "will have completed".',
      },
      {
        id: 'toeic-p5-8-q2',
        prompt:
          '________ verified by Quality Assurance, each diagnostic kit is sealed with a tamper-evident holographic label.',
        options: ['During', 'Once', 'Despite', 'Because of'],
        answerIndex: 1,
        explanation:
          'Rút gọn mệnh đề trạng ngữ thời gian dạng bị động: "Once (it is) verified by Quality Assurance..." (Một khi đã được QA xác minh...). Ba phương án còn lại đều là giới từ không đứng trực tiếp trước quá khứ phân từ "verified".',
      },
      {
        id: 'toeic-p5-8-q3',
        prompt:
          'The updated maintenance budget prioritizes preventive diagnostics ________ costly emergency equipment replacements.',
        options: ['as opposed to', 'in addition to', 'with respect to', 'on behalf of'],
        answerIndex: 0,
        explanation:
          'Quan hệ đối lập lựa chọn giữa hai phương án ("ưu tiên chẩn đoán phòng ngừa THAY VÌ thay thế khẩn cấp tốn kém") → cụm giới từ "as opposed to" (= rather than).',
      },
      {
        id: 'toeic-p5-8-q4',
        prompt:
          'The launch postponement stemmed not ________ from software defects as from delays in obtaining telecom certification.',
        options: ['as much', 'so much', 'too much', 'very much'],
        answerIndex: 1,
        explanation:
          'Cấu trúc tương quan 900+: "not so much A as B" (không hẳn là do A mà chủ yếu là do B). Chú ý chữ "as" phía sau làm tín hiệu nhận diện tức thì.',
      },
      {
        id: 'toeic-p5-8-q5',
        prompt:
          '________ of whether the regional acquisition closes in June or July, customer-support hours will remain unchanged.',
        options: ['Despite', 'Regardless', 'Instead', 'Because'],
        answerIndex: 1,
        explanation:
          'Cụm cố định: "Regardless of + whether-clause / NP" (bất kể việc mua lại hoàn tất vào tháng 6 hay tháng 7). "Despite" không đi với "of".',
      },
      {
        id: 'toeic-p5-8-q6',
        prompt:
          'After evaluating both on-site servers and hybrid cloud hosting, the committee endorsed the ________ for its scalability.',
        options: ['later', 'latter', 'latest', 'last'],
        answerIndex: 1,
        explanation:
          'Đối chiếu cặp đối tượng đã nêu ("on-site servers" và "hybrid cloud hosting"): "the former" (cái trước) và "the latter" (cái sau — hybrid cloud hosting). Bẫy: "later" là muộn hơn về thời gian.',
      },
      {
        id: 'toeic-p5-8-q7',
        prompt:
          'Hardly had the annual dividend increase been announced ________ institutional demand pushed the stock to a record high.',
        options: ['than', 'when', 'while', 'since'],
        answerIndex: 1,
        explanation:
          'Cặp đảo ngữ thời gian chuẩn 900+: "Hardly / Scarcely + had + S + V3 + WHEN + S + V2" (vừa mới công bố thì lập tức...). Bẫy kinh điển: "than" chỉ đi với "No sooner... than".',
      },
      {
        id: 'toeic-p5-8-q8',
        prompt:
          '________ overwhelming was early response to the trade workshop that organizers had to book a larger auditorium.',
        options: ['Such', 'So', 'Very', 'Too'],
        answerIndex: 1,
        explanation:
          'Đảo ngữ nhấn mạnh kết quả: "So + Adj (overwhelming) + be + S + that-clause". Bẫy: "Such" phải đi với cụm danh từ (không đứng trực tiếp trước tính từ đơn "overwhelming").',
      },
      {
        id: 'toeic-p5-8-q9',
        prompt:
          'The sharp reduction in warehouse injuries can be largely ________ to the new ergonomic lifting guidelines.',
        options: ['contributed', 'attributed', 'distributed', 'substituted'],
        answerIndex: 1,
        explanation:
          'Cặp bẫy động từ "-tribute" 850+: "be attributed to + N" (được quy nguyên nhân là nhờ/do...). Bẫy: "contribute to" dùng ở thể CHỦ ĐỘNG (A contributes to B = A góp phần vào B), không dùng bị động "be contributed to".',
      },
      {
        id: 'toeic-p5-8-q10',
        prompt:
          'CoreGrid engineers developed the encryption firmware in ________ with independent cybersecurity auditors.',
        options: ['tandem', 'excess', 'charge', 'favor'],
        answerIndex: 0,
        explanation:
          'Collocation thương mại 900+: "in tandem with + sb/sth" (phối hợp song hành, cùng lúc với...). Bẫy: "in excess of" (vượt quá), "in charge of" (phụ trách), "in favor of" (ủng hộ) đều đi với "of".',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p5-8-kp1',
        questionId: 'toeic-p5-8-q1',
        term: 'By + future time → will have + V3',
        meaning: 'Tương lai hoàn thành diễn tả hành động hoàn tất trước một thời điểm tương lai.',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-8-kp2',
        questionId: 'toeic-p5-8-q2',
        term: 'Once + V3 (Reduced Adverbial Clause)',
        meaning: 'Một khi đã được... (rút gọn mệnh đề trạng ngữ bị động cùng chủ ngữ).',
        category: 'grammar',
        note: 'Chỉ liên từ (Once, When, Unless, Although) mới đứng trước V-ed rút gọn; giới từ (During, Despite) thì KHÔNG.',
      },
      {
        id: 'toeic-p5-8-kp3',
        questionId: 'toeic-p5-8-q3',
        term: 'as opposed to + NP',
        meaning: 'Trái ngược với / Thay vì (đối chiếu 2 lựa chọn).',
        category: 'vocab',
      },
      {
        id: 'toeic-p5-8-kp4',
        questionId: 'toeic-p5-8-q4',
        term: 'not so much A as B',
        meaning: 'Không hẳn là A mà đúng hơn/chủ yếu là B.',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-8-kp5',
        questionId: 'toeic-p5-8-q5',
        term: 'Regardless of + NP / whether-clause',
        meaning: 'Bất kể / Không phân biệt điều kiện nào.',
        category: 'trap',
        note: 'Bẫy giới từ: Regardless OF ≠ Despite (không có "of").',
      },
      {
        id: 'toeic-p5-8-kp6',
        questionId: 'toeic-p5-8-q6',
        term: 'the former ... the latter',
        meaning: 'Cái được nhắc trước ... cái được nhắc sau (trong 2 đối tượng).',
        category: 'trap',
        note: 'Tránh nhầm chính tả giữa "latter" (cái thứ hai) và "later" (muộn hơn).',
      },
      {
        id: 'toeic-p5-8-kp7',
        questionId: 'toeic-p5-8-q7',
        term: 'Hardly had + S + V3 + when + S + V2',
        meaning: 'Vừa mới làm A thì ngay lập tức B xảy ra.',
        category: 'trap',
        note: 'Cặp bẫy cố định: Hardly / Scarcely ... WHEN ≠ No sooner ... THAN.',
      },
      {
        id: 'toeic-p5-8-kp8',
        questionId: 'toeic-p5-8-q8',
        term: 'So + Adj + be + S + that',
        meaning: 'Đảo ngữ nhấn mạnh mức độ lớn đến nỗi dẫn tới hệ quả phía sau.',
        category: 'grammar',
      },
      {
        id: 'toeic-p5-8-kp9',
        questionId: 'toeic-p5-8-q9',
        term: 'be attributed to vs contribute to',
        meaning: 'be attributed to = được cho là nhờ/do nguyên nhân; contribute to = góp phần vào (chủ động).',
        category: 'trap',
      },
      {
        id: 'toeic-p5-8-kp10',
        questionId: 'toeic-p5-8-q10',
        term: 'in tandem with + NP',
        meaning: 'Phối hợp chặt chẽ / Thực hiện song song cùng với.',
        category: 'vocab',
      },
    ],
  },

  // ==================== 6 NEW TOEIC PART 6 TEXT COMPLETION SETS (850-900+, WITH KEYPOINTS) ====================
  {
    id: 'toeic-p6-it-maintenance',
    exam: 'TOEIC',
    section: 'part6',
    title: 'Part 6 Text Completion — Scheduled IT System Maintenance Notice',
    targetTimeSec: 240,
    passages: [
      {
        id: 'toeic-p6-it-p1',
        label: 'IT Notice',
        content: [
          'SYSTEM MAINTENANCE ADVISORY — ENTERPRISE ERP UPGRADE',
          'From: Information Technology Operations | Date: August 12',
          '',
          'This Saturday, August 16, IT Operations will perform a mandatory database security upgrade on our enterprise resource planning (ERP) cluster between 10:00 P.M. and 3:00 A.M. We have scheduled this window overnight so that daily customer-facing workflows continue with [1] disruption.',
          '',
          'During the five-hour maintenance window, invoicing dashboards, warehouse barcode sync, and remote VPN file drives will be temporarily unavailable. [2] All regional branch staff are therefore asked to save open purchase orders and sign out of ERP terminals no later than 9:45 P.M.',
          '',
          'Once automated integrity checks conclude, our engineering team will [3] full read-and-write permissions and post an all-clear bulletin on the status page. [4] any urgent billing tickets arise while systems are offline, please contact the 24-hour incident hotline at extension 4400.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-p6-it-q1',
        prompt: 'Choose the best word to fill in blank [1].',
        options: ['minimize', 'minimal', 'minimally', 'minimums'],
        answerIndex: 1,
        explanation:
          'Cần tính từ đứng trước danh từ không đếm được "disruption" → "minimal disruption" (sự gián đoạn tối thiểu). "Minimize" là động từ; "minimally" là trạng từ.',
      },
      {
        id: 'toeic-p6-it-q2',
        prompt: 'Choose the best sentence to insert into blank [2].',
        options: [
          'Users who remain logged in past 10:00 P.M. risk losing unsaved transaction entries.',
          'New ergonomic keyboards will be distributed to accounting staff early next week.',
          'Our London subsidiary completed its office relocation ahead of schedule last month.',
          'Please submit annual vacation requests directly to your department supervisor.',
        ],
        answerIndex: 0,
        explanation:
          'Liên kết nguyên nhân–kết quả cực chặt với câu sau ("All regional branch staff are THEREFORE asked to save open purchase orders and sign out..."). Câu A giải thích lý do phải lưu và đăng xuất trước 9:45 P.M. (nếu giữ phiên đăng nhập quá 10:00 P.M. sẽ có nguy cơ mất dữ liệu chưa lưu).',
      },
      {
        id: 'toeic-p6-it-q3',
        prompt: 'Choose the best verb to fill in blank [3].',
        options: ['revoke', 'restore', 'relocate', 'resign'],
        answerIndex: 1,
        explanation:
          'Ngữ cảnh sau bảo trì: khi kiểm tra toàn vẹn dữ liệu hoàn tất, đội kỹ thuật sẽ "khôi phục" quyền đọc–ghi đầy đủ → "restore full permissions". Bẫy: "revoke" (thu hồi quyền — ngược nghĩa).',
      },
      {
        id: 'toeic-p6-it-q4',
        prompt: 'Choose the best word to fill in blank [4].',
        options: ['Despite', 'Unless', 'Should', 'Whereas'],
        answerIndex: 2,
        explanation:
          'Đảo ngữ điều kiện loại 1 trong thông báo IT: "Should any urgent billing tickets arise..., please contact..." (= If any urgent tickets should arise). Chú ý động từ nguyên mẫu "arise" đi với "Should".',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p6-it-kp1',
        questionId: 'toeic-p6-it-q1',
        term: 'minimal disruption (Adj + N)',
        meaning: 'Mức độ gián đoạn tối thiểu (collocation tần suất cao trong thông báo bảo trì).',
        category: 'grammar',
      },
      {
        id: 'toeic-p6-it-kp2',
        questionId: 'toeic-p6-it-q2',
        term: 'Sentence Insertion — "therefore" clue',
        meaning: 'Mẹo chèn câu Part 6: đọc chữ "therefore" ở câu ngay sau để tìm câu nêu nguyên nhân/rủi ro trực tiếp.',
        category: 'trap',
        note: 'Câu sau yêu cầu "save & sign out" → câu cần chèn phải giải thích rủi ro "losing unsaved entries".',
      },
      {
        id: 'toeic-p6-it-kp3',
        questionId: 'toeic-p6-it-q3',
        term: 'restore permissions / access',
        meaning: 'Khôi phục quyền truy cập / vận hành trở lại bình thường (đối nghĩa: revoke).',
        category: 'vocab',
      },
      {
        id: 'toeic-p6-it-kp4',
        questionId: 'toeic-p6-it-q4',
        term: 'Should + S + V(bare) (Part 6 Conditional)',
        meaning: 'Nếu phát sinh tình huống... thì vui lòng liên hệ... (đảo ngữ điều kiện trang trọng).',
        category: 'grammar',
      },
    ],
  },
  {
    id: 'toeic-p6-partner-contract',
    exam: 'TOEIC',
    section: 'part6',
    title: 'Part 6 Text Completion — Strategic Partner Contract Signing Invitation',
    targetTimeSec: 240,
    passages: [
      {
        id: 'toeic-p6-partner-p1',
        label: 'Invitation Letter',
        content: [
          'NORTHSTAR RENEWABLES CORP.',
          'September 8',
          '',
          'Mr. Hiroyuki Sato, Managing Director',
          'Kansai Precision Components Ltd.',
          '',
          'Dear Mr. Sato,',
          '',
          'Over the past six months, our commercial and legal teams [1] every technical specification and pricing schedule for our multi-year turbine supply partnership. On behalf of our Board of Directors, I am pleased to invite you and your senior delegation to our Vancouver headquarters on Tuesday, September 23, to formally [2] the Master Distribution Agreement.',
          '',
          'The signing ceremony will commence at 10:30 A.M. in the Executive Boardroom on the eighteenth floor. [3] During the afternoon session, our supply-chain directors will also walk your engineering leads through our fourth-quarter manufacturing timetable.',
          '',
          'We have reserved executive suites for your delegation at the Bayside Grand Hotel for the evenings of September 22 and 23. [4] complimentary private car transfers between the airport and the hotel have been arranged upon receipt of your flight itinerary.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-p6-partner-q1',
        prompt: 'Choose the best verb form to fill in blank [1].',
        options: ['finalize', 'have finalized', 'will finalize', 'finalizing'],
        answerIndex: 1,
        explanation:
          'Cụm trạng ngữ thời gian kinh điển "Over the past six months" (trong suốt 6 tháng qua tính đến nay) luôn đi với thì Hiện tại hoàn thành → "have finalized".',
      },
      {
        id: 'toeic-p6-partner-q2',
        prompt: 'Choose the best verb to fill in blank [2].',
        options: ['execute', 'exhibit', 'exempt', 'exceed'],
        answerIndex: 0,
        explanation:
          'Collocation pháp lý/thương mại 900+: "execute an agreement / contract" = chính thức ký kết và đưa hợp đồng vào hiệu lực. Bẫy: đừng dịch "execute" theo nghĩa thông thường mà bỏ qua nghĩa ký kết hợp đồng rất quen trong ETS!',
      },
      {
        id: 'toeic-p6-partner-q3',
        prompt: 'Choose the best sentence to insert into blank [3].',
        options: [
          'All quarterly warranty claims must be photographed prior to returning defective parts.',
          'Following the brief ceremony, our executive team will host a private luncheon in the Harbor Suite.',
          'Unfortunately, the eighteenth-floor elevators are closed permanently for structural remodeling.',
          'Applicants for the summer engineering internship should upload academic transcripts online.',
        ],
        answerIndex: 1,
        explanation:
          'Mạch trình tự thời gian đoạn 2: 10:30 A.M. làm lễ ký kết (câu 1) → ngay sau buổi lễ có tiệc trưa (câu B) → buổi chiều họp lịch sản xuất (câu 3). Mạch sáng–trưa–chiều khớp tuyệt đối.',
      },
      {
        id: 'toeic-p6-partner-q4',
        prompt: 'Choose the best transition word to fill in blank [4].',
        options: ['Nevertheless,', 'In addition,', 'Conversely,', 'Otherwise,'],
        answerIndex: 1,
        explanation:
          'Hai câu đoạn 3 liệt kê thêm quyền lợi tiếp đón đối tác (đã đặt phòng khách sạn + THÊM VÀO ĐÓ đã bố trí xe đưa đón sân bay miễn phí) → chọn trạng từ bổ sung cùng chiều "In addition,".',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p6-partner-kp1',
        questionId: 'toeic-p6-partner-q1',
        term: 'Over the past + time → Present Perfect',
        meaning: 'Dấu hiệu vàng của thì Hiện tại hoàn thành (have/has + V3) kéo dài tới hiện tại.',
        category: 'grammar',
      },
      {
        id: 'toeic-p6-partner-kp2',
        questionId: 'toeic-p6-partner-q2',
        term: 'execute an agreement / contract',
        meaning: 'Chính thức ký kết và thi hành hợp đồng (từ vựng thương mại 900+).',
        category: 'vocab',
        note: 'Bẫy nghĩa: trong TOEIC, "execute a contract/addendum" = sign and make legally valid.',
      },
      {
        id: 'toeic-p6-partner-kp3',
        questionId: 'toeic-p6-partner-q3',
        term: 'Sentence Insertion — Chronological Bridge',
        meaning: 'Kết nối mốc thời gian sáng (10:30 A.M.) → trưa (Following the ceremony, luncheon) → chiều (afternoon session).',
        category: 'trap',
      },
      {
        id: 'toeic-p6-partner-kp4',
        questionId: 'toeic-p6-partner-q4',
        term: 'In addition, (Additive Connector)',
        meaning: 'Thêm vào đó (bổ sung tiện ích/luận điểm cùng chiều với câu liền trước).',
        category: 'grammar',
      },
    ],
  },
  {
    id: 'toeic-p6-product-launch-article',
    exam: 'TOEIC',
    section: 'part6',
    title: 'Part 6 Text Completion — Internal Article on New Product Launch',
    targetTimeSec: 240,
    passages: [
      {
        id: 'toeic-p6-launch-p1',
        label: 'Internal Article',
        content: [
          'VERDANT INDUSTRIAL NEWSLETTER — INNOVATION SPOTLIGHT',
          'EcoSense Grid Monitor Launches Across Commercial Markets',
          '',
          'After eighteen months of joint research between our Berlin and Osaka engineering laboratories, Verdant Industrial officially released the EcoSense Pro smart energy monitor yesterday. Designed for high-output manufacturing plants, the wireless sensor array tracks real-time power anomalies and reduces peak utility waste [1] without interrupting assembly lines.',
          '',
          'Prior to yesterday’s commercial rollout, our product validation team supervised a six-month field [2] across twelve partner automotive facilities. Plant supervisors reported an average 19 percent drop in off-peak electricity consumption within ninety days of installation. [3] senior leadership accelerated mass production at our Stuttgart plant to prepare for global distribution.',
          '',
          '[4] Sales representatives across all regional offices can download updated product brochures and ROI calculators from the Brand Hub starting this afternoon.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-p6-launch-q1',
        prompt: 'Choose the best word to fill in blank [1].',
        options: ['significance', 'significant', 'significantly', 'signify'],
        answerIndex: 2,
        explanation:
          'Cần trạng từ bổ nghĩa cho động từ "reduces" (giảm lãng phí điện năng giờ cao điểm một cách đáng kể) → "significantly".',
      },
      {
        id: 'toeic-p6-launch-q2',
        prompt: 'Choose the best noun to fill in blank [2].',
        options: ['deployment', 'departure', 'depletion', 'dependence'],
        answerIndex: 0,
        explanation:
          'Collocation kỹ thuật/sản phẩm 850+: "field deployment" (triển khai thử nghiệm thực tế tại hiện trường/nhà máy đối tác). Bẫy: "depletion" (sự cạn kiệt tài nguyên), "departure" (sự khởi hành).',
      },
      {
        id: 'toeic-p6-launch-q3',
        prompt: 'Choose the best transition phrase to fill in blank [3].',
        options: ['Even so,', 'As a result,', 'On the contrary,', 'Instead,'],
        answerIndex: 1,
        explanation:
          'Quan hệ nhân–quả rõ nét: nhờ nhà máy thử nghiệm báo cáo giảm trung bình 19% điện năng (câu trước), KẾT QUẢ LÀ ban lãnh đạo đẩy nhanh sản xuất hàng loạt (câu sau) → "As a result,".',
      },
      {
        id: 'toeic-p6-launch-q4',
        prompt: 'Choose the best sentence to insert into blank [4].',
        options: [
          'Employees wishing to reserve company parking spaces must renew their decals before December.',
          'The cafeteria menu will feature seasonal vegetarian dishes every Wednesday afternoon.',
          'Preorders from European utility providers have already exceeded initial projections by forty percent.',
          'Legacy desktop monitors should be returned to the basement recycling depot by Friday.',
        ],
        answerIndex: 2,
        explanation:
          'Đầu đoạn 3 chuyển sang kết quả thương mại và hành động của đội ngũ kinh doanh ("Sales representatives... can download product brochures and ROI calculators"): câu C nêu con số đơn đặt trước vượt 40% dự kiến tạo cầu nối mượt mà sang hướng dẫn hỗ trợ bán hàng.',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p6-launch-kp1',
        questionId: 'toeic-p6-launch-q1',
        term: 'reduces ... significantly (V + O + Adv)',
        meaning: 'Trạng từ đứng sau cụm tân ngữ để bổ nghĩa cho động từ ngoại "reduces".',
        category: 'grammar',
      },
      {
        id: 'toeic-p6-launch-kp2',
        questionId: 'toeic-p6-launch-q2',
        term: 'field deployment',
        meaning: 'Triển khai thiết bị/giải pháp thực tế tại hiện trường.',
        category: 'vocab',
      },
      {
        id: 'toeic-p6-launch-kp3',
        questionId: 'toeic-p6-launch-q3',
        term: 'As a result, (Cause → Effect)',
        meaning: 'Kết quả là / Do đó (nối thành tích thử nghiệm với quyết định mở rộng sản xuất).',
        category: 'grammar',
      },
      {
        id: 'toeic-p6-launch-kp4',
        questionId: 'toeic-p6-launch-q4',
        term: 'Sentence Insertion — Topic Sentence Link',
        meaning: 'Câu mở đoạn mới nêu tín hiệu thị trường ("Preorders exceeded...") dẫn dắt trực tiếp vào hành động của đội Sales.',
        category: 'trap',
      },
    ],
  },
  {
    id: 'toeic-p6-delivery-complaint',
    exam: 'TOEIC',
    section: 'part6',
    title: 'Part 6 Text Completion — Shipping Delay Complaint Response Email',
    targetTimeSec: 240,
    passages: [
      {
        id: 'toeic-p6-complaint-p1',
        label: 'Customer Email',
        content: [
          'To: Clara Lindholm, Purchasing Lead <c.lindholm@nordicbake.se>',
          'From: Daniel Park, Client Resolution Manager <d.park@harborcraft.com>',
          'Date: April 18',
          'Subject: Resolution for Delayed Order #HC-9042',
          '',
          'Dear Ms. Lindholm,',
          '',
          'Thank you for bringing the damaged outer cartons and two-day transit delay on Order #HC-9042 to our immediate attention. We sincerely apologize for the disruption this caused to your bakery’s weekend production schedule and are taking immediate steps to [1] the issue.',
          '',
          '[2] Our logistics coordinator has also shared the new air-waybill tracking code with your receiving dock supervisor so your team can monitor its arrival in real time.',
          '',
          'In recognition of the inconvenience, all express freight and handling surcharges on this order have been fully [3] from your monthly billing statement. [4] we have placed a 15 percent goodwill credit on your corporate account toward your next equipment restock.',
          '',
          'Please let me know if there is anything further I can assist with.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-p6-complaint-q1',
        prompt: 'Choose the best verb to fill in blank [1].',
        options: ['rectify', 'replicate', 'relinquish', 'retain'],
        answerIndex: 0,
        explanation:
          'Collocation xử lý khiếu nại 850–900+: "rectify an issue / error / discrepancy" (khắc phục, sửa chữa sai sót). Bẫy: "replicate" = sao chép/tái tạo; "relinquish" = từ bỏ quyền kiểm soát; "retain" = giữ lại.',
      },
      {
        id: 'toeic-p6-complaint-q2',
        prompt: 'Choose the best sentence to insert into blank [2].',
        options: [
          'Our annual shareholder meeting will be livestreamed from the downtown auditorium next month.',
          'Please remember to wear protective eyewear whenever entering the packaging facility.',
          'We recently expanded our catalog to include stainless-steel commercial refrigeration units.',
          'A replacement consignment has already been dispatched via overnight air freight at no extra cost.',
        ],
        answerIndex: 3,
        explanation:
          'Câu sau nhắc trực tiếp "the NEW air-waybill tracking code" (mã vận đơn hàng không MỚI) → câu mở đoạn [2] bắt buộc phải đề cập tới lô hàng thay thế gửi bằng đường hàng không ("overnight air freight") ở đáp án D!',
      },
      {
        id: 'toeic-p6-complaint-q3',
        prompt: 'Choose the best word to fill in blank [3].',
        options: ['waive', 'waiving', 'waived', 'waiver'],
        answerIndex: 2,
        explanation:
          'Cấu trúc bị động thì hiện tại hoàn thành: "surcharges ... have been fully + V3 (waived)" (các phụ phí đã được miễn hoàn toàn).',
      },
      {
        id: 'toeic-p6-complaint-q4',
        prompt: 'Choose the best transition word to fill in blank [4].',
        options: ['However,', 'Furthermore,', 'Otherwise,', 'Nevertheless,'],
        answerIndex: 1,
        explanation:
          'Quan hệ bổ sung hai biện pháp đền bù cùng chiều: vừa miễn toàn bộ phụ phí (câu 1), HƠN NỮA còn tặng thêm 15% credit cho đơn tiếp theo (câu 2) → "Furthermore,".',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p6-complaint-kp1',
        questionId: 'toeic-p6-complaint-q1',
        term: 'rectify an issue / error',
        meaning: 'Khắc phục, xử lý dứt điểm sự cố hoặc sai sót (từ vựng CSKH 900+).',
        category: 'vocab',
      },
      {
        id: 'toeic-p6-complaint-kp2',
        questionId: 'toeic-p6-complaint-q2',
        term: 'Sentence Insertion — Definite Article Clue ("the new air-waybill")',
        meaning: 'Cụm xác định "the new air-waybill" ở câu sau khóa chặt đáp án có "overnight air freight" đứng ngay trước.',
        category: 'trap',
      },
      {
        id: 'toeic-p6-complaint-kp3',
        questionId: 'toeic-p6-complaint-q3',
        term: 'have been fully waived (Present Perfect Passive)',
        meaning: 'Đã được miễn trừ hoàn toàn (phí vận chuyển/phụ phí).',
        category: 'grammar',
      },
      {
        id: 'toeic-p6-complaint-kp4',
        questionId: 'toeic-p6-complaint-q4',
        term: 'Furthermore, (Adding Compensation)',
        meaning: 'Hơn nữa / Ngoài ra (liệt kê thêm quyền lợi bồi thường cùng chiều).',
        category: 'grammar',
      },
    ],
  },
  {
    id: 'toeic-p6-travel-expense-policy',
    exam: 'TOEIC',
    section: 'part6',
    title: 'Part 6 Text Completion — Revised Business Travel Reimbursement Policy',
    targetTimeSec: 240,
    passages: [
      {
        id: 'toeic-p6-travel-p1',
        label: 'Policy Memo',
        content: [
          'MEMORANDUM — UPDATED CORPORATE TRAVEL EXPENSE GUIDELINES',
          'To: All Regional Staff | From: Corporate Finance | Effective: October 1',
          '',
          'To streamline international trip budgeting and reduce administrative turnaround times, Corporate Finance has updated the business travel reimbursement policy. Starting October 1, only [1] economy-class airfares booked at least fourteen days in advance through the Compass Travel Portal qualify for automatic reimbursement.',
          '',
          'Daily meal allowances have also been adjusted to reflect current hospitality rates in major metropolitan hubs. [2] the standard domestic per-diem cap has increased from $65 to $80 per full travel day, while international metropolitan assignments are now capped at $115.',
          '',
          'Employees must upload itemized digital receipts within fifteen business days of returning from a trip to [3] all lodging, rail, and client-dining charges. [4] Questions regarding exceptional itinerary changes should be directed to travelaudit@meridiangroup.com.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-p6-travel-q1',
        prompt: 'Choose the best word to fill in blank [1].',
        options: ['authorize', 'authority', 'authorized', 'authorizing'],
        answerIndex: 2,
        explanation:
          'Cần tính từ phân từ bị động bổ nghĩa cho "economy-class airfares" (vé hạng phổ thông ĐÃ ĐƯỢC PHÊ DUYỆT) → "authorized".',
      },
      {
        id: 'toeic-p6-travel-q2',
        prompt: 'Choose the best transition word to fill in blank [2].',
        options: ['Specifically,', 'Nevertheless,', 'Otherwise,', 'Conversely,'],
        answerIndex: 0,
        explanation:
          'Câu trước nêu chung chung ("định mức ăn uống đã được điều chỉnh"), câu sau đưa ra con số cụ thể ($65 → $80 và $115) → chọn trạng từ cụ thể hóa "Specifically," (Cụ thể là).',
      },
      {
        id: 'toeic-p6-travel-q3',
        prompt: 'Choose the best verb to fill in blank [3].',
        options: ['substantiate', 'speculate', 'suspend', 'surpass'],
        answerIndex: 0,
        explanation:
          'Collocation tài chính/kiểm toán 900+: "substantiate expenses / charges" (cung cấp chứng từ chứng minh tính hợp lệ của khoản chi). Bẫy: "speculate" (suy đoán), "suspend" (đình chỉ), "surpass" (vượt qua).',
      },
      {
        id: 'toeic-p6-travel-q4',
        prompt: 'Choose the best sentence to insert into blank [4].',
        options: [
          'The employee fitness center on the third floor will close early for floor waxing this Friday.',
          'Submissions lacking valid receipts or prior managerial sign-off will be returned for clarification before payout.',
          'New hires are encouraged to attend the voluntary orientation coffee hour next Tuesday morning.',
          'All quarterly product-design prototypes must remain inside the secured engineering vault.',
        ],
        answerIndex: 1,
        explanation:
          'Liên kết chặt chẽ với câu trước về quy định tải lên hóa đơn chi tiết trong 15 ngày làm việc: câu B nêu hệ quả khi hồ sơ thiếu hóa đơn hợp lệ hoặc thiếu chữ ký duyệt của quản lý ("lacking valid receipts... will be returned before payout").',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p6-travel-kp1',
        questionId: 'toeic-p6-travel-q1',
        term: 'authorized + noun (Past Participle Adj)',
        meaning: 'Đã được cấp phép / phê duyệt chính thức (authorized airfares, authorized personnel).',
        category: 'grammar',
      },
      {
        id: 'toeic-p6-travel-kp2',
        questionId: 'toeic-p6-travel-q2',
        term: 'Specifically, (General → Exact Numbers)',
        meaning: 'Cụ thể là (chuyển từ tuyên bố khái quát sang số liệu chi tiết $65 → $80).',
        category: 'grammar',
      },
      {
        id: 'toeic-p6-travel-kp3',
        questionId: 'toeic-p6-travel-q3',
        term: 'substantiate expenses / claims',
        meaning: 'Chứng minh tính xác thực bằng chứng từ/hóa đơn (từ vựng kiểm toán 900+).',
        category: 'vocab',
      },
      {
        id: 'toeic-p6-travel-kp4',
        questionId: 'toeic-p6-travel-q4',
        term: 'Sentence Insertion — Compliance Consequence',
        meaning: 'Cấu trúc quen thuộc của Policy Memo ETS: nêu quy định nộp chứng từ → câu chèn cảnh báo hệ quả khi thiếu chứng từ.',
        category: 'trap',
      },
    ],
  },
  {
    id: 'toeic-p6-internal-training',
    exam: 'TOEIC',
    section: 'part6',
    title: 'Part 6 Text Completion — Internal Leadership Training & Recruiting Letter',
    targetTimeSec: 240,
    passages: [
      {
        id: 'toeic-p6-training-p1',
        label: 'HR Letter',
        content: [
          'INTERNAL TALENT DEVELOPMENT — CALL FOR APPLICATIONS',
          'From: People & Culture Division | Date: January 15',
          '',
          'As Pinnacle MedTech prepares to open three regional operations hubs over the coming year, we are launching our six-month Emerging Leaders Accelerator. The program is specifically designed to [1] high-potential supervisors for senior management roles across our supply-chain, regulatory, and clinical divisions.',
          '',
          'We invite applications from full-time employees who have [2] strong cross-functional collaboration during at least two years with the company. Selected fellows will complete biweekly financial-strategy seminars and lead a live process-improvement initiative. [3]',
          '',
          'Only twenty-four seats are available for the spring cohort to keep workshop discussions interactive. [4] interested candidates are strongly encouraged to obtain manager endorsement and submit their statement of purpose via the Talent Portal by February 5.',
        ].join('\n'),
      },
    ],
    questions: [
      {
        id: 'toeic-p6-training-q1',
        prompt: 'Choose the best verb to fill in blank [1].',
        options: ['prepare', 'prevent', 'prescribe', 'postpone'],
        answerIndex: 0,
        explanation:
          'Cụm động từ chuẩn HR: "prepare sb for + role/position" (đào tạo, chuẩn bị năng lực cho quản lý tiềm năng đảm nhận vị trí cấp cao). Các động từ còn lại sai hoàn toàn cả nghĩa lẫn giới từ ("prevent from", "prescribe", "postpone").',
      },
      {
        id: 'toeic-p6-training-q2',
        prompt: 'Choose the best verb form to fill in blank [2].',
        options: ['demonstrate', 'demonstrating', 'demonstrated', 'demonstration'],
        answerIndex: 2,
        explanation:
          'Sau trợ động từ "who have ________" cần quá khứ phân từ tạo thì Hiện tại hoàn thành → "have demonstrated" (đã thể hiện năng lực phối hợp liên phòng ban).',
      },
      {
        id: 'toeic-p6-training-q3',
        prompt: 'Choose the best sentence to insert into blank [3].',
        options: [
          'All company shuttle buses will temporarily board passengers at the North Garage entrance.',
          'Invoices for external catering vendors should include a valid tax identification number.',
          'Participants will also be paired with senior vice presidents for individualized executive mentoring.',
          'The IT help desk plans to upgrade office Wi-Fi routers over the upcoming holiday weekend.',
        ],
        answerIndex: 2,
        explanation:
          'Nối tiếp trực tiếp câu trước ("Selected fellows will complete biweekly seminars and lead an initiative"): câu C dùng "Participants will ALSO be paired..." bổ sung cấu phần thứ 3 của chương trình đào tạo lãnh đạo.',
      },
      {
        id: 'toeic-p6-training-q4',
        prompt: 'Choose the best transition word to fill in blank [4].',
        options: ['However,', 'Therefore,', 'Conversely,', 'Otherwise,'],
        answerIndex: 1,
        explanation:
          'Quan hệ nguyên nhân–kết quả: vì chỉ có đúng 24 suất cho khóa mùa xuân (câu 1), DO ĐÓ ứng viên quan tâm được khuyến khích nộp sớm trước ngày 5/2 (câu 2) → "Therefore,".',
      },
    ],
    keyPoints: [
      {
        id: 'toeic-p6-training-kp1',
        questionId: 'toeic-p6-training-q1',
        term: 'prepare sb for + role',
        meaning: 'Đào tạo, trang bị kỹ năng giúp ai sẵn sàng đảm nhận vị trí cao hơn.',
        category: 'vocab',
      },
      {
        id: 'toeic-p6-training-kp2',
        questionId: 'toeic-p6-training-q2',
        term: 'have demonstrated (Present Perfect)',
        meaning: 'Đã chứng minh/thể hiện năng lực xuyên suốt quá trình công tác (collocation HR kinh điển).',
        category: 'grammar',
      },
      {
        id: 'toeic-p6-training-kp3',
        questionId: 'toeic-p6-training-q3',
        term: 'Sentence Insertion — Additive "also" + Synonym ("fellows" ↔ "Participants")',
        meaning: 'Bắt cặp từ đồng nghĩa "Selected fellows" ↔ "Participants" cùng tín hiệu mở rộng "will also".',
        category: 'trap',
      },
      {
        id: 'toeic-p6-training-kp4',
        questionId: 'toeic-p6-training-q4',
        term: 'Therefore, (Scarcity → Call to Action)',
        meaning: 'Do đó (nối giới hạn 24 suất với lời kêu gọi nộp hồ sơ sớm).',
        category: 'grammar',
      },
    ],
  },
];
