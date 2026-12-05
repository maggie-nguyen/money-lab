#!/usr/bin/env python3
import json
import os
import sys

false = False
true = True

# Article 1: Câu chuyện “Lạm phát” qua ly trà sữa
art_inflation = {
    "slug": "cau-chuyen-lam-phat-qua-ly-tra-sua",
    "category": "EXPLAINER",
    "readMinutes": 6,
    "authorName": "Money&Me",
    "publishedAt": "2026-11-29",
    "i18n": {
        "vi": {
            "title": "Câu chuyện “Lạm phát” qua ly trà sữa",
            "summary": "Từ giá nguyên liệu, tiền thuê mặt bằng đến ly trà sữa nhỏ dần: khám phá cách lạm phát, truyền dẫn chi phí và tâm lý giá cả len lỏi vào đời sống thường ngày.",
            "seoTitle": "Câu chuyện lạm phát qua ly trà sữa",
            "seoDescription": "Tìm hiểu lạm phát, truyền dẫn chi phí và shrinkflation qua ví dụ ly trà sữa quen thuộc trong đời sống hằng ngày.",
            "blocks": [
                {
                    "type": "PARAGRAPH",
                    "text": "Có một thời, chỉ với khoảng 20.000 đồng, chúng ta đã có thể mua một ly trà sữa tương đối đầy đủ topping. Nhưng ngày nay, để thưởng thức một thức uống tương tự tại nhiều thương hiệu, số tiền phải bỏ ra có thể cao hơn đáng kể. Một ly trà sữa vẫn có thể giữ nguyên hương vị, công thức và thậm chí cả chiếc cốc quen thuộc, nhưng số tiền trên hóa đơn lại không còn như trước."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Thoạt nhìn, đây có vẻ chỉ là câu chuyện về giá cả của một món đồ uống. Nhưng nếu nhìn sâu hơn, ly trà sữa có thể trở thành một ví dụ thú vị để giải thích một hiện tượng kinh tế vĩ mô mà chúng ta thường nghe đến: lạm phát. Vậy điều gì thực sự khiến một ly trà sữa ngày càng đắt đỏ? Liệu nguyên nhân chỉ nằm ở giá nguyên liệu, hay đằng sau đó còn là những biến động rộng lớn hơn của nền kinh tế?"
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "1. Một ly trà sữa và câu chuyện về sức mua của đồng tiền"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Lạm phát (inflation) được hiểu là sự gia tăng liên tục của mức giá chung hàng hóa và dịch vụ trong nền kinh tế theo thời gian. Khi lạm phát xảy ra, cùng một lượng tiền, người tiêu dùng có thể mua được ít hàng hóa và dịch vụ hơn trước. Nói cách khác, sức mua của đồng tiền suy giảm."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Hãy thử tưởng tượng một tình huống đơn giản: năm 2022, bạn có 100.000 đồng và có thể mua được bốn ly trà sữa, mỗi ly có giá 25.000 đồng. Đến năm 2026, nếu giá mỗi ly tăng lên 35.000 đồng, số tiền đó chỉ còn đủ mua khoảng hai ly, với một phần tiền dư. Điều đáng chú ý là 100.000 đồng vẫn là 100.000 đồng về mặt danh nghĩa. Không có tờ tiền nào bị thay đổi mệnh giá, nhưng lượng hàng hóa mà nó có thể mua đã giảm đi. Đây chính là sự khác biệt giữa giá trị danh nghĩa và sức mua thực tế của tiền tệ."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Ở cấp độ nền kinh tế, chỉ số giá tiêu dùng (Consumer Price Index – CPI) thường được sử dụng để đo lường sự thay đổi của giá cả một giỏ hàng hóa và dịch vụ đại diện cho tiêu dùng hộ gia đình. Theo Cục Thống kê Việt Nam, CPI bình quân năm 2024 tăng 3,63% so với năm trước. Sang năm 2025, mức tăng là 3,31%. Đáng chú ý, nhóm hàng ăn và dịch vụ ăn uống ngoài gia đình tăng lần lượt khoảng 3,99% và 3,81% trong hai năm này. Những con số ấy cho thấy áp lực giá cả không chỉ xuất hiện ở các mặt hàng thiết yếu mà còn hiện diện trong những dịch vụ ăn uống quen thuộc. Tuy nhiên, cần phân biệt rõ: CPI tăng 3,31% không có nghĩa là mọi sản phẩm đều tăng giá đúng 3,31%. Giá trà sữa có thể tăng nhanh hơn, chậm hơn hoặc thậm chí không thay đổi, tùy thuộc vào đặc điểm của từng doanh nghiệp và thị trường."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "2. Vậy “Lạm phát” trong ly trà sữa bắt đầu từ đâu?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Để hiểu vì sao giá một ly trà sữa có thể tăng, hãy thử nhìn vào những gì nằm bên trong chiếc cốc nhựa tưởng chừng đơn giản ấy. Một ly trà sữa thường bao gồm trà, sữa, đường, trân châu, đá và bao bì. Nhưng phía sau quá trình tạo ra nó còn có tiền thuê mặt bằng, tiền lương nhân viên, điện, nước, vận chuyển, bảo quản nguyên liệu và nhiều chi phí vận hành khác. Mỗi thành phần đều có thể chịu tác động từ những biến động kinh tế khác nhau."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Thứ nhất, nguyên liệu đầu vào: Sữa và đường là những thành phần quan trọng trong nhiều loại trà sữa. Khi giá nguyên liệu tăng, chi phí sản xuất của doanh nghiệp cũng có thể tăng theo. Giá nông sản, năng lượng, thức ăn chăn nuôi và chi phí vận chuyển đều có thể ảnh hưởng đến giá của những nguyên liệu này. Đặc biệt, đối với những thương hiệu sử dụng nguyên liệu nhập khẩu, biến động tỷ giá còn có thể làm gia tăng chi phí quy đổi sang đồng Việt Nam."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Thứ hai, chi phí vận hành: Một cửa hàng trà sữa không chỉ cần nguyên liệu để pha chế. Máy làm đá, tủ lạnh, máy pha trà, điều hòa và hệ thống chiếu sáng đều tiêu thụ điện năng; do đó, biến động giá năng lượng tạo thêm áp lực lên chi phí duy trì hoạt động. Bên cạnh đó, tiền thuê mặt bằng và tiền lương nhân viên là những khoản chi có tính định kỳ và tương đối cố định. Ngay cả khi giá trà, sữa và đường không đổi, doanh nghiệp vẫn có thể đối mặt với áp lực gia tăng từ tổng chi phí vận hành."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Thứ ba, chi phí phân phối và bao bì: Những chiếc cốc nhựa, nắp cốc, ống hút và túi đựng cũng là một phần chi phí cấu thành sản phẩm. Giá hạt nhựa, chi phí sản xuất bao bì và chi phí vận chuyển logistics đều có thể tác động đến giá thành cuối cùng. Như vậy, giá của một ly trà sữa không chỉ phụ thuộc vào giá trà hay sữa. Đó là kết quả tổng hợp của cả một chuỗi cung ứng, từ khâu sản xuất nguyên liệu thô đến thời điểm ly trà sữa được đưa tận tay người tiêu dùng."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "3. Khi nguyên liệu tăng giá, ai thực sự trả tiền?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Một câu hỏi thú vị hơn xuất hiện: Nếu giá sữa tăng 10%, liệu giá ly trà sữa có nhất thiết phải tăng đúng 10%? Câu trả lời là không nhất thiết. Trong kinh tế học, hiện tượng doanh nghiệp chuyển một phần hoặc toàn bộ mức tăng chi phí đầu vào sang giá bán được gọi là cost pass-through (truyền dẫn chi phí)."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Hãy lấy ví dụ một ly trà sữa có giá bán 35.000 đồng. Giả sử chi phí sữa chiếm 20% tổng chi phí trực tiếp để tạo ra sản phẩm. Nếu giá sữa tăng 10%, trong khi các yếu tố khác không đổi, tổng chi phí trực tiếp chỉ tăng khoảng 2%, chứ không phải 10%. Doanh nghiệp khi đó có một số lựa chọn: tăng giá bán, chấp nhận biên lợi nhuận mỏng hơn, tìm nhà cung cấp khác hoặc điều chỉnh công thức pha chế."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Một nghiên cứu của Loy, Weiss và Glauben (2016), công bố trên Journal of Economic Behavior & Organization, phân tích dữ liệu giá bán lẻ sữa tại Đức và cho thấy giá bán lẻ phản ứng với mức tăng giá đầu vào nhanh hơn và mạnh hơn so với khi giá đầu vào giảm. Điều này liên quan đến hiện tượng được gọi là Rockets and Feathers (tên lửa và lông vũ): giá cả có xu hướng tăng nhanh khi chi phí đầu vào tăng, nhưng lại giảm chậm khi chi phí đầu vào giảm. Áp dụng vào câu chuyện trà sữa, ngay cả khi giá nguyên liệu bắt đầu hạ nhiệt, doanh nghiệp vẫn có thể duy trì mức giá cũ vì chi phí mặt bằng, nhân công và các chi phí vận hành khác chưa giảm tương ứng. Điều đó cũng giải thích vì sao giá một ly trà sữa không nhất thiết giảm ngay khi một loại nguyên liệu nào đó rẻ đi."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "4. Không chỉ tăng giá: Khi ly trà sữa ngày càng nhỏ đi"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Có một cách khác để doanh nghiệp ứng phó với áp lực chi phí mà không cần trực tiếp tăng giá niêm yết: giữ nguyên giá bán nhưng giảm dung tích hoặc lượng nguyên liệu bên trong. Hiện tượng này được gọi là shrinkflation, hay lạm phát thu nhỏ."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Hãy tưởng tượng một ly trà sữa trước đây có dung tích 700 ml với giá 35.000 đồng. Sau một thời gian, giá vẫn giữ nguyên 35.000 đồng, nhưng dung tích giảm xuống còn 600 ml. Nếu chỉ nhìn vào hóa đơn, người mua có thể nghĩ rằng giá không thay đổi. Nhưng trên thực tế, người tiêu dùng đang trả nhiều tiền hơn cho mỗi đơn vị sản phẩm."
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "Trước đây: 35.000 / 700 = 50 đồng/ml.",
                        "Sau khi giảm dung tích: 35.000 / 600 ≈ 58,3 đồng/ml."
                    ]
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Như vậy, giá trên mỗi ml đã tăng khoảng 16,7%, dù giá niêm yết trên menu vẫn là 35.000 đồng. Đây là một ví dụ cho thấy việc chỉ quan sát giá bán danh nghĩa đôi khi không phản ánh đầy đủ sự thay đổi trong chi phí thực tế mà người tiêu dùng phải gánh chịu. Tuy nhiên, không phải mọi trường hợp giảm dung tích đều là shrinkflation do lạm phát. Doanh nghiệp có thể thay đổi kích cỡ sản phẩm vì chiến lược kinh doanh hoặc định vị thương hiệu. Muốn kết luận chính xác, cần có dữ liệu so sánh sản phẩm qua các thời điểm."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "5. Tại sao chúng ta cảm thấy lạm phát nhiều hơn những gì CPI thể hiện?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Một điều khá thú vị là cảm nhận của người tiêu dùng về lạm phát đôi khi khác biệt đáng kể so với những con số được công bố. CPI được tính dựa trên một giỏ hàng hóa và dịch vụ đại diện cho mức tiêu dùng trung bình của toàn xã hội. Tuy nhiên, mỗi cá nhân lại có cấu trúc chi tiêu rất khác nhau."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Một học sinh thường xuyên mua trà sữa, ăn uống bên ngoài và sử dụng dịch vụ giao hàng có thể cảm nhận mức tăng giá rõ rệt hơn so với một người ít sử dụng những dịch vụ này. Nguyên nhân nằm ở tần suất mua sắm và mức độ chú ý của người tiêu dùng. Chúng ta thường dễ nhận ra khi một món đồ uống quen thuộc tăng giá thêm 5.000 đồng, bởi vì sự thay đổi này xuất hiện trực tiếp trong những lần thanh toán hằng ngày. Ngược lại, những biến động giá của các mặt hàng ít mua hơn có thể không được chú ý nhiều."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Một nghiên cứu về cảm nhận lạm phát thực phẩm của người tiêu dùng Mỹ trong giai đoạn 2017–2022, công bố trên Humanities and Social Sciences Communications năm 2026, cũng phân tích mối quan hệ giữa CPI thực tế, cảm nhận lạm phát và sự thay đổi trong hành vi mua sắm. Điều này cho thấy lạm phát không chỉ là một chỉ số thống kê. Nó còn là trải nghiệm kinh tế mà mỗi người cảm nhận thông qua những quyết định tiêu dùng thường ngày."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "6. Khi giá trà sữa tăng, hành vi tiêu dùng thay đổi ra sao?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Khi giá cả tăng, người tiêu dùng không nhất thiết ngừng mua một sản phẩm. Thay vào đó, họ có thể điều chỉnh cách tiêu dùng. Chẳng hạn, một người trước đây mua trà sữa ba lần mỗi tuần có thể giảm xuống còn một lần. Người khác có thể chuyển từ thương hiệu cao cấp sang thương hiệu bình dân hơn, lựa chọn kích cỡ nhỏ hoặc chỉ mua khi có chương trình khuyến mãi. Đây là biểu hiện của sự thay đổi trong hành vi tiêu dùng khi thu nhập thực tế và ngân sách dành cho các nhu cầu khác nhau chịu áp lực."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Đối với doanh nghiệp, đây cũng là một bài toán khó. Nếu tăng giá quá nhiều, khách hàng có thể chuyển sang đối thủ cạnh tranh. Nhưng nếu giữ nguyên giá bán trong khi chi phí liên tục tăng, lợi nhuận có thể bị thu hẹp. Vì thế, quyết định giá bán không đơn giản là cộng thêm một khoản tiền vào giá cũ. Nó còn liên quan đến sức mua, mức độ cạnh tranh, độ nhạy cảm về giá của khách hàng và chiến lược định vị thương hiệu. Một nghiên cứu năm 2026 của Santiago Alvarez-Blaser trên Journal of Monetary Economics sử dụng dữ liệu của hơn 60.000 nhà hàng và siêu thị tại 18 quốc gia cho thấy sự khác biệt về giá giữa các doanh nghiệp có thể trở nên đáng kể hơn trong môi trường lạm phát."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "7. Một ly trà sữa có thể kể câu chuyện gì về nền kinh tế?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Trà sữa không phải là một chỉ số đo lường lạm phát chính thức. Một thương hiệu tăng giá không đồng nghĩa toàn bộ nền kinh tế đang lạm phát với cùng tốc độ. Nhưng sản phẩm này giúp chúng ta quan sát một chuỗi quan hệ kinh tế tương đối rõ ràng. Từ giá nguyên liệu, chi phí vận hành đến quyết định định giá của doanh nghiệp và phản ứng của người tiêu dùng, tất cả đều cho thấy lạm phát không phải một khái niệm xa vời chỉ xuất hiện trong báo cáo kinh tế."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Nó hiện diện trong những lựa chọn rất nhỏ: mua một ly trà sữa hay không, chọn thương hiệu nào, chọn kích cỡ nào và liệu khoản tiền bỏ ra có còn mang lại giá trị tương xứng hay không. Có lẽ điều đáng suy nghĩ nhất không nằm ở việc một ly trà sữa đã đắt thêm bao nhiêu, mà là cùng một số tiền, chúng ta còn có thể mua được bao nhiêu thứ như trước đây. Bởi sau cùng, lạm phát không chỉ khiến những con số trên bảng giá thay đổi. Nó còn thay đổi cách chúng ta sử dụng đồng tiền, đưa ra lựa chọn và đánh giá giá trị của những điều tưởng chừng rất quen thuộc."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Nguồn tham khảo",
                    "text": "Nội dung được tổng hợp dựa trên các nghiên cứu khoa học về Kinh tế học lạm phát (Inflation Economics), truyền dẫn chi phí (Cost Pass-Through), hành vi tiêu dùng và chiến lược định giá; kết hợp số liệu CPI từ Cục Thống kê Việt Nam và dữ liệu giá hàng hóa từ FAO, World Bank."
                }
            ]
        },
        "en": {
            "title": "The Story of \"Inflation\" Through a Cup of Bubble Tea",
            "summary": "From ingredient prices and shop rent to shrinking cups: discover how inflation, cost pass-through, and pricing psychology seep into everyday choices.",
            "seoTitle": "The Story of Inflation in Bubble Tea",
            "seoDescription": "Understand inflation, cost pass-through, and shrinkflation through the familiar example of a cup of bubble tea.",
            "blocks": [
                {
                    "type": "PARAGRAPH",
                    "text": "There was a time when about 20,000 VND could get you a bubble tea loaded with toppings. Today, a similar drink at many brands can cost noticeably more. The flavor, the recipe, even the familiar cup may all be the same, yet the number on the receipt isn't."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "At first glance, this looks like a story about the price of a drink. Look a little deeper, though, and a cup of bubble tea becomes a handy way to explain a macroeconomic phenomenon we hear about all the time: inflation. So what is really making bubble tea more expensive? Is it just the cost of ingredients, or is something bigger going on in the economy?"
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "1. A Cup of Bubble Tea and the Purchasing Power of Money"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Inflation is a sustained rise in the general price level of goods and services in an economy over time. When inflation occurs, the same amount of money buys fewer goods and services than before. In other words, money loses purchasing power."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Picture a simple scenario: in 2022, you have 100,000 VND and can buy four bubble teas at 25,000 VND each. By 2026, if the price rises to 35,000 VND per cup, that same money will only buy about two cups, with a little left over. Notably, 100,000 VND is still 100,000 VND in nominal terms. No banknote has changed its denomination, but what it can buy has shrunk. That is the difference between nominal value and real purchasing power."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "At the national level, the Consumer Price Index (CPI) is commonly used to track changes in the prices of a representative basket of goods and services consumed by households. According to Vietnam's General Statistics Office, average CPI rose 3.63% in 2024 compared with the previous year, and 3.31% in 2025. Food and dining-out services rose by roughly 3.99% and 3.81% respectively over those two years. These figures show that price pressure isn't limited to household essentials. It also shows up in the everyday food and drink services we use. That said, a CPI increase of 3.31% doesn't mean every product rose by exactly 3.31%. Bubble tea prices might rise faster, more slowly, or not at all, depending on the business and the market."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "2. Where Does the \"Inflation\" in a Cup of Bubble Tea Come From?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "To understand why a cup of bubble tea can get more expensive, let's look at what goes into that seemingly simple plastic cup. A typical bubble tea contains tea, milk, sugar, tapioca pearls, ice, and packaging. But behind it there are also rent, staff wages, electricity, water, transportation, ingredient storage, and many other operating costs. Each of these can be affected by different economic forces."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "First, input ingredients: Milk and sugar are key components of many bubble teas. When ingredient prices go up, so do businesses' production costs. Agricultural prices, energy, animal feed, and transportation costs can all influence the prices of these ingredients. For brands that rely on imported ingredients, exchange rate swings can push up costs even further when converted into Vietnamese dong."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Second, operating costs: A bubble tea shop needs more than ingredients. Ice machines, refrigerators, tea brewers, air conditioning, and lighting all consume electricity, so higher energy prices add pressure to keeping the shop running. Rent and wages are also fairly fixed, recurring expenses. Even if the price of tea, milk, and sugar stays flat, a business can still face higher overall operating costs."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Third, distribution and packaging: Plastic cups, lids, straws, and bags are part of the cost too. The price of plastic, packaging manufacturing costs, and shipping can all affect the final cost of the product. So the price of bubble tea doesn't depend only on tea or milk. It's the combined result of an entire supply chain, from the production of raw ingredients to the moment the drink is handed to the customer."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "3. When Ingredient Prices Rise, Who Actually Pays?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "A more interesting question comes up: if the price of milk rises by 10%, does the price of bubble tea have to rise by 10%? Not necessarily. In economics, when a business passes some or all of an increase in input costs on to its selling price, it's called cost pass-through."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Take a bubble tea that sells for 35,000 VND. Suppose milk makes up 20% of its total direct costs. If milk prices rise by 10% and everything else stays the same, total direct costs rise by only about 2%, not 10%. The business then has a few options: raise the price, accept a thinner profit margin, find another supplier, or adjust the recipe."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "A 2016 study by Loy, Weiss, and Glauben, published in the Journal of Economic Behavior & Organization, analyzed retail milk prices in Germany and found that retail prices respond to input cost increases faster and more strongly than to cost decreases. This relates to a phenomenon known as \"rockets and feathers\": prices tend to shoot up quickly when input costs rise, but drift down slowly when input costs fall. Applied to bubble tea, even when ingredient prices start to fall, a business may keep its prices where they are, since rent, wages, and other operating costs haven't dropped accordingly. That also explains why the price of a bubble tea doesn't necessarily fall the moment one ingredient gets cheaper."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "4. Not Just Higher Prices: When Your Bubble Tea Keeps Getting Smaller"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "There's another way businesses cope with cost pressure that doesn't show up as a direct price hike: keep the price the same, but reduce the volume or the ingredients inside. This is called shrinkflation."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Imagine a bubble tea that used to be 700 ml for 35,000 VND. After a while, the price stays the same, but the size drops to 600 ml. If you only look at the receipt, you might think the price hasn't changed. In reality, you're paying more per unit."
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "Before: 35,000 / 700 = 50 VND per ml.",
                        "After: 35,000 / 600 ≈ 58.3 VND per ml."
                    ]
                },
                {
                    "type": "PARAGRAPH",
                    "text": "The price per ml has gone up by about 16.7%, even though the listed price is still 35,000 VND. This shows that looking only at nominal prices isn't always enough to see the full change in what consumers are paying. That said, not every reduction in size is shrinkflation driven by inflation. A business may change sizes for strategic reasons or to reposition its brand. To draw a firm conclusion, you'd need data comparing the product over time."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "5. Why Does Inflation Feel Worse Than the CPI Suggests?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "It's interesting that people's perception of inflation can differ considerably from the published figures. The CPI is calculated from a basket of goods and services that represents average household consumption. Individuals, however, each have their own spending habits."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "A student who regularly buys bubble tea, eats out, and uses delivery services may feel price increases more sharply than someone who rarely uses them. The reason lies in how often people buy something and how closely they pay attention to its price. We tend to notice right away when a familiar drink goes up by 5,000 VND, because the change shows up directly in our everyday payments. Price changes on things we buy less often can slip by unnoticed."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "A study on U.S. consumers' perceptions of food inflation from 2017 to 2022, published in Humanities and Social Sciences Communications in 2026, also examined the relationship between actual CPI, perceived inflation, and changes in shopping behavior. This suggests that inflation isn't just a statistic. It's also an economic experience that each of us feels through our daily spending decisions."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "6. When Bubble Tea Gets Pricier, How Does Consumer Behavior Change?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "When prices rise, consumers don't necessarily stop buying a product. Instead, they may change how they buy. Someone who used to buy bubble tea three times a week might cut back to once. Others might switch from a premium brand to a more affordable one, choose a smaller size, or only buy when there's a promotion. This is how consumer behavior shifts when real incomes and budgets for other needs come under pressure."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "For businesses, it's a tough balancing act. Raise prices too much and customers may defect to competitors. Hold prices steady while costs keep climbing, and profits may get squeezed. That's why pricing isn't as simple as adding a bit onto the old price. It also depends on purchasing power, the level of competition, customers' price sensitivity, and brand positioning. A 2026 study by Santiago Alvarez-Blaser in the Journal of Monetary Economics used data from more than 60,000 restaurants and supermarkets across 18 countries to examine the relationship between inflation and price dispersion. It found that price differences between businesses can become more pronounced in an inflationary environment."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "7. What Can a Cup of Bubble Tea Tell Us About the Economy?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Bubble tea is not an official measure of inflation. One brand raising its prices doesn't mean the whole economy is experiencing inflation at the same pace. But it does let us observe a fairly clear chain of economic relationships. From ingredient prices and operating costs to businesses' pricing decisions and consumers' reactions, it all shows that inflation isn't some distant concept that only appears in economic reports."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "It shows up in very small choices: whether to buy a bubble tea, which brand to pick, which size to get, and whether the money spent still feels like good value. A price hike on a cup of bubble tea may simply be one business's strategy. But when we place it in the bigger picture of input costs, purchasing power, and consumer behavior, we can see how macroeconomic shifts seep into everyday life. Perhaps the most thought-provoking question isn't how much more a cup of bubble tea costs, but how much we can still buy with the same amount of money compared to before. After all, inflation doesn't just change the numbers on a price tag. It changes how we use our money, make choices, and judge the value of things that once felt entirely familiar."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "References",
                    "text": "This content is compiled from scientific research on inflation economics, cost pass-through, consumer behavior, and pricing strategy, combined with CPI data from Vietnam's General Statistics Office and commodity price data from the FAO and the World Bank."
                }
            ]
        }
    }
}

