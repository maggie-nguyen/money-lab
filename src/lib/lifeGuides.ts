/**
 * Everyday saving guides for the "Daily life" wallet section. Vietnamese is
 * the source text; English mirrors it so the EN interface never shows
 * Vietnamese. Figures in the worked examples are illustrative round numbers
 * for the reader to swap for their own, not quoted prices.
 */
import type { Locale } from "@/lib/locale";

export type LifeGuideKey = "transport" | "fun" | "shopping" | "study";

interface GuideSection {
  heading: string;
  points: string[];
}

interface GuideText {
  intro: string;
  sections: GuideSection[];
  example: { title: string; lines: string[]; takeaway: string };
  checklist: string[];
}

export const LIFE_GUIDE_KEYS: readonly LifeGuideKey[] = ["transport", "fun", "shopping", "study"];

export function isLifeGuideKey(v: string): v is LifeGuideKey {
  return (LIFE_GUIDE_KEYS as readonly string[]).includes(v);
}

const GUIDES: Record<LifeGuideKey, Record<Locale, GuideText>> = {
  transport: {
    vi: {
      intro:
        "Đi lại là khoản chi lặp lại mỗi ngày, nên chỉ cần bớt vài nghìn mỗi chuyến là cuối tháng đã thấy khác biệt. Mục tiêu không phải là đi ít đi, mà là đi thông minh hơn.",
      sections: [
        {
          heading: "Xe buýt: rẻ nhất nếu đi đều",
          points: [
            "Học sinh, sinh viên thường được mua vé tháng giá ưu đãi. Nếu ngày nào cũng đi, vé tháng gần như luôn rẻ hơn mua vé lượt.",
            "Dùng app tra tuyến xe buýt (như BusMap) để xem xe sắp tới, đỡ phải đứng chờ rồi chán mà gọi xe ôm công nghệ.",
            "Mang thẻ học sinh hoặc giấy tờ theo yêu cầu khi làm vé tháng, và hỏi trước giá ở điểm bán vé gần trường.",
          ],
        },
        {
          heading: "Xe đạp và đi bộ",
          points: [
            "Quãng đường dưới 3 km thường đi xe đạp hoặc đi bộ được, vừa không tốn tiền vừa là thời gian vận động.",
            "Một chiếc xe đạp cũ còn tốt dùng được nhiều năm; tính ra chi phí mỗi ngày rất nhỏ so với gọi xe.",
          ],
        },
        {
          heading: "Gọi xe công nghệ: dùng khi thật cần",
          points: [
            "Đặt một ngưỡng: chỉ gọi xe khi trời mưa to, về muộn hoặc mang đồ nặng.",
            "Đi cùng bạn thì chọn xe 4 chỗ và chia đều, nhiều khi rẻ hơn mỗi người một xe máy.",
            "So giá giữa 2–3 app trước khi đặt; giá giờ cao điểm có thể chênh khá nhiều.",
            "Chưa tự kiếm tiền thì hỏi bố mẹ trước khi đặt xe bằng tài khoản gia đình.",
          ],
        },
        {
          heading: "Xe máy và xăng",
          points: [
            "Bơm lốp đủ hơi và bảo dưỡng đúng hạn giúp xe tốn ít xăng hơn.",
            "Gom việc vặt vào một chuyến thay vì chạy đi chạy lại nhiều lần trong ngày.",
          ],
        },
      ],
      example: {
        title: "Thử tính một tháng đi học (22 ngày, 2 chuyến/ngày)",
        lines: [
          "Gọi xe mỗi chuyến khoảng 20.000đ → 44 chuyến ≈ 880.000đ",
          "Xe buýt vé tháng học sinh: thường chỉ bằng một phần nhỏ con số trên",
          "Xe đạp: gần như 0đ mỗi ngày, chỉ tốn tiền bảo dưỡng",
        ],
        takeaway: "Thay số bằng giá thật ở chỗ bạn: chênh lệch thường đủ để nuôi cả một mục tiêu tiết kiệm.",
      },
      checklist: [
        "Tra xem có tuyến xe buýt nào đi gần nhà đến trường",
        "Hỏi giá vé tháng học sinh",
        "Đặt quy tắc riêng khi nào mới gọi xe",
        "Ghi lại tiền đi lại một tuần để biết mình đang tiêu bao nhiêu",
      ],
    },
    en: {
      intro:
        "Getting around is a cost you pay every single day, so shaving a few thousand đồng off each trip adds up by the end of the month. The goal isn't to travel less, it's to travel smarter.",
      sections: [
        {
          heading: "The bus: cheapest if you ride regularly",
          points: [
            "Students can usually buy a discounted monthly pass. If you ride every day, a monthly pass is almost always cheaper than single tickets.",
            "Use a bus app (such as BusMap) to see when the next bus arrives, so you don't give up waiting and book a ride instead.",
            "Bring your student card or whatever ID is required when you buy a monthly pass, and ask about prices at the ticket point near school.",
          ],
        },
        {
          heading: "Cycling and walking",
          points: [
            "Trips under about 3 km are often doable by bike or on foot: free, and they double as exercise.",
            "A good second-hand bike lasts for years; per day it costs very little compared with booking rides.",
          ],
        },
        {
          heading: "Ride-hailing: only when you really need it",
          points: [
            "Set a rule: only book a ride in heavy rain, when you're out late or carrying something heavy.",
            "With friends, book a 4-seat car and split it evenly; it's often cheaper than one motorbike each.",
            "Compare prices across 2–3 apps before booking; rush-hour prices can differ a lot.",
            "If you don't earn your own money yet, ask your parents before booking on a family account.",
          ],
        },
        {
          heading: "Motorbikes and fuel",
          points: [
            "Keeping tyres properly inflated and servicing on schedule makes the bike use less fuel.",
            "Bundle errands into one trip instead of going back and forth several times a day.",
          ],
        },
      ],
      example: {
        title: "Try the maths for one school month (22 days, 2 trips a day)",
        lines: [
          "A ride at about 20,000đ a trip → 44 trips ≈ 880,000đ",
          "A student monthly bus pass: usually a small fraction of that",
          "A bike: close to 0đ a day, plus the odd repair",
        ],
        takeaway: "Swap in the real prices where you live: the difference is often enough to fund a whole savings goal.",
      },
      checklist: [
        "Check whether a bus route runs between home and school",
        "Ask how much a student monthly pass costs",
        "Set your own rule for when you'll book a ride",
        "Track a week of travel spending to see what you actually pay",
      ],
    },
  },

  fun: {
    vi: {
      intro:
        "Đi chơi với bạn bè là một phần quan trọng của tuổi học trò, và không cần nhiều tiền mới vui. Điều cần là biết trước mình sẽ tiêu bao nhiêu, để không về nhà với cái ví rỗng và cảm giác tiếc.",
      sections: [
        {
          heading: "Đặt ngân sách trước khi ra khỏi nhà",
          points: [
            "Chọn một con số cho buổi đi chơi và chỉ mang đúng số đó, hoặc chuyển đúng số đó sang ví điện tử.",
            "Nếu hết tiền trong ngân sách thì dừng, đừng tự nhủ \"lần này thôi\".",
            "Ghi lại khoản chi ngay sau khi về để tháng sau đặt ngân sách sát hơn.",
          ],
        },
        {
          heading: "Những kiểu đi chơi gần như miễn phí",
          points: [
            "Công viên, bờ hồ, phố đi bộ: đi dạo, chụp ảnh, mang đồ ăn vặt từ nhà.",
            "Thư viện, nhà văn hoá, bảo tàng thường có ngày miễn phí hoặc giá rất rẻ cho học sinh.",
            "Hoạt động ở trường và câu lạc bộ: văn nghệ, thể thao, tình nguyện.",
            "Rủ bạn về nhà nấu ăn, xem phim, chơi board game thay vì ra quán.",
          ],
        },
        {
          heading: "Khi ra quán",
          points: [
            "Xem menu và giá trước khi vào; một ly nước ở quán view đẹp có thể bằng ba ly ở quán quen.",
            "Đi xem phim vào ngày hoặc suất có giá ưu đãi cho học sinh, sinh viên.",
            "Chia hoá đơn rõ ràng ngay tại chỗ; ngại nhắc thì dùng app chia tiền.",
          ],
        },
        {
          heading: "Áp lực bạn bè",
          points: [
            "Nói thẳng \"tháng này mình đang tiết kiệm\" là bình thường; bạn tốt sẽ hiểu.",
            "Gợi ý một phương án rẻ hơn thay vì chỉ từ chối, ví dụ đổi từ quán cà phê sang công viên.",
            "Không phải lời rủ nào cũng phải nhận; chọn những buổi bạn thật sự muốn đi.",
          ],
        },
      ],
      example: {
        title: "Hai cách đi chơi cuối tuần",
        lines: [
          "Cà phê view đẹp + xem phim giá thường + ăn tối ngoài: dễ vượt 250.000đ",
          "Dạo công viên + mang đồ ăn từ nhà + xem phim suất ưu đãi: thường dưới 100.000đ",
        ],
        takeaway: "Vẫn là một buổi đi chơi với bạn, nhưng phần chênh lệch có thể để dành cho thứ bạn thật sự muốn.",
      },
      checklist: [
        "Chọn ngân sách đi chơi cho tháng này",
        "Liệt kê 3 chỗ chơi miễn phí gần nhà",
        "Tìm suất chiếu ưu đãi cho học sinh ở rạp gần bạn",
        "Tập một câu từ chối nhẹ nhàng khi cần",
      ],
    },
    en: {
      intro:
        "Hanging out with friends is a big part of school life, and it doesn't take much money to have fun. What helps is knowing in advance how much you'll spend, so you don't come home with an empty wallet and regrets.",
      sections: [
        {
          heading: "Set a budget before you leave the house",
          points: [
            "Pick a number for the outing and bring exactly that much, or move exactly that much into your e-wallet.",
            "When the budget's gone, stop. Don't tell yourself \"just this once\".",
            "Log what you spent as soon as you get home so next month's budget is more accurate.",
          ],
        },
        {
          heading: "Outings that cost almost nothing",
          points: [
            "Parks, lakesides, walking streets: stroll, take photos, bring snacks from home.",
            "Libraries, cultural centres and museums often have free days or very cheap student prices.",
            "School events and clubs: performances, sports, volunteering.",
            "Invite friends over to cook, watch a film or play board games instead of going out.",
          ],
        },
        {
          heading: "When you do go out",
          points: [
            "Check the menu and prices before you go in; a drink at a café with a view can cost three times one at your usual spot.",
            "Go to the cinema on days or showings with student discounts.",
            "Split the bill clearly on the spot; if it feels awkward to ask, use a bill-splitting app.",
          ],
        },
        {
          heading: "Peer pressure",
          points: [
            "Saying \"I'm saving this month\" is completely normal; good friends will get it.",
            "Suggest a cheaper alternative instead of just saying no, like swapping the café for the park.",
            "You don't have to accept every invitation; pick the ones you really want to go to.",
          ],
        },
      ],
      example: {
        title: "Two ways to spend a weekend afternoon",
        lines: [
          "Café with a view + full-price film + dinner out: easily over 250,000đ",
          "Park walk + snacks from home + discounted film: usually under 100,000đ",
        ],
        takeaway: "It's still an afternoon with friends, and the difference can go towards something you really want.",
      },
      checklist: [
        "Choose a fun budget for this month",
        "List 3 free places to hang out near home",
        "Find student-discount showings at a cinema near you",
        "Practise a friendly way to say no when you need to",
      ],
    },
  },

  shopping: {
    vi: {
      intro:
        "Sàn thương mại điện tử được thiết kế để bạn mua nhanh và mua nhiều: đếm ngược, \"chỉ còn 2 sản phẩm\", freeship. Biết những chiêu này là bước đầu để giữ tiền trong ví.",
      sections: [
        {
          heading: "Trước khi bấm mua",
          points: [
            "Để món đồ trong giỏ 24 giờ. Hôm sau vẫn muốn thì mới mua.",
            "Tự hỏi: mình cần nó, hay chỉ vì đang giảm giá?",
            "Tính giá theo số giờ làm thêm hoặc số ngày tiền tiêu vặt; con số này thường làm bạn bình tĩnh lại.",
          ],
        },
        {
          heading: "Nhận diện chiêu khuyến mãi",
          points: [
            "\"Giá gốc\" gạch ngang đôi khi bị đẩy lên để phần giảm trông lớn hơn. So với giá ở 2–3 nơi khác.",
            "Ngày sale đôi (9/9, 11/11…) làm bạn thấy phải mua ngay, nhưng sau đó vẫn còn nhiều đợt giảm khác.",
            "Mua thêm cho đủ điều kiện freeship thường tốn hơn tiền ship bạn tiết kiệm được.",
            "Đọc đánh giá có ảnh thật và xem số lượng đã bán, đừng chỉ nhìn số sao.",
          ],
        },
        {
          heading: "Làm đồ dùng bền hơn",
          points: [
            "Chọn ít món nhưng chất lượng tốt cho đồ dùng hằng ngày như giày, balo.",
            "Giặt và phơi quần áo đúng cách, khâu lại đường chỉ bung thay vì mua mới.",
            "Đồ cũ không dùng nữa thì bán lại, trao đổi với bạn hoặc tặng, rồi mới tính chuyện mua món mới.",
          ],
        },
        {
          heading: "Mua đồ cũ (second-hand)",
          points: [
            "Sách, đồng phục, máy tính cầm tay, xe đạp mua lại từ anh chị khoá trên thường rẻ hơn nhiều.",
            "Kiểm tra kỹ đồ điện tử trước khi trả tiền, và gặp người bán ở nơi đông người.",
          ],
        },
      ],
      example: {
        title: "Một đơn hàng \"săn sale\" điển hình",
        lines: [
          "Áo đang giảm 40%: 180.000đ",
          "Thêm một món 60.000đ cho đủ freeship để tiết kiệm 20.000đ ship",
          "Tổng: 240.000đ, trong khi ban đầu bạn chỉ định mua một cái áo",
        ],
        takeaway: "Trả 20.000đ tiền ship thường rẻ hơn mua thêm một món bạn không cần.",
      },
      checklist: [
        "Bật thói quen để đồ trong giỏ 24 giờ",
        "Dọn giỏ hàng một lần mỗi tuần",
        "Tắt thông báo khuyến mãi của app mua sắm",
        "Bán hoặc tặng một món đồ không dùng trước khi mua mới",
      ],
    },
    en: {
      intro:
        "Shopping apps are built to make you buy fast and buy more: countdowns, \"only 2 left\", free shipping. Knowing these tricks is the first step to keeping money in your wallet.",
      sections: [
        {
          heading: "Before you tap \"buy\"",
          points: [
            "Leave the item in your cart for 24 hours. If you still want it tomorrow, then buy it.",
            "Ask yourself: do I need this, or is it just on sale?",
            "Work out the price in hours of part-time work or days of pocket money; that number usually calms you down.",
          ],
        },
        {
          heading: "Spot the sales tricks",
          points: [
            "A crossed-out \"original price\" is sometimes inflated so the discount looks bigger. Compare with 2–3 other sellers.",
            "Double-date sales (9/9, 11/11…) make you feel you must buy now, but plenty of other sales follow.",
            "Adding items to reach free shipping often costs more than the shipping you save.",
            "Read reviews with real photos and check how many have sold; don't just look at the star rating.",
          ],
        },
        {
          heading: "Make your things last",
          points: [
            "For everyday items like shoes and backpacks, buy fewer but better ones.",
            "Wash and dry clothes properly, and stitch a loose seam instead of buying new.",
            "Sell, swap or give away things you no longer use before you think about buying something new.",
          ],
        },
        {
          heading: "Buying second-hand",
          points: [
            "Books, uniforms, calculators and bikes from older students are often much cheaper.",
            "Check electronics carefully before paying, and meet sellers in busy public places.",
          ],
        },
      ],
      example: {
        title: "A typical \"sale hunt\" order",
        lines: [
          "A shirt at 40% off: 180,000đ",
          "Add a 60,000đ item to reach free shipping and save 20,000đ on delivery",
          "Total: 240,000đ, when you only meant to buy one shirt",
        ],
        takeaway: "Paying 20,000đ for shipping is usually cheaper than buying something you don't need.",
      },
      checklist: [
        "Make the 24-hour cart rule a habit",
        "Clear out your cart once a week",
        "Turn off promotion notifications in shopping apps",
        "Sell or give away one unused item before buying a new one",
      ],
    },
  },

  study: {
    vi: {
      intro:
        "Học tốt không nhất thiết phải tốn nhiều. Phần lớn chi phí học tập như photo, sách tham khảo hay khoá học thêm đều có cách làm rẻ hơn mà không ảnh hưởng đến kết quả.",
      sections: [
        {
          heading: "Sách và tài liệu",
          points: [
            "Hỏi anh chị khoá trên xem tài liệu nào thật sự cần, tránh mua cả chồng sách tham khảo rồi để đó.",
            "Mua lại sách cũ hoặc mượn từ thư viện trường, thư viện quận, thư viện tỉnh.",
            "Nhiều đề thi và tài liệu ôn tập chính thức được công bố miễn phí trên trang của Bộ và Sở Giáo dục.",
          ],
        },
        {
          heading: "Photo và in ấn",
          points: [
            "Gom tài liệu photo chung cả nhóm hoặc cả lớp để được giá rẻ hơn.",
            "In hai mặt, thu nhỏ hai trang trên một mặt giấy khi tài liệu chỉ để đọc.",
            "Tài liệu chỉ cần xem một lần thì đọc trên điện thoại hoặc máy tính, không cần in.",
          ],
        },
        {
          heading: "Học thêm và học online",
          points: [
            "Có rất nhiều bài giảng miễn phí chất lượng trên YouTube và các nền tảng học tập.",
            "Học nhóm với bạn: giảng lại cho nhau là cách nhớ bài tốt và hoàn toàn miễn phí.",
            "Trước khi đăng ký khoá học trả phí, học thử buổi đầu và so sánh 2–3 nơi.",
          ],
        },
        {
          heading: "Dụng cụ học tập",
          points: [
            "Dùng hết bút, vở cũ trước khi mua bộ mới đầu năm.",
            "Mua máy tính cầm tay đúng loại được phép mang vào phòng thi, dùng được nhiều năm.",
            "Mua theo danh sách thay vì đi dạo hiệu sách rồi mua theo cảm hứng.",
          ],
        },
      ],
      example: {
        title: "Chi phí photo một học kỳ",
        lines: [
          "Mỗi người tự photo khoảng 400 trang × 500đ = 200.000đ",
          "Photo chung cả nhóm với giá sỉ, in hai mặt: thường giảm còn khoảng một nửa",
        ],
        takeaway: "Hỏi giá photo số lượng lớn ở tiệm gần trường; chênh lệch nhỏ mỗi trang cộng lại khá nhiều.",
      },
      checklist: [
        "Hỏi anh chị khoá trên danh sách tài liệu cần thiết",
        "Làm thẻ thư viện",
        "Lập nhóm photo chung với bạn cùng lớp",
        "Tìm một kênh bài giảng miễn phí cho môn khó nhất",
      ],
    },
    en: {
      intro:
        "Studying well doesn't have to cost much. Most study costs, like photocopying, reference books and extra classes, have a cheaper option that doesn't hurt your results.",
      sections: [
        {
          heading: "Books and materials",
          points: [
            "Ask older students which materials you really need, instead of buying a pile of reference books you never open.",
            "Buy used books or borrow from your school, district or provincial library.",
            "Many official past exam papers and revision materials are published free on the Ministry and Department of Education websites.",
          ],
        },
        {
          heading: "Photocopying and printing",
          points: [
            "Pool photocopying with your group or class to get a better price.",
            "Print double-sided, and shrink two pages onto one side when it's just for reading.",
            "If you only need to read something once, read it on your phone or computer instead of printing it.",
          ],
        },
        {
          heading: "Extra classes and learning online",
          points: [
            "There are plenty of high-quality free lessons on YouTube and learning platforms.",
            "Study in groups: explaining things to each other helps you remember, and it's free.",
            "Before signing up for a paid course, try the first lesson and compare 2–3 options.",
          ],
        },
        {
          heading: "School supplies",
          points: [
            "Use up last year's pens and notebooks before buying a new set.",
            "Buy a calculator model that's allowed in exams; it will last you years.",
            "Shop from a list instead of browsing the bookshop and buying on impulse.",
          ],
        },
      ],
      example: {
        title: "Photocopying for one semester",
        lines: [
          "Copying about 400 pages yourself × 500đ = 200,000đ",
          "Pooling with your group at a bulk price, double-sided: often around half that",
        ],
        takeaway: "Ask the copy shop near school about bulk prices; a small saving per page adds up.",
      },
      checklist: [
        "Ask older students for a list of the materials you need",
        "Get a library card",
        "Set up a shared photocopying group with classmates",
        "Find a free lesson channel for your hardest subject",
      ],
    },
  },
};

export function getLifeGuide(key: LifeGuideKey, locale: Locale): GuideText {
  return GUIDES[key][locale] ?? GUIDES[key].vi;
}