# Article 2: Vài trăm đồng tiền lãi mỗi tháng: Bao giờ tài khoản học sinh tăng gấp đôi?
art_compound_interest = {
    "slug": "lai-kep-va-quy-tac-72",
    "category": "EXPLAINER",
    "readMinutes": 6,
    "authorName": "Money&Me",
    "publishedAt": "2026-11-20",
    "i18n": {
        "vi": {
            "title": "Vài trăm đồng tiền lãi mỗi tháng: Bao giờ tài khoản học sinh tăng gấp đôi?",
            "summary": "Khám phá sức mạnh của lãi kép và Quy tắc 72: cách ước tính thời gian nhân đôi số tiền và lý do vì sao khoản tiết kiệm nhỏ vẫn có thể sinh lời bền bỉ.",
            "seoTitle": "Lãi kép và Quy tắc 72 cho học sinh",
            "seoDescription": "Khám phá cơ chế lãi kép, công thức nhân đôi tài khoản và Quy tắc 72 áp dụng cho số dư tiết kiệm của học sinh.",
            "blocks": [
                {
                    "type": "PARAGRAPH",
                    "text": "Có lẽ nhiều học sinh đã từng nhận được thông báo biến động số dư từ ngân hàng với nội dung tài khoản vừa được cộng thêm một khoản tiền lãi vào mỗi đầu tháng. Đôi khi, con số ấy chỉ là 100, 200 hay 300 đồng–nhỏ đến mức chúng ta thường lướt qua mà không mấy để tâm. Nhưng hãy thử nghĩ xa hơn một chút: nếu khoản tiền lãi này không được rút ra mà tiếp tục nằm trong tài khoản, nó sẽ được tính vào số dư để sinh lãi trong những lần tiếp theo. Cứ như vậy, tiền lãi lại tiếp tục tạo ra tiền lãi. Đây chính là cơ chế của lãi kép (Compound Interest). Vậy với một tài khoản chỉ có vài triệu đồng, mỗi tháng nhận thêm vài trăm đồng tiền lãi, bao giờ số tiền ban đầu mới có thể tăng gấp đôi?"
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "1. Lãi kép – Khi tiền lãi cũng bắt đầu sinh lời"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Hãy tưởng tượng bạn có 1 triệu đồng và gửi vào ngân hàng với lãi suất giả định 10%/năm. Để dễ hình dung, ta giả sử tiền lãi được nhập vào vốn sau mỗi năm và không có khoản tiền nào được rút ra:"
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "Năm thứ nhất: 1 triệu đồng tạo ra 100.000 đồng tiền lãi. Tổng số tiền lúc này là 1,1 triệu đồng.",
                        "Năm thứ hai: Tiền lãi không còn được tính trên 1 triệu đồng ban đầu, mà trên 1,1 triệu đồng. Bạn nhận được 110.000 đồng, nâng tổng số dư lên 1,21 triệu đồng.",
                        "Năm thứ ba: Tiền lãi tiếp tục được tính trên 1,21 triệu đồng. Bạn nhận thêm 121.000 đồng và có tổng cộng 1,331 triệu đồng."
                    ]
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Bạn có thể nhận ra một điều: tiền lãi mỗi năm không còn cố định ở mức 100.000 đồng. Nó tăng dần vì số tiền được dùng để tính lãi cũng lớn dần. Phần lãi từ năm trước đã trở thành một phần của vốn và tiếp tục tạo ra lãi trong năm sau. Đó chính là lãi kép – cơ chế mà tiền lãi được cộng vào vốn, rồi tiếp tục sinh ra tiền lãi trong những kỳ tiếp theo."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Để thấy rõ hơn sự khác biệt, hãy so sánh với lãi đơn (Simple Interest). Nếu vẫn dùng 1 triệu đồng và lãi suất 10%/năm, lãi đơn chỉ tính tiền lãi trên số vốn ban đầu. Vì vậy, mỗi năm bạn luôn nhận 100.000 đồng. Sau 3 năm, tổng tiền là 1,3 triệu đồng. Trong khi đó, với lãi kép, tổng số tiền sau 3 năm là 1,331 triệu đồng. Khoản chênh lệch ban đầu chưa lớn, nhưng khi thời gian kéo dài, khoảng cách giữa hai cách tính có thể ngày càng rõ rệt."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Công thức giá trị tương lai theo lãi kép",
                    "text": "FV = PV × (1 + r)ⁿ\nTrong đó:\n• FV (Future Value): Giá trị khoản tiền trong tương lai.\n• PV (Present Value): Số tiền ban đầu.\n• r: Lãi suất mỗi kỳ.\n• n: Số kỳ tính lãi."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Điểm đáng chú ý là số tiền không tăng thêm một khoản cố định mãi mãi. Khi số dư lớn dần, tiền lãi cũng có xu hướng tăng theo. Quá trình này tạo ra sự tăng trưởng theo hàm số mũ thay vì tăng trưởng tuyến tính. Trong nghiên cứu Increase Interest in Compound Interest: Economic Growth and Personal Finance, Ovaska và Sumell (2017) nhấn mạnh rằng lãi kép không chỉ là một công cụ trong tài chính cá nhân mà còn giúp giải thích sự tăng trưởng kinh tế trong dài hạn."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "2. Quy tắc 72 – Phép chia đơn giản để biết bao giờ tiền tăng gấp đôi"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Nếu lãi kép giải thích cách tiền tăng trưởng theo thời gian, thì Quy tắc 72 (Rule of 72) giúp chúng ta trả lời một câu hỏi cụ thể hơn: Mất bao lâu để số tiền ban đầu tăng gấp đôi nếu tiếp tục được hưởng lãi kép? Thay vì phải tính toán nhiều bước bằng công thức lãi kép, chúng ta có thể sử dụng một phép chia rất đơn giản:"
                },
                {
                    "type": "CALLOUT",
                    "variant": "TIP",
                    "title": "Quy tắc 72",
                    "text": "Thời gian nhân đôi (năm) ≈ 72 ÷ Lãi suất hằng năm (%)"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Chẳng hạn, nếu một khoản tiền được hưởng lãi suất kép 6%/năm, thời gian ước tính để khoản tiền tăng gấp đôi là: 72 ÷ 6 = 12 năm. Vì sao lại là con số 72? Về mặt toán học, khi một khoản tiền tăng trưởng theo lãi kép với lãi suất r mỗi năm, thời gian cần thiết để tiền tăng gấp đôi thỏa mãn phương trình: 2 = (1 + r)ⁿ. Lấy logarit tự nhiên hai vế, ta tìm được n ≈ ln(2) / r ≈ 0,693 / r. Con số 72 được chọn vì gần với 69,3 nhưng thuận tiện hơn khi chia nhẩm cho nhiều mức lãi suất, đặc biệt là các mức có nhiều ước số như 2, 3, 4, 6, 8 và 9."
                },
                {
                    "type": "TABLE",
                    "caption": "Ước tính thời gian nhân đôi theo Quy tắc 72 ở các mức lãi suất",
                    "headers": ["Lãi suất giả định mỗi năm", "Thời gian nhân đôi ước tính"],
                    "rows": [
                        ["1%", "72 năm"],
                        ["2%", "36 năm"],
                        ["3%", "24 năm"],
                        ["4%", "18 năm"],
                        ["6%", "12 năm"],
                        ["8%", "9 năm"],
                        ["9%", "8 năm"],
                        ["12%", "6 năm"]
                    ]
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Có thể thấy, lãi suất càng cao thì thời gian cần thiết để tiền tăng gấp đôi càng ngắn. Chẳng hạn, ở mức 3%/năm, khoản tiền cần khoảng 24 năm để nhân đôi; nhưng nếu lãi suất tăng lên 6%/năm, thời gian này chỉ còn khoảng 12 năm. Tuy nhiên, Quy tắc 72 là một công cụ ước tính chứ không phải công thức chính xác tuyệt đối. Kết quả có thể sai lệch, đặc biệt khi lãi suất quá thấp hoặc quá cao. Nó cũng giả định rằng lãi suất được duy trì ổn định và tiền lãi được tái đầu tư trong suốt thời gian tính toán."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "3. Vài trăm đồng tiền lãi mỗi tháng: Bao giờ tài khoản học sinh tăng gấp đôi?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Hãy quay lại với tình huống quen thuộc ban đầu. Theo báo cáo diễn biến lãi suất của Ngân hàng Nhà nước Việt Nam tháng 5/2025, lãi suất tiền gửi bằng VND bình quân tại các ngân hàng thương mại trong nước đối với tiền gửi không kỳ hạn và có kỳ hạn dưới một tháng nằm trong khoảng 0,1–0,2%/năm. Đây là mức lãi suất bình quân được công bố tại thời điểm đó, giúp chúng ta có một cơ sở thực tế để thử tính toán."
                },
                {
                    "type": "EXAMPLE",
                    "title": "Ví dụ tài khoản học sinh",
                    "text": "Giả sử một học sinh có 2 triệu đồng trong tài khoản thanh toán và được hưởng lãi suất 0,2%/năm:\n• Tiền lãi trong một năm: khoảng 4.000 đồng.\n• Bình quân mỗi tháng: khoảng 333 đồng.\n• Áp dụng Quy tắc 72: 72 ÷ 0,2 = 360 năm."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Nói cách khác, theo phép ước tính nhanh, khoản tiền 2 triệu đồng cần khoảng 360 năm để tăng lên 4 triệu đồng nếu chỉ dựa vào lãi kép ở mức 0,2%/năm! Con số này cho thấy một điều quan trọng: lãi kép không đồng nghĩa với tăng trưởng nhanh. Tốc độ tăng trưởng phụ thuộc rất lớn vào lãi suất."
                },
                {
                    "type": "TABLE",
                    "caption": "Thời gian nhân đôi ở các mức lãi suất khác nhau",
                    "headers": ["Lãi suất giả định mỗi năm", "Thời gian nhân đôi theo Quy tắc 72"],
                    "rows": [
                        ["0,1%", "720 năm"],
                        ["0,2%", "360 năm"],
                        ["0,5%", "144 năm"],
                        ["1%", "72 năm"],
                        ["2%", "36 năm"],
                        ["4%", "18 năm"],
                        ["6%", "12 năm"]
                    ]
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Bảng trên cho thấy sự khác biệt rất lớn giữa các mức lãi suất. Chỉ cần lãi suất tăng từ 0,2% lên 2%/năm, thời gian ước tính để tiền tăng gấp đôi đã giảm từ 360 năm xuống còn 36 năm. Ở mức lãi suất rất thấp, kết quả có thể sai lệch so với tính toán chính xác (chẳng hạn ở 0,2%/năm, công thức chuẩn cho ra 347 năm thay vì 360 năm). Nhưng kết luận vẫn không đổi: với lãi suất không kỳ hạn thấp, việc chỉ để tiền trong tài khoản thanh toán và chờ lãi kép làm số dư tăng gấp đôi là điều gần như không có ý nghĩa thực tế."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "4. Vậy có phải lãi kép không hiệu quả với những khoản tiền nhỏ?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Không hẳn. Vấn đề không nằm ở việc bạn có 2 triệu hay 20 triệu đồng, mà nằm ở mức lãi suất, thời gian tích lũy và cách khoản tiền được duy trì. Một điểm thú vị của lãi kép là nếu hai khoản tiền cùng được hưởng một mức lãi suất và có cùng điều kiện tính lãi, chúng sẽ cần khoảng thời gian như nhau để tăng gấp đôi, bất kể số tiền ban đầu lớn hay nhỏ."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Ví dụ, ở mức lãi suất 2%/năm, cả 2 triệu đồng và 20 triệu đồng đều cần khoảng 36 năm để tăng gấp đôi theo Quy tắc 72. Sự khác biệt chỉ nằm ở số tiền tăng thêm: một khoản tăng thêm 2 triệu đồng, khoản còn lại tăng thêm 20 triệu đồng. Điều này cho thấy lãi kép không phải đặc quyền dành riêng cho người có nhiều tiền. Cơ chế của nó vẫn hoạt động với những khoản tiết kiệm nhỏ."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Bên cạnh đó, cũng cần phân biệt tài khoản thanh toán với tiền gửi tiết kiệm có kỳ hạn. Tài khoản thanh toán phục vụ nhu cầu nhận, chuyển và chi tiêu hằng ngày, trong khi tiền gửi tiết kiệm có kỳ hạn thường có mức lãi suất hấp dẫn hơn nhiều và đi kèm điều kiện về thời gian gửi. Vì vậy, không nên lấy lãi suất của tài khoản thanh toán để đại diện cho tất cả các hình thức tích lũy ngân hàng."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Nguồn tham khảo",
                    "text": "Nội dung được tổng hợp từ các nghiên cứu khoa học về lãi kép (Compound Interest), cơ sở toán học và ứng dụng của Quy tắc 72 (Rule of 72), kết hợp với số liệu lãi suất tiền gửi và quy định về lãi suất của Ngân hàng Nhà nước Việt Nam."
                }
            ]
        },
        "en": {
            "title": "A Few Hundred Dong in Interest: When Will a Student's Account Double?",
            "summary": "Discover compound interest and the Rule of 72: how to estimate when your money doubles and why even small savings benefit over time.",
            "seoTitle": "Compound Interest and the Rule of 72",
            "seoDescription": "Explore compound interest, doubling time formulas, and the Rule of 72 applied to student bank accounts.",
            "blocks": [
                {
                    "type": "PARAGRAPH",
                    "text": "Many students have probably received a balance notification from their bank saying that a small amount of interest was just added to their account at the start of the month. Sometimes that number is just 100, 200, or 300 VND, so tiny that we usually scroll right past it without a second thought. But think a little further: if that interest isn't withdrawn and stays in the account, it gets counted into the balance and earns interest the next time around. Interest keeps producing more interest. This is the mechanism of compound interest. So for an account holding just a few million VND and earning a few hundred dong each month, how long would it take for the original amount to double?"
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "1. Compound Interest: When Interest Starts Earning Interest Too"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Imagine you have 1 million VND and deposit it in a bank at a hypothetical interest rate of 10% per year. To keep things simple, assume the interest is added to your principal at the end of each year and no money is withdrawn:"
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "Year 1: 1 million VND earns 100,000 VND in interest. Your total is now 1.1 million VND.",
                        "Year 2: Interest is calculated on 1.1 million VND, not the original 1 million VND. At 10%, that's 110,000 VND in interest, bringing your total to 1.21 million VND.",
                        "Year 3: Interest is calculated on 1.21 million VND, yielding 121,000 VND, bringing the total to 1.331 million VND."
                    ]
                },
                {
                    "type": "PARAGRAPH",
                    "text": "You may notice that the yearly interest is no longer stuck at 100,000 VND. It keeps growing because the base amount used to calculate it is also growing. Last year's interest becomes part of the principal and generates even more interest the following year. That's compound interest: interest is added to the principal and goes on to earn more interest in future periods."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "To see the difference more clearly, compare it with simple interest. With simple interest, on that same 1 million VND at 10% per year, you only earn interest on your original principal. You get a flat 100,000 VND each year, totaling 1.3 million VND after 3 years. With compound interest, the total after 3 years is 1.331 million VND. The gap starts small, but over time the difference between the two methods becomes dramatic."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Future Value Formula Under Compound Interest",
                    "text": "FV = PV × (1 + r)ⁿ\nWhere:\n• FV (Future Value): the value of the money in the future.\n• PV (Present Value): the initial amount.\n• r: the interest rate per period.\n• n: the number of compounding periods."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "What's worth noticing is that the money doesn't grow by a fixed amount forever. As the balance gets bigger, the interest tends to grow with it. This produces exponential growth rather than linear growth. In their paper Increase Interest in Compound Interest: Economic Growth and Personal Finance, Ovaska and Sumell (2017) emphasize that compound interest isn't just a tool in personal finance; it also helps explain long-term economic growth."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "2. The Rule of 72: A Simple Division to Know When Your Money Doubles"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "If compound interest explains how money grows over time, the Rule of 72 helps us answer a more specific question: how long does it take for an initial sum to double if it keeps earning compound interest? Instead of going through multiple steps with the compound interest formula, we can use a very simple division:"
                },
                {
                    "type": "CALLOUT",
                    "variant": "TIP",
                    "title": "The Rule of 72",
                    "text": "Doubling time (years) ≈ 72 ÷ annual interest rate (%)"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "For example, if a sum earns 6% compound interest per year, just divide 72 by 6: 72 ÷ 6 = 12 years. Why 72? Mathematically, when money grows with compound interest at a rate of r each year, the time required to double satisfies the equation: 2 = (1 + r)ⁿ. Taking natural logs gives n ≈ ln(2) / r ≈ 0.693 / r. The number 72 was chosen because it is close to 69.3 but much easier to divide mentally, especially since it divides cleanly into 2, 3, 4, 6, 8, and 9."
                },
                {
                    "type": "TABLE",
                    "caption": "Estimated doubling time using the Rule of 72",
                    "headers": ["Assumed annual interest rate", "Estimated doubling time"],
                    "rows": [
                        ["1%", "72 years"],
                        ["2%", "36 years"],
                        ["3%", "24 years"],
                        ["4%", "18 years"],
                        ["6%", "12 years"],
                        ["8%", "9 years"],
                        ["9%", "8 years"],
                        ["12%", "6 years"]
                    ]
                },
                {
                    "type": "PARAGRAPH",
                    "text": "As you can see, the higher the interest rate, the shorter the time needed for money to double. For example, at 3% per year, a sum needs about 24 years to double, but if the rate rises to 6% per year, that drops to about 12 years. That said, the Rule of 72 is an estimation tool, not an absolutely precise formula. It assumes that the rate stays stable and that interest is reinvested throughout the entire period."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "3. A Few Hundred Dong in Interest Each Month: When Will a Student's Account Double?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Let's return to the familiar situation from the beginning. According to the State Bank of Vietnam's interest rate reports, average VND deposit rates at commercial banks for demand deposits and terms under one month typically hover around 0.1–0.2% per year. Let's see what that looks like in practice."
                },
                {
                    "type": "EXAMPLE",
                    "title": "Student Account Calculation",
                    "text": "Suppose a student has 2 million VND in a demand deposit account earning 0.2% per year:\n• Interest over one year: about 4,000 VND.\n• Monthly average: about 333 VND.\n• Applying the Rule of 72: 72 ÷ 0.2 = 360 years."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "In other words, by this quick estimate, 2 million VND would need about 360 years to grow to 4 million VND relying on compound interest at 0.2% per year alone! This number shows something important: compound interest doesn't automatically mean fast growth. The speed of growth depends heavily on the interest rate."
                },
                {
                    "type": "TABLE",
                    "caption": "Doubling time at various interest rates",
                    "headers": ["Assumed annual interest rate", "Doubling time by the Rule of 72"],
                    "rows": [
                        ["0.1%", "720 years"],
                        ["0.2%", "360 years"],
                        ["0.5%", "144 years"],
                        ["1%", "72 years"],
                        ["2%", "36 years"],
                        ["4%", "18 years"],
                        ["6%", "12 years"]
                    ]
                },
                {
                    "type": "PARAGRAPH",
                    "text": "The table shows a huge difference between interest rates. Just raising the rate from 0.2% to 2% per year cuts the estimated doubling time from 360 years to 36 years. At very low interest rates, the exact formula gives ~347 years rather than 360, but the takeaway remains: with ultra-low demand deposit rates, leaving money in a payment account and waiting for compound interest to double it makes little practical sense."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "4. So Is Compound Interest Ineffective for Small Amounts of Money?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Not really. The problem isn't whether you have 2 million or 20 million VND, but the interest rate, the compounding time, and how the money is maintained. One interesting feature of compound interest is that if two amounts earn the same rate under the same conditions, they will take the exact same amount of time to double, regardless of initial size."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "For example, at an interest rate of 2% per year, both 2 million VND and 20 million VND need about 36 years to double according to the Rule of 72. The only difference is the amount gained: one grows by 2 million VND, the other by 20 million VND. This shows that compound interest isn't a privilege reserved for people with a lot of money; its mechanism works just as well for small savings."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "It's also worth distinguishing between a payment account and a term savings deposit. A payment account usually serves the everyday needs of receiving, transferring, and spending money, while a term savings deposit typically carries a much higher interest rate with fixed deposit terms. So you shouldn't use the interest rate of a payment account to judge the returns of bank savings as a whole."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "References",
                    "text": "This content is compiled from scientific research on compound interest, the mathematical basis and applications of the Rule of 72, combined with interest rate data and regulations from the State Bank of Vietnam."
                }
            ]
        }
    }
}

# Article 3: Budgeting: Nghệ thuật lập ngân sách cá nhân - kiểm soát dòng tiền, làm chủ tài chính
art_budgeting = {
    "slug": "nghe-thuat-lap-ngan-sach-ca-nhan",
    "category": "GUIDE",
    "readMinutes": 7,
    "authorName": "Money&Me",
    "publishedAt": "2026-11-26",
    "i18n": {
        "vi": {
            "title": "Budgeting: Nghệ thuật lập ngân sách cá nhân - kiểm soát dòng tiền, làm chủ tài chính",
            "summary": "Làm chủ tài chính từ những khoản chi nhỏ nhất: hướng dẫn lập ngân sách cá nhân, phân loại Needs - Wants và áp dụng quy tắc 50/30/20 hiệu quả.",
            "seoTitle": "Nghệ thuật lập ngân sách cá nhân",
            "seoDescription": "Hướng dẫn lập ngân sách cá nhân cho học sinh: kiểm soát dòng tiền, phân loại nhu cầu và áp dụng quy tắc 50/30/20.",
            "blocks": [
                {
                    "type": "PARAGRAPH",
                    "text": "Dạo gần đây trên mạng xã hội, một bức ảnh với dòng chú thích “Nhìn ảnh này mọi người có nhận ra đây là 1 triệu không?” đang trở nên viral. Nhìn vào những số tiền tưởng chừng rất nhỏ kia, chắc chúng ta cũng đều giật mình với các khoản chi hàng ngày của bản thân. Tuy chỉ vài chục nghìn một nhưng tích lại thì thật là nhiều, và vấn đề là nếu có ghi chép lại, chúng ta cũng thường bỏ qua những con số vài chục này. Rồi đến cuối tuần hoặc cuối tháng, nhiều người sẽ lại thắc mắc không biết tiền đi đâu mà nhanh thế."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Để giải quyết vấn đề “tiêu trước nhớ sau” này, kỹ năng lập ngân sách cá nhân (Personal Budgeting) chính là chìa khóa. Trong quản lý tài chính, ngân sách không đơn thuần là bảng ghi chép những khoản tiền đã chi tiêu. Đó là một kế hoạch giúp bạn chủ động phân bổ thu nhập, kiểm soát dòng tiền và xác định thứ tự ưu tiên cho các mục tiêu tài chính của mình."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "1. Ngân sách cá nhân là gì?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Ngân sách cá nhân (Personal Budget) là kế hoạch dự kiến thu nhập và chi tiêu của một cá nhân trong một khoảng thời gian nhất định, thường là theo tuần hoặc theo tháng. Về cơ bản, một ngân sách cá nhân cần trả lời ba câu hỏi:"
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "Income: Bạn có bao nhiêu tiền?",
                        "Expenses: Bạn dự kiến sử dụng số tiền đó vào những khoản nào?",
                        "Savings: Bạn sẽ dành lại bao nhiêu cho các mục tiêu trong tương lai?"
                    ]
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Công thức ngân sách cơ bản",
                    "text": "Dòng tiền ròng = Tổng thu nhập − Tổng chi tiêu\n• Thu nhập > Chi tiêu: Dòng tiền dương, bạn có tiền dư để tiết kiệm hoặc đầu tư.\n• Chi tiêu > Thu nhập: Ngân sách bị âm, bạn cần cắt giảm chi tiêu hoặc tăng thêm thu nhập."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "2. Hiểu rõ thu nhập và các khoản chi tiêu"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Trước khi xây dựng một kế hoạch ngân sách, điều đầu tiên cần làm là xác định chính xác nguồn tiền đi vào và những khoản tiền đi ra. Đối với học sinh, các nguồn thu nhập có thể bao gồm tiền tiêu vặt từ gia đình, tiền thưởng học tập, tiền từ công việc làm thêm phù hợp độ tuổi hoặc quà tặng dịp đặc biệt. Khi lập ngân sách, nên phân biệt thu nhập trước khấu trừ (Gross Income) và thu nhập thực nhận (Net Income), ưu tiên sử dụng thu nhập thực nhận để kế hoạch phản ánh đúng số tiền thực tế bạn có thể sử dụng."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Về chi phí, theo OpenStax (2023), chi phí cá nhân có thể được phân thành hai nhóm theo mức độ thay đổi theo thời gian:\n• Fixed Expenses (Chi phí cố định): Những khoản chi tương đối ổn định hoặc định kỳ, ví dụ phí đăng ký khóa học hàng tháng hay tiền thuê trọ.\n• Variable Expenses (Chi phí biến đổi): Những khoản chi thay đổi tùy theo nhu cầu và tần suất sử dụng, ví dụ đồ ăn vặt, mua sắm đồ dùng cá nhân hay đi lại."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Song song với đó là việc phân biệt Needs và Wants:\n• Needs (Nhu cầu thiết yếu): Những khoản chi cần thiết để duy trì sinh hoạt cơ bản như ăn uống, đi lại và học tập.\n• Wants (Nhu cầu cá nhân): Những khoản chi giúp nâng cao trải nghiệm sống như xem phim, ăn hàng hay theo đuổi sở thích nhưng không đe dọa sinh hoạt thiết yếu nếu cắt giảm."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "3. Quy tắc 50/30/20: Công thức phân bổ ngân sách phổ biến"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Một trong những phương pháp lập ngân sách được sử dụng rộng rãi nhất là quy tắc 50/30/20. Theo phương pháp này, thu nhập thực nhận được phân bổ thành ba nhóm chính:"
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "50% – Needs: Nhu cầu thiết yếu như ăn uống, đi lại, học tập và sinh hoạt cơ bản.",
                        "30% – Wants: Nhu cầu cá nhân như giải trí, mua sắm và sở thích riêng.",
                        "20% – Savings & Debt Repayment: Tiết kiệm, xây dựng quỹ dự phòng và trả nợ."
                    ]
                },
                {
                    "type": "TABLE",
                    "caption": "Ví dụ phân bổ ngân sách theo quy tắc 50/30/20",
                    "headers": ["Nhóm ngân sách", "Tỷ lệ", "Ví dụ 1.000.000đ", "Ví dụ 2.000.000đ"],
                    "rows": [
                        ["Nhu cầu thiết yếu (Needs)", "50%", "500.000đ", "1.000.000đ"],
                        ["Nhu cầu cá nhân (Wants)", "30%", "300.000đ", "600.000đ"],
                        ["Tiết kiệm (Savings)", "20%", "200.000đ", "400.000đ"],
                        ["Tổng cộng", "100%", "1.000.000đ", "2.000.000đ"]
                    ]
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Quy tắc 50/30/20 không phải công thức cứng nhắc bắt buộc cho tất cả mọi người. Tùy theo hoàn cảnh cụ thể, học sinh có thể linh hoạt điều chỉnh thành 60/20/20 hoặc 70/20/10 để phù hợp với thực tế cuộc sống của mình."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "4. 5 Bước xây dựng ngân sách cá nhân hiệu quả"
                },
                {
                    "type": "LIST",
                    "ordered": true,
                    "items": [
                        "Bước 1 - Xác định tổng thu nhập: Ghi lại tất cả nguồn tiền nhận được trong kỳ; nếu thu nhập biến động, hãy lấy mức trung bình các tháng trước.",
                        "Bước 2 - Theo dõi các khoản chi tiêu: Ghi chép trung thực mọi khoản chi trong ít nhất 2 đến 4 tuần, kể cả các món đồ uống nhỏ.",
                        "Bước 3 - Phân loại và phân bổ: Chia các khoản chi vào các nhóm Needs, Wants và Savings dựa trên tỷ lệ mục tiêu.",
                        "Bước 4 - So sánh dự kiến với thực tế: Cuối kỳ, đối chiếu chi tiêu thực tế với kế hoạch để nhận diện ngay các khoản vượt ngưỡng.",
                        "Bước 5 - Đánh giá và điều chỉnh: Tinh chỉnh lại các mức chi tiêu để thích ứng với thay đổi trong đời sống thực tế."
                    ]
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "5. Những sai lầm thường gặp và lời khuyên cho học sinh"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Khi bắt đầu lập ngân sách, người trẻ thường gặp 4 sai lầm phổ biến: không ghi chép những khoản chi nhỏ, đặt mục tiêu tiết kiệm phi thực tế, quên dự trù quỹ phát sinh đột xuất, và bỏ bê không cập nhật kế hoạch. Theo CFPB, việc theo dõi chi tiêu liên tục ít nhất hai tuần sẽ giúp bạn nhìn rõ những thói quen tiêu tiền vô thức của mình."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Làm chủ tài chính không bắt đầu khi bạn kiếm được thật nhiều tiền, mà bắt đầu từ cách bạn quản lý số tiền mình đang có trong tay. Ngay cả việc phân bổ một khoản tiền tiêu vặt nhỏ cũng là bài học thực tế quý giá giúp bạn xây dựng tính tự chủ và thói quen tích lũy vững chắc cho tương lai."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Nguồn tham khảo",
                    "text": "Nội dung được tổng hợp dựa trên các tài liệu giáo dục tài chính cá nhân của Cục Bảo vệ Tài chính Người tiêu dùng Hoa Kỳ (CFPB) và giáo trình Contemporary Mathematics của OpenStax, tập trung vào nguyên tắc lập ngân sách, phân loại chi tiêu, theo dõi dòng tiền và phương pháp 50/30/20."
                }
            ]
        },
        "en": {
            "title": "Budgeting: Controlling Your Cash Flow and Taking Charge of Your Finances",
            "summary": "Take control of your money from the smallest daily expenses: a step-by-step guide to personal budgeting, Needs vs. Wants, and the 50/30/20 rule.",
            "seoTitle": "The Art of Personal Budgeting",
            "seoDescription": "A practical guide to budgeting for students: cash flow tracking, expense categorization, and the 50/30/20 framework.",
            "blocks": [
                {
                    "type": "PARAGRAPH",
                    "text": "Lately, a photo has been going viral on social media with the caption: \"Can you tell how much money this is?\" The answer is 1 million VND. Looking at all those seemingly small amounts, most of us probably winced at our own daily spending. A few tens of thousands here and there add up to a lot, and the problem is that even when we do keep track of our expenses, we tend to skip over these small amounts. Then, at the end of the week or month, many of us wonder where the money went so quickly."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "To tackle this \"spend first, remember later\" problem, personal budgeting is the key. In personal finance, a budget is more than a record of money already spent. It's a plan that helps you allocate your income, control your cash flow, and set priorities for your financial goals. According to OpenStax, building a budget helps people better understand their financial priorities as well as the limits of what they can afford to spend."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "1. What Is a Personal Budget?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "A personal budget is a plan that estimates a person's income and expenses over a set period, usually a week or a month. At its core, a personal budget answers three questions:"
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "Income: How much money do you have?",
                        "Expenses: What do you plan to spend it on?",
                        "Savings: How much will you set aside for future goals?"
                    ]
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Basic Cash Flow Formula",
                    "text": "Net cash flow = Total income − Total expenses\n• Income > Expenses: Positive cash flow, you have money left over to save or put toward other goals.\n• Expenses > Income: Your budget is in the red, and you need to cut spending or find ways to earn more."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "2. Understanding Your Income and Expenses"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Before building a budget, the first thing to do is pin down exactly where your money comes from and where it goes. For students, sources of income might include allowance from family, academic rewards, earnings from age-appropriate jobs, or gifts received on special occasions. It is best to budget using your net take-home income rather than gross earnings so your spending plan reflects the actual money you have available."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "According to OpenStax (2023), expenses can be categorized by how much they change over time:\n• Fixed expenses: costs that are relatively stable or recurring, such as monthly course subscriptions or room rent.\n• Variable expenses: costs that fluctuate depending on usage and needs, such as snacks, supplies, and entertainment."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Another crucial distinction is between Needs and Wants:\n• Needs: expenses required for basic necessities, such as food, transport, and school supplies.\n• Wants: expenses that enhance your lifestyle or satisfy desires—such as going to the movies or dining out—which can be temporarily reduced if your budget gets tight."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "3. The 50/30/20 Rule: A Popular Budgeting Framework"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "One of the most widely adopted personal budgeting methods is the 50/30/20 rule. Under this framework, after-tax income is divided into three main buckets:"
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "50% – Needs: food, transportation, education, and basic living costs.",
                        "30% – Wants: entertainment, dining out, shopping, and hobbies.",
                        "20% – Savings and Debt Repayment: savings, emergency fund, and paying off debt."
                    ]
                },
                {
                    "type": "TABLE",
                    "caption": "Sample 50/30/20 budget allocation",
                    "headers": ["Category", "Percentage", "Example: 1,000,000 VND", "Example: 2,000,000 VND"],
                    "rows": [
                        ["Needs (Essentials)", "50%", "500,000 VND", "1,000,000 VND"],
                        ["Wants (Lifestyle)", "30%", "300,000 VND", "600,000 VND"],
                        ["Savings & Debt", "20%", "200,000 VND", "400,000 VND"],
                        ["Total", "100%", "1,000,000 VND", "2,000,000 VND"]
                    ]
                },
                {
                    "type": "PARAGRAPH",
                    "text": "The 50/30/20 rule is a helpful benchmark rather than a strict dogma. Depending on your personal circumstances, you can adjust the ratios to 60/20/20 or 70/20/10 to best fit your real needs."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "4. Five Steps to Building an Effective Personal Budget"
                },
                {
                    "type": "LIST",
                    "ordered": true,
                    "items": [
                        "Step 1 - Determine your total income: Record all money received in the period, using an average if income is variable.",
                        "Step 2 - Track your expenses: Faithfully log every purchase for 2 to 4 weeks, including small snacks and drinks.",
                        "Step 3 - Categorize and allocate: Group expenses into Needs, Wants, and Savings using your chosen target ratio.",
                        "Step 4 - Compare planned vs. actual: At month-end, review whether real spending stayed within each category limit.",
                        "Step 5 - Review and adjust: Fine-tune your categories so the budget remains realistic and sustainable."
                    ]
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "5. Common Budgeting Mistakes and Student Takeaways"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Common traps include overlooking micro-transactions, setting overly restrictive saving targets, failing to plan for unexpected one-off costs, and forgetting to keep the budget updated. Tracking daily expenses for just a couple of weeks reveals spending leaks you may not even realize exist."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Mastering personal finance doesn't start when you make a lot of money; it starts with how you manage the money you have right now. Even budgeting a modest weekly allowance builds foundational habits of intentionality, discipline, and long-term financial self-reliance."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "References",
                    "text": "This content is compiled from personal finance education resources published by the Consumer Financial Protection Bureau (CFPB) and OpenStax Contemporary Mathematics, focusing on budgeting fundamentals, expense classification, cash flow tracking, and the 50/30/20 framework."
                }
            ]
        }
    }
}

# Article 4: Khi "đắt quá" trở thành "bình thường": Vì sao chúng ta dần thích nghi với mức giá mới?
art_price_adaptation = {
    "slug": "thich-nghi-voi-muc-gia-moi",
    "category": "EXPLAINER",
    "readMinutes": 5,
    "authorName": "Money&Me",
    "publishedAt": "2026-11-17",
    "i18n": {
        "vi": {
            "title": "Khi \"đắt quá\" trở thành \"bình thường\": Vì sao chúng ta dần thích nghi với mức giá mới?",
            "summary": "Lý giải hiện tượng thích nghi mức giá (Adaptation-Level Theory): tại sao khi chuyển môi trường sống ta lại thấy mức giá cao dần trở nên bình thường và cách giữ vững ngân sách.",
            "seoTitle": "Vì sao ta thích nghi với giá mới?",
            "seoDescription": "Tìm hiểu lý thuyết mức độ thích nghi và điểm tham chiếu nội tại chi phối cảm nhận đắt - rẻ của chúng ta như thế nào.",
            "blocks": [
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "1. Một ly trà sữa 60.000 đồng: Đắt hay bình thường?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Hãy tưởng tượng bạn vừa chuyển từ một thị trấn nhỏ lên Hà Nội để học tập. Ở nơi bạn sống trước đây, một ly trà sữa 30.000 đồng đã là mức giá khá phổ biến. Nhưng ở thành phố mới, những ly trà sữa có giá 50.000 - 70.000 đồng xuất hiện ở khắp nơi."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Trong những tuần đầu tiên, bạn có thể cảm thấy mức giá này quá đắt. Bạn cân nhắc trước khi mua, tìm những cửa hàng rẻ hơn hoặc đơn giản là không mua nữa. Tuy nhiên, sau vài tháng, khi thường xuyên nhìn thấy những mức giá tương tự, cảm giác ngần ngại ban đầu dần biến mất. Một ly trà sữa 60.000 đồng không còn khiến bạn bất ngờ như trước. Thậm chí, bạn có thể bắt đầu xem đó là một mức giá bình thường."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Điều gì đã thay đổi ở đây? Thu nhập của bạn chưa chắc đã tăng lên, giá trị thực tế của ly trà sữa có thể vẫn như vậy, nhưng cảm nhận của bạn về mức giá đã khác đi rất nhiều. Đây là một ví dụ điển hình về sự thích nghi với giá cả trong tâm lý học tiêu dùng."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "2. Giá cả không chỉ được đánh giá bằng con số tuyệt đối"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Một lời giải thích cho hiện tượng này đến từ Adaptation-Level Theory (Lý thuyết mức độ thích nghi) do nhà tâm lý học Harry Helson phát triển. Theo lý thuyết này, con người không đánh giá các kích thích một cách độc lập, mà luôn so sánh chúng với một điểm chuẩn được hình thành từ những trải nghiệm trước đó. Điểm chuẩn này không cố định mà có thể dịch chuyển khi môi trường xung quanh thay đổi."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Trong kinh tế học hành vi và tiếp thị, khái niệm này gắn liền với Internal Reference Price (mức giá tham chiếu nội tại) – mức giá mà người tiêu dùng lưu giữ trong tâm trí để đánh giá xem một sản phẩm là đắt, rẻ hay hợp lý. Mức giá tham chiếu này liên tục được cập nhật dựa trên những mức giá mà chúng ta thường xuyên tiếp xúc. Đó là lý do cùng một sản phẩm với cùng một mức giá có thể mang lại cảm nhận hoàn toàn trái ngược cho hai người đến từ hai môi trường sống khác nhau."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "3. Khi chuẩn giá cũ dần nhường chỗ cho chuẩn giá mới"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Quá trình thích nghi diễn ra âm thầm thông qua việc tiếp xúc lặp đi lặp lại. Khi chuyển đến một môi trường có mức sống cao hơn, não bộ ban đầu dùng chuẩn giá cũ để so sánh. Nhưng khi liên tục nhìn thấy menu các quán ăn, bảng giá dịch vụ và các biển quảng cáo ở mặt bằng giá cao hơn, hệ thống tham chiếu dần tiếp nhận các con số mới này làm dữ liệu bình thường."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Theo thời gian, mức giá từng bị xem là quá đắt sẽ dần dịch chuyển vào vùng chấp nhận được. Nghiên cứu của Wolk và Ebling (2010) chỉ ra rằng việc tiếp xúc thường xuyên với môi trường giá mới sẽ kéo mức giá tham chiếu nội tại dịch chuyển dần về phía mức giá hiện tại của môi trường đó."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "4. Khách du lịch cũng dần thay đổi chuẩn giá của mình"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Hiện tượng này cũng được chứng minh rõ rệt trong ngành du lịch. Nghiên cứu của các nhà khoa học trên nhóm du khách quốc tế đến Nhật Bản cho thấy: trong những ngày đầu, du khách có xu hướng so sánh mọi chi phí với giá cả tại quê nhà. Nhưng càng ở lại lâu, mức giá tham chiếu của họ càng tiến gần hơn đến chuẩn giá địa phương, khiến họ bớt ngạc nhiên và sẵn sàng chi trả mức giá của nước sở tại hơn."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "5. Khi sự quen thuộc với giá cả ảnh hưởng đến cách chúng ta chi tiêu"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Sự thích nghi với giá cả giúp chúng ta giảm bớt căng thẳng tinh thần khi phải đưa ra quyết định mua sắm ở môi trường mới. Tuy nhiên, nó cũng mang đến một rủi ro tài chính: ta dễ dàng đồng hóa cảm giác \"quen thuộc\" với \"hợp lý\". Việc bạn không còn giật mình trước một món đồ 60.000 đồng không có nghĩa là số tiền trong ví của bạn đã tăng lên tương ứng để chi trả thường xuyên cho nó."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "6. 4 Cách giúp bạn không bị cuốn theo chuẩn giá mới"
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "Xây dựng ngân sách dựa trên thu nhập và nhu cầu thực tế: Khi chuyển đến môi trường sống đắt đỏ hơn, hãy xác định ngân sách trần cho ăn uống, giải trí thay vì để mặt bằng giá mới tự quyết định ví tiền của bạn.",
                        "Theo dõi chi tiêu thay vì chỉ dựa vào cảm giác: Một khoản chi lẻ không còn cảm thấy lớn, nhưng khi cộng dồn vào cuối tháng nó có thể chiếm tỷ trọng đáng báo động trong tổng ngân sách.",
                        "Định kỳ đánh giá lại các khoản chi: Hãy tự hỏi liệu món đồ này thực sự mang lại giá trị xứng đáng, hay chỉ đơn giản là bạn đã quen mắt với mức giá đó.",
                        "Ghi nhớ: Giá cả quen thuộc không đồng nghĩa với giá cả hợp lý đối với bạn: Giá niêm yết là quyết định của người bán, còn quyết định chi tiền phải luôn dựa trên năng lực tài chính của chính bạn."
                    ]
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "7. Kết luận: Khi chuẩn mực thay đổi, cách nhìn nhận tiền bạc cũng thay đổi"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Hiểu về cơ chế thích nghi mức giá giúp chúng ta tỉnh táo hơn trước những quyết định tiêu dùng hằng ngày. Bạn không cần phải luôn từ chối mọi mức giá mới, nhưng việc nhận diện được tâm lý của chính mình sẽ giúp bạn luôn làm chủ chiếc ví thay vì bị cuốn theo thói quen chi tiêu của môi trường xung quanh."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Nguồn tham khảo",
                    "text": "Nội dung được xây dựng dựa trên các nghiên cứu khoa học về giá tham chiếu nội tại (Internal Reference Price), Lý thuyết mức độ thích nghi (Adaptation-Level Theory của Harry Helson) và các công trình thực nghiệm về hành vi tiêu dùng của Wolk & Ebling."
                }
            ]
        },
        "en": {
            "title": "When “Too Expensive” Becomes “Normal”: Adapting to Higher Prices",
            "summary": "Explore Adaptation-Level Theory: why moving to a new city makes once-shocking prices feel normal, and how to protect your budget from lifestyle creep.",
            "seoTitle": "Why We Adapt to Higher Prices",
            "seoDescription": "Understand how internal reference prices shift and why higher expenses gradually feel normal over time.",
            "blocks": [
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "1. A 60,000 VND Milk Tea: Expensive or Just Normal?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Imagine moving from a small town to Hanoi for school. Back home, 30,000 VND was already a fairly common price for a cup of milk tea. But in your new city, drinks priced between 50,000 and 70,000 VND are everywhere you look."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "During your first few weeks, those prices probably feel exorbitant. You hesitate before ordering, search out cheaper shops, or pass altogether. A few months in, though, after seeing those numbers day in and day out, that initial hesitation fades. A 60,000 VND milk tea doesn't shock you anymore; in fact, you might start viewing it as completely standard."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "What changed? Your income hasn't necessarily grown, and the cup of milk tea is the same drink, yet your psychological appraisal of the price has undergone a major shift. This is a classic demonstration of price adaptation in consumer psychology."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "2. Prices Are Not Judged by Their Numbers Alone"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "One explanation for this phenomenon comes from Adaptation-Level Theory, developed by psychologist Harry Helson. According to this theory, people evaluate new experiences not in isolation, but against a baseline reference level formed through previous experiences. Crucially, this reference level continuously resets as our environment changes."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "In behavioral economics and marketing, this baseline is known as the Internal Reference Price (IRP)—the mental price benchmark consumers hold to judge whether an offering is expensive, cheap, or fair. This reference point is constantly updated based on recent exposures. That explains why identical goods at identical prices evoke opposite reactions from two people with different backgrounds."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "3. When Old Price Standards Gradually Give Way to New Ones"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Adaptation happens quietly through repetition. When relocating to a higher-cost environment, the brain initially relies on old anchors. But repeatedly encountering menus, service rates, and storefronts at the new level recalibrates the subconscious anchor, assimilating the higher numbers as normal."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Over time, prices once considered unreasonable slip comfortably into the acceptable range. Research by Wolk and Ebling (2010) empirically shows that ongoing exposure to a new price environment steadily drags consumers' internal reference prices closer to prevailing market averages."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "4. Tourists Also Gradually Adjust Their Price Standards"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "A parallel dynamic unfolds in tourism. Empirical studies of international travelers visiting Japan revealed that while tourists initially measure all costs against prices in their home country, the longer they stay, the more their internal reference prices migrate toward local Japanese benchmarks, reducing price shock and increasing willingness to pay."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "5. How Familiarity with Prices Can Influence Our Spending"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Adapting to prices helps lower cognitive friction when making daily choices in an unfamiliar place. But it poses a hidden financial risk: we easily conflate what is familiar with what is prudent for our budget. Ceasing to feel shocked by a 60,000 VND drink does not mean your bank account can afford to buy one every single day."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "6. Four Ways to Guard Against Shifting Price Anchors"
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "Anchor your budget to real income and needs: When moving to a pricier area, set strict spending caps on dining and fun rather than letting local prices dictate your outflow.",
                        "Track real numbers instead of relying on gut feel: A single purchase may no longer trigger sticker shock, but monthly totals can still easily derail your savings.",
                        "Periodically audit recurring expenses: Question whether everyday habits still deliver commensurate happiness, or if you simply buy them out of price habituation.",
                        "Remember: Familiar prices are not necessarily fair prices for you: A seller's posted price reflects their business model, but your decision to pay must always be governed by your personal financial capacity."
                    ]
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "7. Conclusion: When Our Standards Change, So Does the Way We See Money"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Understanding how your internal price standards adjust empowers you to make mindful consumption choices. You don't have to reject every new price, but staying conscious of mental adaptation keeps you in the driver's seat of your financial future."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "References",
                    "text": "This article draws on academic research into Internal Reference Prices (IRP), Harry Helson's Adaptation-Level Theory, and empirical consumer behavior studies by Wolk & Ebling."
                }
            ]
        }
    }
}

# Article 5: Money Illusion: Khi con số đánh lừa cảm nhận về giá trị đồng tiền
art_money_illusion = {
    "slug": "money-illusion-ao-tuong-tien-te",
    "category": "EXPLAINER",
    "readMinutes": 5,
    "authorName": "Money&Me",
    "publishedAt": "2026-11-11",
    "i18n": {
        "vi": {
            "title": "Money Illusion: Khi con số đánh lừa cảm nhận về giá trị đồng tiền",
            "summary": "Nhận nhiều tiền hơn chưa chắc đã giàu hơn: hiểu rõ ảo tưởng tiền tệ (Money Illusion) giữa thu nhập danh nghĩa và sức mua thực tế trong thời kỳ lạm phát.",
            "seoTitle": "Money Illusion: Ảo tưởng tiền tệ",
            "seoDescription": "Tìm hiểu ảo tưởng tiền tệ (Money Illusion), sự khác biệt giữa thu nhập danh nghĩa và sức mua thực tế để bảo vệ ví tiền.",
            "blocks": [
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "1. Bạn đang giàu hơn, hay chỉ có nhiều tiền hơn?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Hãy tưởng tượng bố mẹ tăng tiền tiêu vặt hằng tháng cho bạn từ 500.000 đồng lên 530.000 đồng, tương đương mức tăng 6%. Thoạt nghe, đây có vẻ là một tin vui: bạn có thêm tiền để chi tiêu và tiết kiệm. Nhưng nếu cùng thời điểm đó, giá cả hàng hóa tăng 8%, liệu tình hình tài chính của bạn có thực sự được cải thiện?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Trên thực tế, dù số tiền bạn nhận được đã tăng lên, sức mua của nó lại giảm đi. Bạn có nhiều tiền hơn về mặt con số, nhưng chưa chắc đã mua được nhiều hàng hóa và dịch vụ hơn trước. Đây chính là một ví dụ về Money Illusion (ảo tưởng tiền tệ) – hiện tượng con người thường chú ý đến giá trị danh nghĩa của tiền mà chưa đánh giá đầy đủ sự thay đổi trong sức mua thực tế."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "2. Money Illusion là gì?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Money Illusion là một khái niệm trong kinh tế học hành vi, mô tả xu hướng con người đánh giá sự giàu có hoặc các quyết định tài chính dựa trên giá trị danh nghĩa (số tiền thể hiện trên giấy tờ, bảng giá) thay vì giá trị thực tế (lượng hàng hóa, dịch vụ mà số tiền đó có thể mua được sau khi đã tính đến lạm phát)."
                },
                {
                    "type": "EXAMPLE",
                    "title": "Ví dụ về sức mua",
                    "text": "Với 100.000 đồng vào năm 2020, bạn có thể mua được 4 ly trà sữa giá 25.000 đồng. Nhưng đến năm 2026, nếu giá tăng lên 35.000 đồng, số tiền 100.000 đồng đó chỉ còn mua được khoảng 2 ly. Con số 100.000 đồng không thay đổi, nhưng sức mua của nó đã bị bào mòn."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "3. Vì sao chúng ta dễ mắc phải Money Illusion?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Một trong những nguyên nhân chính là con người có xu hướng tập trung vào những con số trực quan trước mắt. Việc nhìn thấy số dư tài khoản tăng lên mang lại cảm giác thỏa mãn và tích cực, trong khi lạm phát diễn ra âm thầm và phân tán trên nhiều sản phẩm nên rất khó nhận biết ngay lập tức."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Để hiểu rõ hơn, hãy phân biệt:\n• Thu nhập danh nghĩa (Nominal Income): Số tiền tuyệt đối mà bạn nhận được.\n• Thu nhập thực tế (Real Income): Khối lượng hàng hóa và dịch vụ mà số tiền đó có thể mua được."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Công thức tính thay đổi thu nhập thực tế",
                    "text": "Tỷ lệ thay đổi thu nhập thực tế = [(1 + Tốc độ tăng thu nhập danh nghĩa) / (1 + Tỷ lệ lạm phát)] - 1\nÁp dụng ví dụ:\n(1 + 6%) / (1 + 8%) - 1 = 1,06 / 1,08 - 1 ≈ -0,0185 ≈ -1,85%\nNhư vậy, dù tiền tiêu vặt tăng 6%, sức mua thực tế của bạn vẫn giảm khoảng 1,85% do giá cả tăng nhanh hơn thu nhập."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "4. Money Illusion dưới góc nhìn nghiên cứu khoa học"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Hiện tượng ảo tưởng tiền tệ đã được chứng minh qua nhiều nghiên cứu thực nghiệm. Trong công trình nổi tiếng năm 1997, Shafir, Diamond và Tversky nhận thấy phần lớn người tham gia khảo sát cảm thấy vui vẻ khi nhận được mức tăng lương danh nghĩa dù lạm phát cao hơn, trong khi lại cảm thấy tiêu cực nếu bị giảm lương danh nghĩa ngay cả khi giá cả hàng hóa giảm nhiều hơn."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Nghiên cứu của Ziano và cộng sự (2021) cũng chỉ ra rằng ảo tưởng tiền tệ xuất hiện phổ biến ở nhiều nhóm đối tượng khác nhau. Đáng chú ý, Stephens và Tyran (2012) nhấn mạnh rằng mức độ hiểu biết tài chính có mối liên hệ mật thiết với khả năng nhận diện hiện tượng này: những người có kiến thức tài chính tốt hơn sẽ ít bị các con số danh nghĩa đánh lừa hơn."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "5. Money Illusion ảnh hưởng thế nào đến học sinh?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Đối với học sinh, Money Illusion có thể dẫn đến việc đánh giá sai tình hình tài chính của bản thân. Chẳng hạn, khi tiết kiệm được 1 triệu đồng, bạn có thể nghĩ rằng số tiền này đủ để mua một món đồ yêu thích trong tương lai. Nhưng nếu giá của món đồ đó tăng nhanh hơn tốc độ tiết kiệm, khoản tiền bạn dành dụm được sẽ không còn đủ giá trị như dự tính."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "6. Làm thế nào để tránh Money Illusion?"
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "Quan tâm đến sức mua thực tế: Đừng chỉ nhìn vào số tiền tuyệt đối mình có trong tài khoản, hãy quy đổi xem số tiền đó mua được bao nhiêu sản phẩm hoặc dịch vụ tại thời điểm hiện tại.",
                        "So sánh thu nhập với mức tăng giá: Khi nhận được thêm tiền tiêu vặt hoặc tiền thưởng, hãy cân nhắc liệu mức tăng đó có cao hơn tốc độ tăng giá của các món đồ bạn thường dùng hay không.",
                        "Xây dựng thói quen quản lý tài chính theo mục tiêu: Thay vì chỉ tích lũy một con số chung chung, hãy gắn số tiền tiết kiệm với mục tiêu cụ thể và thường xuyên cập nhật lại giá trị thực tế của mục tiêu đó."
                    ]
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "Kết luận"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Có nhiều tiền hơn về mặt số lượng không đồng nghĩa với việc bạn đang giàu hơn. Money Illusion nhắc nhở chúng ta rằng, trong mọi quyết định tài chính, điều quan trọng nhất không phải là bạn nắm giữ bao nhiêu con số, mà là những con số đó thực sự mang lại cho bạn bao nhiêu giá trị trong đời sống hàng ngày."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Nguồn tham khảo",
                    "text": "Nội dung được xây dựng dựa trên các nghiên cứu khoa học về hiện tượng Ảo tưởng tiền tệ (Money Illusion) trong kinh tế học hành vi của Shafir, Diamond & Tversky (1997), Ziano et al. (2021), Stephens & Tyran (2012)."
                }
            ]
        },
        "en": {
            "title": "Money Illusion: When Numbers Distort Our Perception of Money's Value",
            "summary": "Having more cash doesn't always mean you are wealthier: understanding the gap between nominal income and real purchasing power during inflation.",
            "seoTitle": "Money Illusion and Purchasing Power",
            "seoDescription": "Learn how the Money Illusion tricks our minds into mistaking nominal cash gains for real wealth increases.",
            "blocks": [
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "1. Are You Actually Wealthier, or Do You Simply Have More Money?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Imagine that your parents increase your monthly allowance from 500,000 VND to 530,000 VND, representing a 6% increase. At first glance, this seems like good news: you have more money to spend and save. But if prices on the things you buy rise by 8% over that same period, has your financial situation truly improved?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "In reality, although the amount of cash in your hand has increased, your purchasing power has declined. You hold a larger numerical figure, but you can buy fewer goods and services than before. This illustrates Money Illusion: the human tendency to evaluate wealth in nominal terms while overlooking changes in real purchasing power."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "2. What Is Money Illusion?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Money Illusion is a foundational concept in behavioral economics describing people's inclination to judge their economic well-being by nominal currency figures rather than by real value—the actual volume of goods and services that money commands after accounting for inflation."
                },
                {
                    "type": "EXAMPLE",
                    "title": "Purchasing Power in Practice",
                    "text": "In 2020, a 100,000 VND note bought four cups of milk tea at 25,000 VND each. By 2026, with prices at 35,000 VND per cup, that exact same note only covers roughly two cups. The face value is unchanged, but its real-world purchasing power has been eroded."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "3. Why Are We Susceptible to Money Illusion?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "People naturally anchor on vivid, immediate numbers. Seeing an account balance rise delivers instant emotional gratification, whereas inflation is gradual, quiet, and dispersed across thousands of everyday items, making its cumulative toll harder to notice."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "To stay clear-headed, we must distinguish:\n• Nominal Income: The absolute dollar or dong amount you receive.\n• Real Income: The actual goods and services that nominal amount can buy."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "Calculating Real Income Change",
                    "text": "Real Income Change Rate = [(1 + Nominal Income Growth) / (1 + Inflation Rate)] - 1\nApplying our numbers:\n(1 + 6%) / (1 + 8%) - 1 = 1.06 / 1.08 - 1 ≈ -0.0185 ≈ -1.85%\nEven though your allowance grew by 6%, your real purchasing power dropped by 1.85% because prices climbed faster than your income."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "4. Money Illusion Through the Lens of Scientific Research"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "In a seminal 1997 study, Shafir, Diamond, and Tversky demonstrated that people express high satisfaction when given nominal raises during high inflation, yet react with anger to nominal wage cuts even when falling prices leave them better off in real terms."
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Replication by Ziano et al. (2021) affirmed that Money Illusion remains deeply ingrained across diverse populations. Importantly, Stephens and Tyran (2012) found that financial literacy plays a protective role: individuals with solid economic training are far less likely to be misled by nominal figures."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "5. How Does Money Illusion Affect Students?"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "For students, Money Illusion can distort financial planning. Saving 1 million VND feels like a solid milestone, but if the cost of the laptop, course, or trip you are saving for increases faster than your savings rate, that 1 million VND will not deliver what you originally anticipated."
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "6. How Can We Avoid Money Illusion?"
                },
                {
                    "type": "LIST",
                    "ordered": false,
                    "items": [
                        "Focus on purchasing power: Instead of only checking nominal balances, calculate what that money actually translates to in real goods and services today.",
                        "Compare income gains to price inflation: When receiving a raise or higher allowance, compare the percentage gain against price increases in your routine expenses.",
                        "Adopt goal-adjusted savings: Anchor savings targets to tangible goals and re-estimate their actual future costs periodically rather than fixing on a static nominal number."
                    ]
                },
                {
                    "type": "HEADING",
                    "level": 2,
                    "text": "Conclusion"
                },
                {
                    "type": "PARAGRAPH",
                    "text": "Having more nominal money is not the same as being wealthier. Money Illusion reminds us that the true measure of financial well-being is not how big the numbers on your screen are, but the tangible freedom, security, and purchasing power they provide."
                },
                {
                    "type": "CALLOUT",
                    "variant": "INFO",
                    "title": "References",
                    "text": "This article draws on academic research into Money Illusion in behavioral economics by Shafir, Diamond & Tversky (1997), Ziano et al. (2021), and Stephens & Tyran (2012)."
                }
            ]
        }
    }
}

new_articles = [
    art_inflation,
    art_compound_interest,
    art_budgeting,
    art_price_adaptation,
    art_money_illusion
]

# Read existing articles.json
path = 'content/vi/articles.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

existing_slugs = {a['slug'] for a in data['articles']}
print(f"Existing slugs ({len(existing_slugs)}):", existing_slugs)

added = 0
updated = 0
for na in new_articles:
    if na['slug'] in existing_slugs:
        for i, a in enumerate(data['articles']):
            if a['slug'] == na['slug']:
                data['articles'][i] = na
                updated += 1
                break
    else:
        data['articles'].append(na)
        added += 1

print(f"Processed: {added} added, {updated} updated. Total articles now: {len(data['articles'])}")

# Write to articles.json
with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
    f.write('\n')

print("Successfully written to content/vi/articles.json!")
