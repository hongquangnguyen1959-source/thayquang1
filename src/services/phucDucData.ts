export interface PhucDucStarInterpretation {
  index: number;
  name: string;
  shortName: string;
  description?: string;
  interpretations: Record<string, string>;
}

export const BAT_TRACH_MAP: Record<string, { fullName: string; shortName: string; note?: string }> = {
  "SK": { fullName: "Sanh Khí", shortName: "Sinh Khí", note: "Sao Sinh Khí - Tốt" },
  "PV": { fullName: "Phục Vị", shortName: "Phục Vị", note: "Sao Phục Vị - Trung cát" },
  "TY": { fullName: "Thiên Y", shortName: "Thiên Y", note: "Sao Thiên Y - Tốt" },
  "HH": { fullName: "Họa Hại", shortName: "Họa Hại", note: "Sao Họa Hại - Xấu" },
  "PĐ": { fullName: "Diên Niên (Phúc Đức)", shortName: "Phúc Đức", note: "Sao Diên Niên/Phúc Đức - Tốt" },
  "TM": { fullName: "Tuyệt Mạng", shortName: "Tuyệt Mạng", note: "Sao Tuyệt Mệnh/Tuyệt Mạng - Đại hung" },
  "LS": { fullName: "Lục Sát", shortName: "Lục Sát", note: "Sao Lục Sát - Xấu" },
  "NQ": { fullName: "Ngũ Quỷ", shortName: "Ngũ Quỷ", note: "Sao Ngũ Quỷ - Đại hung" }
};

export const PHUC_DUC_INTERPRETATIONS: Record<number, PhucDucStarInterpretation> = {
  0: {
    index: 0,
    name: "Phúc Đức",
    shortName: "Phúc",
    description: "Sao Phúc Đức chi phối phước báo, nhân quả và gia đạo cát tường, tổ tiên độ trợ.",
    interpretations: {
      "SK": "Gia đình có mộ phát. Để bàn thờ tọa Phúc Đức có SK (hướng hoặc tọa) thì gia tiên được siêu thoát hết, mọi việc được hanh thông, công việc được cát lành.",
      "PV": "Mồ yên mả đẹp hiển hiện, mưu sự cát lợi, con cháu sẽ được hưởng many âm lộc báu hiển vinh từ đức nghiệp tổ tiên.",
      "TY": "Tổ tiên anh linh về phù hộ trì trợ độ trì cho ta hanh thông. Bản mệnh sẵn có duyên 3 đời làm nghề y dược, cứu nhân độ thế hoặc có phước lành lớn giúp ích dâng hiến đời.",
      "HH": "Tổ tiên tiền tổ chịu nhiều số khổ hèn, từ đó khiến con cái đời sau, cháu chắt gánh chịu phần vất vả khó khăn. Tuy thế, bản mệnh chịu khó sống năng động trong công việc, hòa hợp cộng đồng, xã hội, biết hành thiện chăm lo cho những mối quan hệ xung quanh thì họa tự tiêu tan.",
      "PĐ": "Đại cát đại lợi! Chư vị tổ tiên gia quyến quay lại độ trì hộ mệnh cho chúng ta hưng vinh, nối dõi tông đường dòng họ. Bản mệnh tôn kính thường hướng thiện, hay giúp đỡ cứu trợ người khốn khó, mang căn quả huệ duyên tâm linh vững chãi.",
      "TM": "Cực kỳ hung hiểm! Gia đạo dễ bị thất lạc mồ mả thất tông, bản mệnh hay bị chết bất đắc kỳ tử, lâm cảnh phá tài sản xuất bại thình lình, vận hạn đời con cháu cũng đen tối khốn cùng khó cứu chữa. Hương linh người khuất tổ tiên không thể ngự về nhà gia hộ, không phù hộ trợ giúp gì đắc lực cho bản mệnh.",
      "LS": "Dễ bị lây nhiễm, nhiễm thói hư tật xấu nghiệp chướng của thế hệ đi trước để lại khó sửa. Dẫu thế, nếu chịu tu dưỡng thì vẫn đắc tài năng nghệ thuật vượt trội, có số tài hoa, nối dõi truyền thống võ học gia đình hiển linh về đường học vấn công danh.",
      "NQ": "Âm trạch động táng bất an! Mồ mả động long hoặc bị thất lạc hài cốt, hương linh trôi nổi không được siêu sinh siêu thoát, thờ tự lễ bái gia tiên tiền tổ không thể thọ hưởng lễ vật quy thuận, mà dễ bị cô hồn ma quỷ tranh ăn quấy nhiễu, gia đình xảy ra đại loạn, bất hòa tranh chấp triền miên."
    }
  },
  1: {
    index: 1,
    name: "Ôn Hoàng",
    shortName: "Ôn",
    description: "HOÀNG LÀ THẤP (ẩm thấp), ÔN LÀ NHIỆT (nóng nực). Gây ra dịch bệnh viêm nhiễm, ác tính kiết lị, thổ tả, ung nhọt độc hại.",
    interpretations: {
      "SK": "Ôn Hoàng tại phương vị này trở nên vô hiệu, vô tác dụng không hại được. Bản mệnh tính tình ngay thẳng, cương trực trần đời, sống nhân ái thương xót người nghèo khó và bộc trực, thẳng thắn.",
      "PV": "Sự khí Ôn Hoàng không phát sinh tai hại lớn. Tuy nhiên, gia đạo cần đề phòng cẩn thận củi lửa, điện nước vì vận số rất dễ chịu đại họa phát hỏa cháy nhà.",
      "TY": "Thân thể suy nhược, dễ mắc các chứng bệnh âm ỉ lâu ngày khó tìm phương thuốc dứt điểm, cầu y bái dược lâu ngày mới thuyên giảm.",
      "HH": "Tổ tiên muôn đời chịu cảnh nghèo khó, cô bần, con cái chắt chiu đời sau vất vả bươn chải. Khuyên người chịu khó năng động, hoạt bát cống hiến tập thể xã hội, giữ tròn đức nhân tâm với các mối quan hệ xung quanh để giải nghiệp bớt bế tắc.",
      "PĐ": "Mồ mả bị phát nhiệt nóng bức, long mạch hỗn tạp gây ảnh hưởng trực tiếp đến hậu duệ: suy nhược cơ mật dẫn tới xơ vữa động mạch chủ, vôi hóa hoặc thoái hóa cột sống nghiêm trọng, ung thư dạ dày, đau tuyến tụy, tiểu đường mạn tính, lao phổi tích tụ, viêm phổi cấp, viêm cầu thận, xơ gan cấp tính hoặc ung thư gan bộc phát tàn khốc.",
      "TM": "Tối hung! Phương vị mang bệnh tật cấp tính dữ dối, các chứng bệnh ác tính tàn khốc trực chờ gây chết người đột ngột bệnh dữ khôn lường.",
      "LS": "Dễ lâm vào vũng lầy ăn chơi sa đọa buông thả, bị nhiễm hoặc lây bệnh qua đường tình dục, phong nhã phóng túng tự hại.",
      "NQ": "Y học bó tay! Thân thể cực kỳ suy kiệt dễ phát chứng bệnh ung bướu hiểm ác, hoặc chứng bệnh phá hủy hệ miễn dịch (Sida/HIV) vô phương cứu chữa."
    }
  },
  2: {
    index: 2,
    name: "Tấn Tài",
    shortName: "Tài",
    description: "Hủ tài bộc phát tự thân bỏ công sức lao lực, chăm chỉ tích lũy làm lụng đắp xây mà có của ăn của để dồi dào.",
    interpretations: {
      "SK": "Bản mệnh chí thú làm ăn, của cải tự tay gầy dựng phát đạt vinh hiển, mang tâm đức độ rộng lượng bao dung thiện lành, không ích kỷ giữ lộc hưởng thụ một mình.",
      "PV": "Số hưởng, được kế thừa sản nghiệp dồi dào vững chắc hoặc tài sản quý báu cha ông truyền lại, gia thế hanh thông tốt đẹp, kiếp sau con cái sinh ra vẫn được thừa hưởng gia sản dư dả.",
      "TY": "Tài lộ hanh thông vô cản, cuộc đời luôn có quý nhân nâng bước phù trợ đắc lực nâng đỡ giàu sang.",
      "HH": "Vận trình tiền bần hậu phú, thuở đầu gian nan chịu nhiều cực khổ thiếu thốn rồi sau này tích tụ đức nghiệp mới thành đạt hưng long.",
      "PĐ": "Nhận được nhiều âm đức phúc lộc gia sản lớn từ cha mẹ tổ tôn gia tộc truyền lại. Tuy nhiên, vì PĐ đại diện cho sao Vũ Khúc và Tài Lộc đại diện cho sao Lộc Tồn đều mang thuộc tính cô quả độc hành, nên đường tình cảm tình duyên cực kỳ lận đận, chịu số cô đơn hiu quạnh, muộn màng hạnh phúc.",
      "TM": "Tiền tài tiêu tán thoảng qua! Kiếm tiền tuy nhiều nhưng tựa như gió vào nhà trống, của cải làm ra bao nhiêu cũng trôi tuột tiêu hao sạch bách, không cầm giữ được đồng nào.",
      "LS": "Tiền tài kiếm được nhiều nhưng bản mệnh dễ chìm đắm vào thú vui ăn chơi sa đọa trác táng, tư tình bất chính phi pháp tốn hại đức hạnh.",
      "NQ": "Tiền tài phi pháp, dễ dính phải giới trộm cắp bạt mạng, cướp đoạt hoặc dụ dỗ lừa gạt, tham nhũng hối lộ tiền nong dẫn đến vương vòng tù tội lao lý nhơ danh."
    }
  },
  3: {
    index: 3,
    name: "Trường Bệnh",
    shortName: "Bệnh",
    description: "Chủ về bệnh tật dai dẳng bám riết thân thể, đau ốm gầy gò tổn hao nguyên khí sinh lực.",
    interpretations: {
      "SK": "Thân thể yếu ớt, dễ bị nhiễm các chứng bệnh tà cảm từ phong hàn, khí lạnh xông thấu xương tủy.",
      "PV": "Tật ách đeo bám mạn tính khó lòng dứt điểm, bệnh tật truyền kỳ triền miên dai dẳng cả đời không bao giờ chữa trị dứt hẳn.",
      "TY": "Cát tường! Mỗi khi cơ thể có bệnh tật phát sinh đều mau chóng gặp thầy gặp thuốc phước đức giải trừ, tai qua nạn khỏi cực nhanh.",
      "HH": "Cơ thể gánh chịu lao tâm khổ tứ, lao lực vươn chải quá sức kiệt quệ dẫn đến tổn thọ phát sinh ách tật.",
      "PĐ": "Oan khiên ám chướng từ phần âm tự cổ! Bệnh tật bộc phát do mồ mả tổ tiên chịu cảnh dập vùi lấn chiếm hoặc đất đai âm phần bị trấn yểm ám bùa, cần hóa giải phần âm lộ.",
      "TM": "Tử khí đeo bám, tai nạn nguy cấp thương tích cùng cực dẫn đến thập tử nhất sinh, hết đường cứu chữa, dễ mắc chứng bệnh nan y đoạt mạng.",
      "LS": "Bệnh tật tích tụ từ lối sống buông thả cờ bạc, nghiện ngập rượu chè, phong lưu trai gái quá độ, tổn hại nghiêm trọng đến tạng phổi và chức năng tỳ vị kiệt quệ.",
      "NQ": "Tai ách tâm linh quấy phá! Dễ bị mắc các chứng bệnh kỳ quái nghiệp lực do người âm hành phạt oán khí bám đuổi, hoặc phải gánh chịu họa đâm chém đổ máu, tai nạn bất ngờ hiểm ác."
    }
  },
  4: {
    index: 4,
    name: "Kiện Tụng",
    shortName: "Tụng",
    description: "Chi phối pháp luật, tranh chấp công đường kiện thưa, khẩu thiệt thị phi đôi co chia rẽ tai tiếng.",
    interpretations: {
      "SK": "Sẵn mang tài năng hùng biện xuất ngoại phi phàm, khả năng tư duy đàm phán cực kỳ sắc bén, vô cùng thích hợp hoạt động trong quân đội, binh nghiệp lẫy lừng.",
      "PV": "Vận số kém may mắn, dễ vướng vào tranh chấp tố tụng kiện cáo liên miên, cuộc sống chịu nhiều thị phi dèm pha sau lưng đeo bám gièm pha cay nghiệt.",
      "TY": "Tuyệt vời làm sao, đắc phó tài mưu trí cứu đời, thường sắm vai trò người hòa giải tài ba dung hòa mâu thuẫn. Phù hợp chuyên sâu làm luật sư, thẩm phán, nhà giáo ưu tú hoặc bác sĩ cứu thế.",
      "HH": "Sống trong cảnh thấp hèn, luôn chịu sự hiếp đáp, chèn ép ngược đãi, ức hiếp áp bức từ kẻ quyền thế.",
      "PĐ": "Gia đạo xào xáo lục đục, mâu thuẫn nặng nề ghen ghét lẫn nhau từ trên xuống dưới, anh em dòng họ đối đầu chia rẽ mất đoàn kết.",
      "TM": "Hiểm họa sát thân kề cận! Bản mệnh dễ dính chịu án tử hình pháp đình, vì dính líu kiện tụng oan khốc mà tài sản vỡ lở tán gia bại sản, bị mưu hại giết chóc hoặc bỏ độc độc địa hạ thủ.",
      "LS": "Ham mê ăn chơi trác táng bừa bãi dẫn đến tai họa thị phi đầy đầu, vướng mắc nghiêm trọng vào tình ái trái ngang, rắc rối hôn nhân dễ lôi nhau ra tòa án phán xử.",
      "NQ": "Sát tinh chiếu mạng, cuộc đời dễ bị truy vướng pháp luật bắt bớ, giam cầm vướng rào lao lý tù đày dài hạn khổ cực."
    }
  },
  5: {
    index: 5,
    name: "Quan Lộc",
    shortName: "Quan",
    description: "Đường công danh chức vị, công môn thăng quan tiến chức, rất có lợi và cát ái nếu tòng sự nghiệp quốc gia, nhà nước.",
    interpretations: {
      "SK": "Tiền của dư dả phú quý dồi dào, tuy vậy bản mệnh dễ sinh tính chủ quan, lao vào ăn chơi hưởng thụ vương phí lộc trời.",
      "PV": "Đại phú đại quý bền bỉ! Tài lộc hưng vượng suốt đời tiêu xài không cạn kiệt, tính cách thận trọng chỉn chu, vô cùng thích hợp nắm giữ vai trò thủ kho, thủ quỹ, quản lý tài chính dòng tiền hoàng kim.",
      "TY": "Đức độ cao dày, có chí nguyện lớn lao đi khắp nhân gian giúp đỡ cứu nhân độ thế cho người khốn khó.",
      "HH": "Mang tấm lòng từ bi bác ái cứu khổ phò nguy, sinh mạng trung trinh luôn đặt đạo nghĩa sống có đức lên hàng đầu.",
      "PĐ": "Âm phần âm đức phò trợ đắc khí, được tổ tiên hiển linh ban lộc lớn giàu có vạn tài hưng hiển.",
      "TM": "Tiền kiết hậu hung tàn khốc! Thuở đầu vinh hoa phú quý tích lũy giàu có vang danh, nhưng nửa đời sau đại hạn sập đổ phá sản trắng tay tịch biên.",
      "LS": "Sản nghiệp làm ra dễ bị phung phí, nướng sạch vào các cuộc chơi bời trác táng, tiêu pha vô điều độ sa đọa.",
      "NQ": "Nghịch lộ vấy bẩn! Dễ vướng vào tệ nạn tham ô tham nhũng hạch sách tiền nong, làm giàu bất chính bại lộ dính họa ngục tù cô bần."
    }
  },
  6: {
    index: 6,
    name: "Quan Quý",
    shortName: "Quý",
    description: "Khoa danh hiển hách, chủ về danh vọng vinh hiển, danh tiếng thơm lừng bốn phương lẫy lừng.",
    interpretations: {
      "SK": "Danh vọng lừng lẫy, uy tín hiển hách muôn nơi, tinh thần hăng say năng nổ hết mình trong công việc nghiệp lớn.",
      "PV": "Đường hoạn lộ thăng tiến chậm rãi trắc trở khó thăng chức nhanh, nhưng một khi đã ngồi vào ghế báu vững như bàn thạch vô đối. Sống thận trọng cốt cách, biết giữ mình thủ thân, an phận yên dẹp thị phi.",
      "TY": "Tâm tính thiện lương ái nhân, hay thương xót cứu trợ muôn dân. Sở hữu khiếu ăn nói tài hoa lôi cuốn, thuyết khách hùng hồn, dẫu nói nhiều làm ít vẫn nhận được sự kính trọng nể sợ từ xã hội.",
      "HH": "Sống xả thân nghĩa hiệp cố lo việc chung công hiến quên mình vì đại cuộc, lao tâm khổ tứ dốc kiệt trí lực không màng danh lợi tư mưu.",
      "PĐ": "Thế thế thăng vinh hiển đạt! Danh thơm đức độ lưu truyền hiển hách 3, 4 đời con cháu sau hưởng, coi trọng thanh danh phẩm giá đức độ hơn mưu cầu tài lộc tầm thường.",
      "TM": "Vận quan lộc mỏng manh ngắn ngủi, làm quan chức quyền thế không bền vững, dễ chịu biến cố đột ngột mất quyền bãi chức ê chề.",
      "LS": "Bản mệnh có số chịu đố kỵ kèn cựa hiểm độc, đối thủ ghen ghét tìm cách dìm pha cạnh tranh không lành mạnh triệt hạ uy tín.",
      "NQ": "Tàn sát hoạn lộ tàn độc! Dễ bị phe phái ganh ghét mưu sát, lật đổ hạ bệ nhục nhã, thất thoát tước quyền do tranh đoạt danh lợi khắc nghiệt trong công môn, lâm vòng tù đày khổ sai."
    }
  },
  7: {
    index: 7,
    name: "Tự Ải",
    shortName: "Ải",
    description: "Tự mình dồn mình vào thế bế tắc, tự gây đau khổ tột cùng hại thân tột bực.",
    interpretations: {
      "SK": "Vận khí trôi nổi vất vả dạt dào, suốt đời bôn ba xu ngược xuôi xuôi, chân đi không mỏi, nay đây mai đó tha hương bần hàn.",
      "PV": "Nhân sinh cô bần ai oán, cam chịu vất vả cay đắng ghì lấy số kiếp suốt cuộc đời đau khổ khôn nguôi.",
      "TY": "Bản thân gánh chịu khổ ải lầm than kìm kẹp nuôi nấng kẻ phế vật, làm ra bao nhiêu tiền tài công đức đều để kẻ khác hưởng thụ hết sạch.",
      "HH": "Sống bất tài vô dụng oán hận bản thân, mưu cầu việc gì cũng thất bại đổ vỡ hư hỏng hoàn toàn.",
      "PĐ": "Kiếp số bần cùng đeo bám trả nghiệp oán khiên, chịu khổ cực tủi nhục cả đời kiếp này tích lũy tiêu trừ để kiếp sau mới hòng mong thọ hưởng thái bình.",
      "TM": "Cực kỳ bất tài nhu nhược vô dụng, sự nghiệp bất phát dẫn đến bế tắc nghèo làn khó đói khổ tự tàn sát quyên sinh.",
      "LS": "Tâm lý yếu hèn bạc nhược sợ hãi đủ đường, do dự việc này lo lắng việc kia, đứng núi này trông núi nọ, dễ chịu lời a dua dụ dỗ bạn xấu đẩy bản thân vào tranh chấp hiểm họa hung tàn.",
      "NQ": "Làm ăn lụi bại phá sản chóng vánh, tủi nhục hành xác hạ nhục bản thân tội trạng gánh chịu do chính mình u mê dột nát gây ra, vướng họa tù đày hành hình u uất."
    }
  },
  8: {
    index: 8,
    name: "Vượng Trang",
    shortName: "Trang",
    description: "Điền sản đất đai sung túc, tậu mua điền trang rực rỡ cát khí phồn vinh.",
    interpretations: {
      "SK": "Sở hữu lượng điền sản đất đai mênh mông bạt ngàn phú gia địch quốc, vận thế tôn quý uy nghi dễ đứng đầu nguyên thủ quốc gia gánh vác sơn hà.",
      "PV": "Đất cát điền sản bất động dạt dào trù phú thịnh trị khí, gia cơ chỉ có mua thêm gia tăng mẫu mực chứ rất hiếm khi phải bán bớt hao hụt.",
      "TY": "Cực kỳ phù hợp phát triển ngành nghề kiến trúc xây dựng đại công trình, quy hoạch đất đai, kinh doanh bệnh viện y tế đắc cách.",
      "HH": "Tuy sở hữu điền sản dồi dào nhưng bản mệnh vô cùng gian nan vất vả bươn chải tranh chấp đất cát trần thổ mệt mỏi tổn thọ.",
      "PĐ": "Thừa hưởng gia súc gia sản ruộng vườn tổ nghiệp ông bà tháp để bồi tụ tích đức sâu sắc, vô cùng thích hợp tham gia đầu tư phát triển kinh doanh bất động sản kiến tạo tài lộc khổng lồ.",
      "TM": "Gia sản lụi tàn tiêu biến! Dễ vướng họa tranh đoạt thổ địa nhà cửa dẫn đến phá sản nợ nần, long mạch rách nát đại kỵ phần âm lẩn khuất oán mồ dưới đất dễ bị cướp đoạt giải tỏa trắng tay.",
      "LS": "Cực kỳ phù hợp quy hoạch khai thác xây lắp chuỗi khách sạn nghỉ dưỡng, dịch vụ giải trí ẩm thực quy mô, trong nhà nảy sinh chuyện bất chính tình ái phong lưu phức tạp 'ông ăn chả bà ăn nem'.",
      "NQ": "Trạch đất oán khí âm tà ám hại quấy quắt nhiều ma quỷ quấy nhiễu quấy phá, dễ vướng tranh chấp tranh giành quyền lợi gia quy quy trạch, thất thoát mất mát điền sản vô cớ."
    }
  },
  9: {
    index: 9,
    name: "Hưng Thịnh",
    shortName: "Hưng",
    description: "Nhân đinh hưng vượng, tài lộc thịnh vượng bền lâu, vạn sự phồn hoa phát triển rực rỡ.",
    interpretations: {
      "SK": "Thần tài gõ cửa giàu sang phú quý vô địch tột đỉnh, điền sản mê mẩn của cải dồi dào chất đống của nả.",
      "PV": "Lộc khí dồi dào bồi tụ sinh cơ bền bỉ truyền kỳ, vận mệnh đắc số có tiền của vàng bạc ăn tiêu dư dả truyền từ đời này sang đời khác bao la.",
      "TY": "Nhân sinh cát tường hiển hách luôn được chư tôn quý nhân nâng bước giúp đỡ vượt bậc trên con đường tài lộc phú hưng vinh.",
      "HH": "Gia đạo hiển hách giàu sang của cải dồi dào chất chứa nhưng bản mệnh số không được thọ hưởng ăn ngon mặc đẹp tự tại mà vất vả khổ cực gánh chịu lầm than.",
      "PĐ": "Thọ hưởng vinh hoa phúc lộc thâm sâu từ phúc ấm tiên tổ gia chung truyền lại thừa kế sản nghiệp khổng lồ hưng thịnh gia tộc.",
      "TM": "Sóng gió thình lình ập tới rẽ hướng vận khí làm sập đổ toàn bộ gia sản sản nghiệp tích lũy nhanh chóng phá sản tàn lụi cực hung.",
      "LS": "Đắc số vinh lộc hưởng thụ đỉnh cao, bản mệnh thỏa sức vui chơi thụ lạc ẩm thực phong sương, gia đạo hưng vượng đào hoa nhiều vợ lắm con đông đúc đầy nhà.",
      "NQ": "Của cải bất chính mờ ám, dễ bị dắt dây dụ dỗ sai phạm tài chính cực lớn vướng vào vòng lao lý tội lỗi bị tịch thu sản nghiệp tù tội u uất."
    }
  },
  10: {
    index: 10,
    name: "Hình Pháp",
    shortName: "Pháp",
    description: "Sát tinh chi phối pháp luật chế tài, tù ngục tai ương rắc rối công đường tàn khốc.",
    interpretations: {
      "SK": "Tuyệt vời cát lành nhờ sinh khí hóa giải hoàn toàn sát ý hình pháp bạo ngược, suốt đời an nhiên vô lo vô can pháp lý.",
      "PV": "Tối hung cực hiểm họa! Bản mệnh dễ vướng đại án oan khiên hoặc sai phạm trọng tội dẫn đến bản án chung thân mòn mỏi sau song sắt tù ngục tàn khốc.",
      "TY": "Được độ trì hóa giải, tai qua nạn khỏi rực rỡ mỗi khi mắc sai lầm pháp đình tụng tội đều đắc quý nhân minh oan cứu xét giảm nhẹ tội lỗi nhận sự khoa hồng khoan thứ.",
      "HH": "Hao tài tốn của oán hận ngút trời, vận số trắc trở dễ dính chịu họa tù đày kìm kẹp, kiện cáo hành hình pháp đình tranh chấp triền miên.",
      "PĐ": "Phần đất âm trạch ly tán hèn hạ mồ mả dễ bị chen lấn chồng chất đào xới đè nén xúc phạm nghiêm trọng, khí mạch trạch nhà bị đè nặng lăng nhăng khiến vong linh tiên tổ không thể siêu sinh rên rỉ dưới âm ty.",
      "TM": "Cực hung sát hại mạng vong! Vận trình nghi kịch dễ chịu hình phạt tử hình bạo ngược hoặc phải gánh chịu họa đâm chém đổ máu thình lình tai nạn thảm khốc tử thương tàn phế cực khổ.",
      "LS": "Lối sống hủ bại buông thả đốn mạt sa đà vào con đường bài bạc rượu chè chơi bời phóng túng bị cơ quan hành pháp truy bắt bới tột nhục.",
      "NQ": "Thần hồn bất định oán hận tích tụ bệnh tật đầy mình dễ mắc các chứng bệnh độc địa hiểm ác phát sinh ở tạng Gan tàn tạ hư hao hoặc âm khí bệnh trầm kha khó hồi phục."
    }
  },
  11: {
    index: 11,
    name: "Điên Cuồng",
    shortName: "Cuồng",
    description: "Tâm thần bất ổn loạn trí điên cuồng, các chứng bệnh vướng mắc hệ thần kinh não tủy bất an u uất tâm can.",
    interpretations: {
      "SK": "Cát khí hóa giải rực rỡ, bản mệnh đủ bản lĩnh hồi phục tâm tạng tinh thần sảng khoái sáng suốt xua tan hoàn toàn chứng bệnh mộng mị loạn tâm thần tà.",
      "PV": "Trí não hư hao u mờ, tâm thần dao động dễ lâm chứng loạn trí náo nề loạn óc hư ảo u mê cuồng dại tột cùng.",
      "TY": "Cốt cách hành thiện dâng hiến vĩ đại, bản mệnh dốc hết tấm lòng vì lợi ích cứu trợ tha nhân giúp đỡ chuyển hóa tư tưởng xua đi u tối tinh thần khai thông cuộc sống.",
      "HH": "Thần trí uất hận kiệt quệ do cuộc đời dồn ép lao lực bươn chải phục vụ kẻ khác quá độ uất ức dồn nén đến cùng cực dễ quẫn trí tự vẫn quyên sinh đau lòng.",
      "PĐ": "Gia đạo truyền thừa khuyết hãm oán nghiệp di truyền, dòng dõi dòng họ dễ mang mầm mống căn bệnh di truyền quái ác hành hạ truyền kiếp.",
      "TM": "Tử vong thần sát rình rập, đoạt mệnh thình lình do các căn bệnh tai biến mạch máu não bộc phát nghiêm trọng hoặc chịu dựng họa chấn thương đầu óc sọ não thảm khốc tai nạn tử thương dập vùi.",
      "LS": "Lối sống tệ nạn biến tướng, dâm dục phóng túng dẫn đến hậu quả suy nhược tủy não trầm trọng dính mắc nợ nần bài bạc nợ nần bủa vây cùng cực hủy hoại gia đạo.",
      "NQ": "Vận khí u ám cùng cực dễ bị âm linh u bám oán hồn chiếm lấy thể xác quấy nhiễu điên loạn hành hạ phát sinh điên dại do bệnh âm gây hại tâm tính."
    }
  },
  12: {
    index: 12,
    name: "Khẩu Thiệt",
    shortName: "Khẩu",
    description: "Miệng tiếng phiền hà thị phi tranh chấp đấu khẩu dèm pha rắc rối cãi vã oán giận từ lời nói.",
    interpretations: {
      "SK": "Bản chất linh hoạt tài ăn nói khôi hài sắc sảo, hùng biện thuyết phục quần chúng xuất sắc, thích hợp hoạt động đối ngoại ngoại thương.",
      "PV": "Vận số kém hay ho, dễ sa chân vào việc bao đồng gánh chịu nhiều thị phi khẩu thiệt dèm pha sau lưng oán hận tai tiếng kéo dài.",
      "TY": "Lời nói có uy lực của kẻ trượng nghĩa phán xử công bằng, đắc tài thuyết phục hòa giải mâu thuẫn đem lại bình yên hòa khí cho muôn người.",
      "HH": "Cuộc sống thấp bé luôn chịu sự khinh rẻ miệt thị từ kẻ tiểu nhân tà kiến, tiếng oan tiếng sai đầy đầu không lối thanh minh.",
      "PĐ": "Gia đạo xào xáo lục đục tranh chấp cãi vã triền miên giữa con cháu các thế hệ, mất đi hòa khí và tôn nghiêm phong gia.",
      "TM": "Tai họa sát hại rình rập từ chính phát ngôn sai lệch bừa bãi, họa từ miệng mà ra dẫn đến họa sát thân tù tội tán gia bại sản thảm khốc.",
      "LS": "Ham mê tranh luận bất chính đôi co hơn thua, dính vào các vụ tai tiếng tình cảm lăng nhăng gây bêu rếu nhục nhã ê chề.",
      "NQ": "Vướng họa châm chọc thị phi tố tụng cay đắng bới móc sai lầm phơi bày lén lút dột nát đẩy vào cảnh giam cầm lao lý hận sầu dằng dặc."
    }
  },
  13: {
    index: 13,
    name: "Vượng Tâm",
    shortName: "Tâm",
    description: "Tâm tính hiền lành chính trực hướng thiện bao dung nhân ái, mưu cầu việc đức tự tại thanh nhàn ấm an.",
    interpretations: {
      "SK": "Tâm tính an nhiên quảng đại thiện lương phát triển rực rỡ, lộc đời dạt dào nhân đinh hưng khang vượng đạt thanh thản nhàn hạ.",
      "PV": "Nhân ái hòa nhã giữ tâm bình khí hòa, mưu cuộc thong thả an lạc dẫu không giàu sang tột bực vẫn hưởng cuộc sống bình an vô sự tiêu dao.",
      "TY": "Huệ căn dồi dào lòng từ bi trắc ẩn vĩ đại phò trợ y đức cứu khổ ban phát thuốc men từ thiện làm lợi ích cho muôn vạn chúng sinh phước đức muôn đời.",
      "HH": "Bùi ngùi gian lao gánh vác trách nhiệm bao dung kẻ khác, lao lực cực nhọc lo toan bổn phận gia đình xã hội nhưng không đòi hỏi báo đáp.",
      "PĐ": "Nhận trọn âm đức phúc ấm tổ tông độ trì độ mạng, gia đạo ấm hiếu hạnh từ trên xuống dưới một lòng đoàn kết bảo bọc lẫn nhau hiển vinh dòng họ.",
      "TM": "Tâm tính bất an hoảng hốt bộc phát mầm bệnh tâm tạng nghẽn mạch nhồi máu động mạch chủ đột quỵ thương tâm vong mạng bất ngờ khốc hại.",
      "LS": "Tính tình hào sảng phóng khoáng dễ sa ngã vào thú lạc xa hoa phù phiếm, hao tán của cải tiền tài vì cả tin dung túng kẻ xấu lừa gạt hại đời.",
      "NQ": "Tâm can bất định dễ bị ma quỷ u ám dụ dỗ sa chân vào mưu mô hiểm ác của kẻ tiểu nhân hoành hành phá tán sản nghiệp gia đạo điêu đứng."
    }
  },
  14: {
    index: 14,
    name: "Vượng Điền",
    shortName: "Điền",
    description: "Tích trữ tậu mua đất đai nhà cửa bất động sản phồn vinh điền sản vững bền gia nghiệp hưng thịnh.",
    interpretations: {
      "SK": "Đại cát đại lợi! Điền sản đất đai mênh mông bát ngát tích lộc hoàng kim, của cải hưng thịnh phát triển dồi dào vạn gia tài hưng thịnh rực rỡ.",
      "PV": "Mua may bán đắt có duyên tích tụ điền thố, gia cơ chỉ tăng thêm vững vàng theo năm tháng làm ăn hưng vượng bình an vô ách.",
      "TY": "Thuận lợi phi thường trong khai thác thầu xây bất động sản công trình lớn, có duyên cải tạo trạch đất đắc địa đem lại tài lộc đại lợi.",
      "HH": "Lâm cảnh tranh chấp dính líu đất cát thổ trạch đau đầu rắc rối mệt mỏi nhưng cuối cùng nếu kiên trì vẫn giữ được gia sản bình an.",
      "PĐ": "Mộ phần trạch âm tụ khí kết huyệt phò trợ, được thừa kế điền sản rất lớn từ tổ tiên tiên tổ để lại dựng xây sự nghiệp lẫy lừng hưng gia.",
      "TM": "Đất cát phạm kỵ long mạch đứt gãy sụt lún, dễ bị giải tỏa trắng tay mất đất cướp nhà phá sản nợ nần bủa vây dột nát thê thảm cực oán.",
      "LS": "Phù hợp khai thác mô hình dịch vụ lưu trú ẩm thực giải trí khách sạn xa hoa, nhưng dễ nảy sinh tai tiếng tình cảm phức tạp ám muội tại gia trạch.",
      "NQ": "Nhà đất ẩm trạch mang nhiều âm oán oán khí quấy nhiễu quấy phá u ám, tranh chấp gia tộc bùng phát chia rẽ thất thoát đất đai oan khuất nhục nhã."
    }
  },
  15: {
    index: 15,
    name: "Khóc Khấp",
    shortName: "Khốc",
    description: "Nhân sinh dột ái biến thiên lên voi xuống chó cuộc đời đầy rẫy nước mắt u buồn bi thương khốn khổ tủi hờn.",
    interpretations: {
      "SK": "Cuộc đời ví như thân trâu ngựa kéo chuông lốc cốc vất vả dạt dào bôn ba gánh vác việc chung, gặt hái danh tiếng vang dội muôn nơi nhưng thâm tâm muôn vàn áp lực u trầm cô đơn mệt mỏi.",
      "PV": "Nhân sinh thấm đẫm cay đắng bi oán đau khổ buồn chán uất ức suốt cuộc đời, ý chí bạc nhược thoái lui sợ sệt hèn nhát lo âu cùng cực hễ thấy khó khăn gục ngã thối chí bàn lùi vô dụng dột nát.",
      "TY": "Đắc số hy sinh dâng hiến vĩ đại, vì lợi ích công cuộc lo toan bồi đắp hạnh phúc cho bá tánh tha nhân mà không màng bản thân cam chịu lao tâm khổ tứ dốc kiệt mồ hôi nước mắt hao tổn tâm can.",
      "HH": "Tâm can u trầm sầu muộn tích tụ buồn bã sầu não oán thán nhân sinh bạc bẽo khóc lóc thở ngắn thở dài cô độc mệt nhọc.",
      "PĐ": "Gia đạo xào xáo bất hòa, bản mệnh vô cùng vất vả buồn đau khổ tâm can xoay quanh rắc rối gia đình dòng họ, gánh chịu tai tiếng đố kỵ ghen ghét khó lòng thừa kế thụ hưởng sản nghiệp của cha mẹ tiên tổ bình yên.",
      "TM": "Đại họa tang thương rơi đầu tích tụ liên miên! Trong gia đạo dễ gánh chịu tang tóc triền miên nhiều người thân qua đời uất ức, bệnh tật hiểm nghèo quái ác hoành hành tàn phế đau thương yểu mệnh vong thân thảm thương cực oán.",
      "LS": "Hao tài tốn của nghiêm trọng thất thoát sạch sành sanh phá sản sa sút, con đường học vấn thi cử trắc trở đứt gánh nửa chừng dở dang vô vọng chịu cảnh cô đơn độc bước hiu quạnh lận đận nợ nần không lối thoát.",
      "NQ": "Tử khí rợp nhà! Gia quy gánh chịu tai họa trùng tang chết trẻ thảm khốc thình lình đột tử bất ngờ oan khuất u minh ma quỷ vây hãm u tối xót thương."
    }
  },
  16: {
    index: 16,
    name: "Cô Quả",
    shortName: "Quả",
    description: "Canh cô Mậu quả hiu quạnh đơn độc độc hành, nam Canh ế vợ nữ Mậu ế chồng sầu oán độc thọ cô quạnh hẻo lánh đời.",
    interpretations: {
      "SK": "Hồng phúc sinh khí xoa dịu cát tường phước khí dạt dào, giúp giảm thiểu tối đa sự cô quạnh hiu quạnh lạnh lùng nâng đỡ nhân duyên hưng vượng cát ái.",
      "PV": "Tính tạng quái gở lập dị thu mình lầm lũi cô độc lủi thủi một mình xa lánh thế tục trốn tránh thế gian không thích giao lưu kết nối bè bạn gia đình u uất tột độ.",
      "TY": "Cuộc sống tạm bợ trôi nổi bấp bênh nay đây mai đó tha hương lang bạt sương gió, chịu cảnh nhà thuê mướn rách nát bần hàn trôi dạt khốn khổ.",
      "HH": "Mệnh vận héo úa đơn độc heo hút độc hành suốt đời chịu kiếp đơn côi hẻo lánh cô đơn không người kề cận chia sẻ đắng cay tột bực.",
      "PĐ": "Độc hành phú quý cô đơn sắt đá! Bản mệnh ôm khối tài sản của cải tiền tài khổng lồ tích lũy dư dả giàu sang nhưng cuộc sống cực kỳ quạnh quẽ lạnh lùng xa cách không một người ruột thịt tri kỷ kề cận cảm thông tháp cùng.",
      "TM": "Bi thảm cô độc đến lúc nhắm mắt xuôi tay chết hoang lạnh không một bóng dáng người thân tiễn đưa hương khói tiễn biệt đưa tang hiu quạnh xác xơ lạnh lẽo.",
      "LS": "Thân phận thấp hèn rẻ rúng dễ sa chân lỡ bước rơi vào vũng lầy lăng nhăng mại dâm làm gái điếm bán thân nuôi thân nhơ nhốc nhếch nhác xấu hổ tồi tệ.",
      "NQ": "Mệnh bạc tha phương cầu thực làm lụng vất vả kiếm ăn rách nát tủi cực tha hương đất khách quê người, biệt tích biệt xứ không mờ vết tích u tối bơ vơ nghèo khổ cùng cực."
    }
  },
  17: {
    index: 17,
    name: "Vinh Phú",
    shortName: "Phú",
    description: "Cuộc đời hiển đạt vinh hiển bách phát phú quý của cải đầy kho vạn sự hanh thông cát lành hưng vinh.",
    interpretations: {
      "SK": "Khí vận vô cùng hăng say phú quý tự nhiên bộc phát phát huy năng lực bản năng tài hoa vô song làm ăn hưng thịnh rực rỡ tiền tài ùn ùn đổ về phát đạt vang dội.",
      "PV": "Đắc số ngậm thìa vàng dạt dào lộc khí kế thừa sản nghiệp khổng lồ tài sản đồ sộ cha mẹ tổ tông tích lũy vững chãi hiển vinh dư dả bệ vệ.",
      "TY": "Lộ trình thăng vinh rộng mở thong dong luôn được quý nhân thần tài sát cánh phò tá giúp đỡ đắc lực vươn tầm giàu sang bậc nhất đỉnh cao cát lành.",
      "HH": "Trải qua gian lao khổ ải thuở đầu chật vật vất vả đắng cay bươn chải nếm mật nằm gai rồi sau này nỗ lực bồi tụ tích đức mới vươn lên thành đạt hưng thịnh hiển đạt phú hưng.",
      "PĐ": "Mộ phần trạch âm đắc mạch phò trợ đắc lực hiển linh độ trì ban phát lộc tài phong phú hanh thông lớn về tiền tài tiền bạc hưng thịnh.",
      "TM": "Tài lộ hư ảo bong bóng thình lình nổ tung, làm rải bao nhiêu của cải của nả tiền tài vác sạch ra đi tiêu tán bạt nhược phá sản tay trắng tay tột bực tiêu biến sạch.",
      "LS": "Kiếm tiền cực dễ dào dạt lộc tài nhưng bản mệnh không giữ lộc mà dấn thân nướng sạch tiền của vào ăn chơi hưởng lạc sa đọa trác táng bừa bãi hoang phí bất chính tư tà.",
      "NQ": "Dễ vướng dính líu pháp luật bắt bớ trừng trị hình pháp nghiêm khắc do dột tham làm ăn mờ ám phi pháp phi nghĩa lén lút tài chính tiền của tranh đoạt nhơ danh tù tội uất uất."
    }
  },
  18: {
    index: 18,
    name: "Thiếu Vong",
    shortName: "Vong",
    description: "Bản mệnh yếu ớt yểu mạng yểu thọ vong thân sớm, tai họa bất ngờ sinh mạng mỏng manh.",
    interpretations: {
      "SK": "Hồng đức phước ấm dạt dào cải đổi tử sinh, bản mệnh đắc thọ mạng bền bỉ tai qua nạn khỏi dẹp tan tà u ám của sát thọ.",
      "PV": "Sức khỏe mỏng manh yếu đuối hay ốm đau bệnh tật vặt rình rập, đoạt nguyên khí sinh lực héo úa gầy gò cực nhọc.",
      "TY": "Tai ách hiểm nghèo phát sinh đều gặp thầy gặp thuốc phước cứu giải trừ cực kỳ linh diệu trường thọ an an.",
      "HH": "Sống trong lao tâm khổ tứ cực nhọc bươn chải phục vụ kẻ khác đến hao kiệt tủy sinh thọ mạng suy tổn chóng tàn dột.",
      "PĐ": "Mộ phần gia tộc âm oán phạm kỵ, tổ tiên oán giận vong linh không che chở dung dưỡng nổi khiến mạng vận gia đạo suy đồi hao tổn nhân đinh đau lòng.",
      "TM": "Đại họa vong mạng thảm khốc! Tai nạn bất ngờ đổ máu gãy xương đứt mạch máu não đột tử vong thân tức khắc không đường cứu chữa cực oan.",
      "LS": "Thói hư tật xấu tệ nạn ăn chơi quá độ bòn rút cạn kiệt nguyên khí gây bệnh hiểm âm trắc tạng phế yểu thọ tử vong thê thảm cực oán.",
      "NQ": "Vướng bùa bả oán hồn tà quỷ hành hại mê loạn bế tắc tâm thần, ách vận kề rập phá nát tài mạng dính líu tai nạn tử thương dột oán tột đỉnh nhục."
    }
  },
  19: {
    index: 19,
    name: "Xương Dâm",
    shortName: "Dâm",
    description: "Tâm tính phóng túng dâm tà trác táng mê đắm tửu sắc tệ nạn hại thân tốn hao đức hạnh gia đạo lụy lạc bại hoại dâm ô.",
    interpretations: {
      "SK": "Cát tường phong nhã hào sảng, tuy bản tính đa tình lãng mạn nghệ sĩ phiêu lãng nhưng biết kiềm chế giữ cốt cách đoan chính thanh danh không sa ngã.",
      "PV": "Tính tì hoan lạc ham thích thụ hưởng lăng nhăng ái tình phi đạo đức kín kẽ lén lút khó chừa, dễ dính tai tiếng gièm pha nhẹ.",
      "TY": "Đắc số phong lưu đa tài nghệ đào hoa rực rỡ thu hút tha nhân, cuộc sống muôn vẻ hạnh thông dạt dào tình cảm ấm áp tươi vui.",
      "HH": "Ham thú vui chơi bạt mạng hại thân vác nợ ngút trời oán nghiệp nợ nần bài bạc nợ nần bủa vây cùng cực khốn đốn dột lạc ấm no lười lao động trơ tráo.",
      "PĐ": "Đại cát đại cát! Nhờ phúc báu diên niên kìm hãm triệt để sát ý Xương Dâm mị hoạt khiến bản mệnh phục thiện thức tỉnh giữ cốt cách trong sạch đoan trang giải trừ toàn bộ tai ách dâm tà tiêu tan u sầu.",
      "TM": "Tật bộc đoạt mạng tàn khốc thảm tử do dính chịu các chứng bệnh viêm nhiễm lây lan bại liệt qua đường tình dục mệ dâm nghiện ngập rượu chè bài bạc nát thận suy tỳ tụ máu suy kiệt tàn phế vong mạng.",
      "LS": "Đốn mạt tột độ trác táng lụy lạc sa đọa hành thân dâm ô tột bực sinh bệnh viêm nhiễm tạng thận bộ phận sinh dục thối rũa tàn nhẫn suy tàn.",
      "NQ": "Ách vận tai ương truy đuổi khốc liệt vì bài bạc đỏ đen nghiện ngập dâm ô tà loạn bộc phát các chứng tật bệnh sinh dục đoạt mạng thảm thương tàn tệ tủi nhục bần bần hàn."
    }
  },
  20: {
    index: 20,
    name: "Vượng Thân",
    shortName: "Thân",
    description: "Sinh lực dồi dào tráng kiện dũng cảm can trường dám nghĩ dám làm lập nên đại nghiệp.",
    interpretations: {
      "SK": "Thân thể can trường tráng kiện khỏe mạnh sung mãn tinh lực phi phàm, ý chí quật cường kiên định dám nghĩ dám làm đạp bằng hiểm nguy mưu đại nghiệp lớn vượt bực thắng lợi.",
      "PV": "Cơ thể dẫu dồi dào sinh lực tráng kiện khỏe mạnh nhưng bản tính nhu nhược lười biếng ỷ lại thụ động thiếu năng nổ chí thú tiến thủ sống bám víu đùn đẩy trách nhiệm hèn hạ.",
      "TY": "Ý chí dũng mãnh nghĩa khí quên mình cống hiến quên thân mình tận tụy hết mình vì công việc, có biệt tài ăn nói quyến rũ lôi cuốn tài năng đàm phán thuyết phục hùng biện phi phàm lừng lẫy.",
      "HH": "Sống trọn vẹn hào hiệp đại nghĩa trượng phu, luôn sẵn sàng xả thân phò nguy cứu khốn nâng đỡ cứu mạng giúp đỡ tha nhân bất chấp tống hao gian lao tốn kém mệt mỏi.",
      "PĐ": "Ngập tràn hồng ân thừa hưởng tài sản gia nghiệp đồ sộ hưng thịnh vững chắc từ cha ông tổ tông bồi tụ để lại vinh hoa hưng vinh dòng họ.",
      "TM": "Hiểm họa rập rình thình lình ập xuống, bản mệnh gánh chịu tai nạn bất ngờ kinh hoàng đẫm máu tàn phế tổn hại cốt tủy mạng vong bất đắc kỳ tử cực sầu tủi.",
      "LS": "Quảng giao tài năng kết nối xã hội rực rỡ muôn phương, bản tính tài hoa phóng khoáng hào sảng biết thưởng thức phong vị lạc thú cuộc sống đỉnh cao.",
      "NQ": "Hồ đồ vô định u tối dốt nát, tư duy dột lơ là vụng về nông cạn xui xẻo dễ bị kẻ xấu ganh ghét gièm pha hãm hại triệt hạ uy tín đẩy bản thân dính líu pháp lý tù đày ngục tối nhục nhã bế tắc."
    }
  },
  21: {
    index: 21,
    name: "Hoang Lạc",
    shortName: "Hoan",
    description: "Ham mê vui chơi thích hội họp đông người hoang phí thời gian của cải vào những cuộc vui hoang lạc buông thả lãng phí tước thọ.",
    interpretations: {
      "SK": "Tính cách năng nổ cởi mở phóng khoáng ưa thích tụ tập đàn đúm đông vui tiệc tùng hội họp nhảy múa hoang sương nhộn nhịp vui vẻ hoan hỉ.",
      "PV": "Tâm tính vui vẻ hài hước yêu đời lạc quan vô tư vô ưu hớn hở cả ngày đem lại nụ cười sảng khoái năng lượng tích cực muôn phương.",
      "TY": "Trái tim hiền hậu hiệp nghĩa sẵn lòng xả thân bao dung giúp đỡ cứu trợ tha nhân cứu khổ giúp ích cuộc đời tận tụy không tiếc mồ hôi công sức tài vật.",
      "HH": "Bản tính dại dột tin bạn mù quáng chịu khổ chịu nạn chịu họa lây luống vùi dập đau khổ điêu đứng trầm trôi phá sản gánh nợ vì thói hại của bạn xấu bè lũ.",
      "PĐ": "Sống nhân ái bác ái dạt dào tình cảm, mưu cầu lợi ích chung lo toan chăm lo hết lòng phụng sự chia sẻ tình thương ấm áp giúp đỡ vạn người hạnh phúc thịnh hưng.",
      "TM": "Mối quan hệ giao tiếp xã hội hỗn tạp xui xẻo đưa đẩy rẽ hướng lôi kéo vướng mắc bệnh tật tai ương lây nhiễm hiểm ác bất hòa chia rẽ tan nát gia quy.",
      "LS": "Sát tinh mị hoạt mê đắm chìm sâu sa lầy tột bực vào tệ nạn đỏ đen cờ bạc bài bạc tiệc tùng rượu chè hoang say trụy lạc gớm ghiếc tàn tạ tâm tủy sản nghiệp cùng cực.",
      "NQ": "U mê dột nát nhẹ dạ cả tin không phân biệt được người tốt kẻ xấu dễ bị lợi dụng bòn rút cấu xé của cải, chịu hãm hại đố kỵ tranh đoạt đấu đá hạ bệ ê chề mất sạch lòng tin oán hận u uất."
    }
  },
  22: {
    index: 22,
    name: "Tuyệt Bại",
    shortName: "Bại",
    description: "Phá sản sạt nghiệp bại lụi hoàn toàn, xui xẻo liên miên vạn sự đổ sập sụt lún không lối thoát cùng cực đen tối.",
    interpretations: {
      "SK": "Thần may mắn giải trừ xoa dịu giúp bản mệnh phần nào giải tỏa nguôi ngoai bớt nỗi buồn tủi cô đơn hẻo lánh độc côi của số kiếp cô quả tủi sầu.",
      "PV": "Tối tăm hung hiểm bần hàn tột cùng gõ cửa rên rỉ, mệnh kiếp nghèo hèn đói rách tủi nhục đeo bám suốt đời đen quẩn quanh quẩn không ngóc đầu lên nổi cam chịu bế tắc lầm than khốn cùng thương tâm.",
      "TY": "Cát tường đại hồng phúc cứu xét xoa dịu ách vương bại lụi, đắc kỳ tài giúp giảm thiệt hại tối đa cứu vớt cứu giúp cứu nghèo vượt bực vươn lên thành phú ông giàu có tước lộc hưng hiển đại cát.",
      "HH": "Suốt đời lao tâm khổ tứ kiệt quệ mệt nhọc vì kế sinh nhai bươn bả xuôi ngược nhưng không nên người, bất tài bạc nhược thiếu năng lực dốt nát trong tay không một đồng xu dính túi nghèo kiệt quệ rách nát tổn thọ u sầu.",
      "PĐ": "Gia đạo oán khúc oán nghiệp dâng tràn tiên tổ âm hồn không còn dung túng che chở nổi buông trôi vận mệnh rách nát dòng họ rữa nát tuyệt đường cứu trợ khiến gia đạo rế rách tan nát ly tán đau lòng tuyệt vinh.",
      "TM": "Tuyệt vọng cùng cực không tiền của dư dả sạt nghiệp tay trắng héo úa cả đời đâm đầu nỗ lực làm việc gì cũng sập đổ thất bại đen tối không nên ngóc đầu lên được mưu lụi bại.",
      "LS": "Cuộc sống buông thả trôi dạt tệ nạn chơi bời bài bạc nợ nần bủa vây phá sản cùng quẫn dẫn đến kết cục cái chết thảm vong mạng vì cờ bạc rượu chè tàn khốc thảm thương tủi bại.",
      "NQ": "Suy bại vỡ nợ túng quẫn trộm cắp phạm pháp dột nát vừa mất mát sạch bách toàn bộ tiền của điền sản vừa lâm vòng lao lý tù tội giam cầm giam giữ rũ xương xích xiềng trong tù ngục khốn bần tột đỉnh nhục."
    }
  },
  23: {
    index: 23,
    name: "Thịnh Vượng",
    shortName: "Vượng",
    description: "Nhân đinh thịnh đạt đại phát tài vinh quang rực rỡ cát tường của cải dồi dào vạn sự đại cát phồn vinh bền bỉ nghiệp nghiệp hưng hiển.",
    interpretations: {
      "SK": "Vận khí cát tường rực cháy đỉnh cao, số giàu sang phú quý tiền bạc của nả điền sản ruộng vườn bao la trùng điệp sung túc muôn đời tôn hiển bệ vệ hiển đạt đại sướng đại tài.",
      "PV": "Bồi tụ dồi dào tậu của của cải báu hưng hiển sinh cơ truyền kiếp dạt dào đắc số giàu sang vững chãi của ăn của để dồi dào truyền từ đời này sang đời khác dư dả muôn muôn đời cát khí thịnh trị.",
      "TY": "Đường hoạn lộ hanh thông công việc kinh tài vô cùng thuận lợi đắc tôn hiển hồng ân quý nhân thần tài nâng bước chở che phù trợ vượt bực hiển đạt giàu có hiển vinh cát lành.",
      "HH": "Gia cảnh dồi dào của cải sung túc tiền nong thăng hoa rực rỡ nhưng số kiếp bản mệnh vất vả bon chen bươn chải lao lực khổ cực không thong thả tự tại thưởng thọ thụ hưởng cát an.",
      "PĐ": "Truyền thừa hưng thịnh gia phong vững chắc thừa hưởng trọn vẹn gia sản điền sản bất động sản cực lớn do cha mẹ dòng họ tiên tổ hiển hách để lại thăng vinh hiển đạt nối nghiệp tổ tông rực rỡ.",
      "TM": "Tài lộ sóng gió bất ngờ ập xuống triệt hại bất ngờ dù kiếm được rổ rổ tiền để mở mang làm ăn quy mô lớn nhưng bất thình lình biến cố cướp sạch mất mát hao hụt rủi ro dẫn tới phá sản đắng cay tột cùng ê chề sầu.",
      "LS": "Đắc số lộc trời thọ hưởng ăn ngon mặc đẹp đỉnh cao, bản tính tài hoa phóng khoáng thỏa thích vui chơi thụ lạc ẩm thực phong sương hưởng lạc cuộc sống an nhàn thong thả.",
      "NQ": "Dễ vướng dính líu pháp lý kiện tụng tai tiếng nghiêm trọng bắt bớ ngục tù do lòng tham lam danh vọng lén lút bất chính làm ăn sai trái hao tốn tài sản dòng tiền lụi tàn ê chề tù ngục cực kỳ u buồn hận."
    }
  }
};

export function beautifyPhucDucText(text: string): string {
  if (!text) return text;

  let out = text.trim();

  // Fix English typo in line 28 or database
  out = out.replace(/\bmany âm lộc báu\b/g, "nhiều phần âm lộc báu");

  // Specific replacements for long unpunctuated sentences to make them highly readable with commas
  const longReplacements: Array<[string, string]> = [
    [
      "Nhân đinh thịnh đạt đại phát tài vinh quang rực rỡ cát tường của cải dồi dào vạn sự đại cát phồn vinh bền bỉ nghiệp nghiệp hưng hiển.",
      "Nhân đinh thịnh đạt, đại phát tài, vinh quang rực rỡ, cát tường như ý, của cải dồi dào, vạn sự đại cát, phồn vinh bền bỉ, sự nghiệp hưng hiển."
    ],
    [
      "Vận khí cát tường rực cháy đỉnh cao, số giàu sang phú quý tiền bạc của nả điền sản ruộng vườn bao la trùng điệp sung túc muôn đời tôn hiển bệ vệ hiển đạt đại sướng đại tài.",
      "Vận khí cát tường rực cháy đỉnh cao. Bản mệnh có số giàu sang phú quý; tiền bạc, của nả và điền sản ruộng vườn bao la trùng điệp; sung túc muôn đời, tôn hiển bệ vệ, hiển đạt đại sướng, đại tài."
    ],
    [
      "Bồi tụ dồi dào tậu của của cải báu hưng hiển sinh cơ truyền kiếp dạt dào đắc số giàu sang vững chãi của ăn của để dồi dào truyền từ đời này sang đời khác dư dả muôn muôn đời cát khí thịnh trị.",
      "Gia nghiệp bồi tụ dồi dào, tậu được nhiều của cải trân báu hưng hiển, sinh cơ truyền kiếp dạt dào. Đắc được số giàu sang vững chãi, của ăn của để dồi dào, truyền từ đời này sang đời khác, dư dả muôn đời, cát khí thịnh trị lâu bền."
    ],
    [
      "Đường hoạn lộ hanh thông công việc kinh tài vô cùng thuận lợi đắc tôn hiển hồng ân quý nhân thần tài nâng bước chở che phù trợ vượt bực hiển đạt giàu có hiển vinh cát lành.",
      "Đường hoạn lộ vô cùng hanh thông, công việc kinh tài hanh thông thuận lợi. Số đắc tôn hiển hồng ân, được quý nhân và thần tài nâng bước chở che, được phù trợ vượt bậc để hiển đạt giàu có, hiển vinh cát lành."
    ],
    [
      "Gia cảnh dồi dào của cải sung túc tiền nong thăng hoa rực rỡ nhưng số kiếp bản mệnh vất vả bon chen bươn chải lao lực khổ cực không thong thả tự tại thưởng thọ thụ hưởng cát an.",
      "Gia cảnh dồi dào, của cải sung túc, tiền nong thăng hoa rực rỡ. Tuy gia đạo giàu có, nhưng bản mệnh số phải vất vả bon chen, bươn chải lao lực cực nhọc, không được thong thả tự tại để thưởng thọ, thụ hưởng sự an lành cát tường."
    ],
    [
      "Truyền thừa hưng thịnh gia phong vững chắc thừa hưởng trọn vẹn gia sản điền sản bất động sản cực lớn do cha mẹ dòng họ tiên tổ hiển hách để lại thăng vinh hiển đạt nối nghiệp tổ tông rực rỡ.",
      "Đại cát! Truyền thừa hưng thịnh, gia phong vững chắc. Bản mệnh được thừa hưởng trọn vẹn gia sản, điền sản, và bất động sản cực lớn do cha mẹ, dòng họ, và tiên tổ hiển hách để lại, giúp thăng vinh hiển đạt, nối nghiệp tổ tông vô cùng rực rỡ."
    ],
    [
      "Tài lộ sóng gió bất ngờ ập xuống triệt hại bất ngờ dù kiếm được rổ rổ tiền để mở mang làm ăn quy mô lớn nhưng bất thình lình biến cố cướp sạch mất mát hao hụt rủi ro dẫn tới phá sản đắng cay tột cùng ê chề sầu.",
      "Tài lộ gặp sóng gió bất ngờ ập xuống triệt hại thình lình. Dù kiếm được rất nhiều tiền để mở mang làm ăn với quy mô lớn, dẫu vậy bất thình lình gặp biến cố cướp sạch, gây mất mát, hao hụt và rủi ro nặng nề, dẫn tới cảnh phá sản trắng tay, đắng cay tột cùng, ê chề sầu não."
    ],
    [
      "Dễ vướng dính líu pháp lý kiện tụng tai tiếng nghiêm trọng bắt bớ ngục tù do lòng tham lam danh vọng lén lút bất chính làm ăn sai trái hao tốn tài sản dòng tiền lụi tàn ê chề tù ngục cực kỳ u buồn hận.",
      "Dễ vướng dính líu đến pháp lý kiện tụng, gặp tai tiếng nghiêm trọng, đối mặt với nguy cơ bắt bớ ngục tù do lòng tham lam danh vọng. Việc lén lút bất chính, làm ăn sai trái dẫn đến hao tốn tài sản, dòng tiền lụi tàn, rơi vào cảnh ê chề tù ngục, cực kỳ u buồn hận oán."
    ],
    [
      "Lộc khí dồi dào bồi tụ sinh cơ bền bỉ truyền kỳ, vận mệnh đắc số có tiền của vàng bạc ăn tiêu dư dả truyền từ đời này sang đời khác bao la.",
      "Lộc khí dồi dào, bồi tụ sinh cơ bền bỉ truyền kỳ. Vận mệnh đắc số có tiền của vàng bạc, ăn tiêu dư dả truyền từ đời này sang đời khác bao la bền vững."
    ],
    [
      "Biến cố dột nát nợ nần tù tội bủa vây phá sản đắng cay tột cùng ê chề sầu.",
      "Biến cố dồn dập, nợ nần tù tội bủa vây, dẫn tới phá sản đắng cay tột cùng, ê chề sầu não."
    ],
    [
      "Phá sản sạt nghiệp bại lụi hoàn toàn, xui xẻo liên miên vạn sự đổ sập sụt lún không lối thoát cùng cực đen tối.",
      "Phá sản sạt nghiệp, bại lụi hoàn toàn. Bản mệnh gặp xui xẻo liên miên, vạn sự đổ sập, sụt lún không lối thoát, cùng cực đen tối."
    ]
  ];

  // Apply specific long phrase replacements
  for (const [target, replacement] of longReplacements) {
    if (out.includes(target)) {
      out = out.replace(target, replacement);
    }
  }

  // General formatting rules for classic adjacent terms to split with punctuation
  const wordSplits: Array<[string | RegExp, string]> = [
    [/(\bdồi dào\b) (\btậu của\b)/gi, "$1, $2"],
    [/(\bsang giàu\b) (\bphú quý\b)/gi, "$1, $2"],
    [/(\bgiàu sang\b) (\bphú quý\b)/gi, "$1, $2"],
    [/(\btiền bạc\b) (\bcủa nả\b)/gi, "$1, $2"],
    [/(\bđiền sản\b) (\bruộng vườn\b)/gi, "$1, $2"],
    [/(\bbao la\b) (\btrùng điệp\b)/gi, "$1, $2"],
    [/(\bsung túc\b) (\bmuôn đời\b)/gi, "$1, $2"],
    [/(\btôn hiển\b) (\bbệ vệ\b)/gi, "$1, $2"],
    [/(\bhiển đạt\b) (\bđại sướng\b)/gi, "$1, $2"],
    [/(\bđại sướng\b) (\bđại tài\b)/gi, "$1, $2"],
    [/(\bđại phát tài\b) (\bvinh quang rực rỡ\b)/gi, "$1, $2"],
    [/(\bvinh quang rực rỡ\b) (\bcát tường\b)/gi, "$1, $2"],
    [/(\bcát tường\b) (\bcủa cải dồi dào\b)/gi, "$1, $2"],
    [/(\bcủa cải dồi dào\b) (\bvạn sự đại cát\b)/gi, "$1, $2"],
    [/(\bvạn sự đại cát\b) (\bphồn vinh bền bỉ\b)/gi, "$1, $2"],
    [/(\bphồn vinh bền bỉ\b) (\bnghiệp nghiệp hưng hiển\b)/gi, "$1, $2"],
    [/(\bhanh thông\b) (\bcông việc\b)/gi, "$1, $2"],
    [/(\bhoạn lộ hanh thông\b) (\bcông việc\b)/gi, "$1, $2"],
    [/(\bkinh tài\b) (\bvô cùng thuận lợi\b)/gi, "$1, $2"],
    [/(\bthăng tiến chậm rãi\b) (\btrắc trở khó thăng chức\b)/gi, "$1, $2"],
    [/(\bthăng tiến chậm rãi trắc trở\b) (\bkhó thăng chức nhanh\b)/gi, "$1, $2"],
    [/(\bghì lấy số kiếp\b) (\bsuốt cuộc đời\b)/gi, "$1, $2"],
    [/(\bmưu sự cát lợi\b) (\bcon cháu sẽ được hưởng\b)/gi, "$1, $2"],
    [/(\bgiàu sang vững chãi\b) (\bcủa ăn của để\b)/gi, "$1, $2"],
    [/(\bcủa ăn của để dồi dào\b) (\btruyền từ đời này\b)/gi, "$1, $2"],
    [/(\bdư dả muôn muôn đời\b) (\bcát khí thịnh trị\b)/gi, "$1, $2"],
    [/(\btình duyên cực kỳ lận đận\b) (\bchịu số cô đơn\b)/gi, "$1, $2"],
    [/(\bchịu số cô đơn hiu quạnh\b) (\bmuộn màng hạnh phúc\b)/gi, "$1, $2"],
    [/(\bkiếm tiền tuy nhiều\b) (\bnhưng tựa như gió\b)/gi, "$1, $2"],
    [/(\băn chơi sa đọa trác táng\b) (\btư tình bất chính\b)/gi, "$1, $2"],
    [/(\btranh chấp tố tụng kiện cáo liên miên\b) (\bcuộc sống chịu nhiều thị phi\b)/gi, "$1, $2"],
    [/(\bcuộc sống chịu nhiều thị phi dèm pha sau lưng\b) (\bđeo bám gièm pha cay nghiệt\b)/gi, "$1, $2"],
    [/(\btiền bần hậu phú\b) (\bthuở đầu gian nan\b)/gi, "$1, $2"],
    [/(\bthuở đầu gian nan chịu nhiều cực khổ thiếu thốn\b) (\brồi sau này\b)/gi, "$1, $2"],
    [/(\btrạch đất oán khí âm tà ám hại\b) (\bquấy quắt nhiều ma quỷ quấy nhiễu\b)/gi, "$1, $2"],
    [/(\bquấy phá\b) (\bdễ vướng tranh chấp\b)/gi, "$1, $2"],
    [/(\bgia quy quy trạch\b) (\bthất thoát mất mát\b)/gi, "$1, $2"],
    [/(\bthành đạt hưng thịnh\b) (\bvinh quang rực rỡ\b)/gi, "$1, $2"],
    [/(\btai nạn bất ngờ kinh hoàng đẫm máu tàn phế\b) (\btổn hại cốt tủy\b)/gi, "$1, $2"],
    [/(\btàn phá kinh kiếp\b) (\bphá sản trắng tay\b)/gi, "$1, $2"],
    [/(\bchữa trị dứt hẳn\b)/gi, "chữa trị dứt hẳn."],
    [/(\bkhốn bần tột đỉnh nhục\b)/gi, "khốn bần, tột đỉnh nhục nhã."],
    [/(\bthất thoát mất mát điền sản vô cớ\b)/gi, "thất thoát mất mát điền sản vô cớ."],
    [/(\btháp để bồi tụ tích đức sâu sắc\b)/gi, "bồi tụ và tích đức sâu sắc, "],
    [/(\bđất cát điền sản bất động dạt dào trù phú thịnh trị khí\b)/gi, "đất cát, điền sản, bất động sản dạt dào, tràn đầy cát khí thịnh trị, "],
    [/(\bgia cơ chỉ có mua thêm gia tăng mẫu mực\b)/gi, "gia cơ chỉ có mua thêm và gia tăng vượt bậc, "],
    [/(\bthiếu thọ lãng phí tước thọ\b)/gi, "thiếu thọ, lãng phí thời gian và tước giảm tuổi thọ."],
    [/(\bhôn nhân dễ lôi nhau ra tòa án phán xử\b)/gi, "đời sống hôn nhân dễ chịu cảnh xáo xào, lôi nhau ra tòa án phán xử."],
    [/(\btiên tổ âm hồn không còn dung túng che chở nổi\b)/gi, "tiên tổ âm hồn không còn gánh đỡ che chở nổi, "],
    [/(\bbuông trôi vận mệnh rách nát dòng họ rữa nát\b)/gi, "buông trôi vận mệnh dòng họ rách nát, "],
    [/(\bbệnh tật đầy mình dễ mắc các chứng bệnh độc địa hiểm ác\b)/gi, "bệnh tật đầy mình, dễ mắc các chứng bệnh độc địa hiểm ác "]
  ];

  for (const [regex, replacement] of wordSplits) {
    out = out.replace(regex, replacement);
  }

  // Clear repetitive spaces, commas, etc.
  out = out.replace(/, ,/gi, ", ");
  out = out.replace(/, ,/gi, ", ");
  out = out.replace(/\s+/gi, " ");
  out = out.replace(/ ,/gi, ",");
  out = out.replace(/ \./gi, ".");
  out = out.replace(/,(\w)/gi, ", $1");

  // Format first letter as uppercase and ensure sentence has a trailing period
  const firstChar = out.charAt(0);
  if (firstChar === firstChar.toLowerCase()) {
    out = firstChar.toUpperCase() + out.slice(1);
  }
  if (!out.endsWith(".") && !out.endsWith("!") && !out.endsWith("?")) {
    out += ".";
  }

  return out;
}

/**
 * Given short names map to standard indices.
 */
export const SHORT_NAME_TO_INDEX: Record<string, number> = {
  "Phúc": 0, "Ôn": 1, "Tài": 2, "Bệnh": 3, "Tụng": 4, "Quan": 5,
  "Quý": 6, "Ải": 7, "Trang": 8, "Hưng": 9, "Pháp": 10, "Cuồng": 11,
  "Khẩu": 12, "Tâm": 13, "Điền": 14, "Khốc": 15, "Quả": 16, "Phú": 17,
  "Vong": 18, "Dâm": 19, "Thân": 20, "Hoan": 21, "Bại": 22, "Vượng": 23
};

/**
 * Returns the interpretation for a given star index and Bát Trạch star abbreviation.
 */
export function getPhucDucInterpretation(starIdx: number, batTrachKey: string): string {
  const starData = PH_INTERPRETATION_GET(starIdx);
  if (!starData) return "Không tìm thấy dữ liệu giải nghĩa cho sao này.";
  
  // Format key to match normalized forms e.g. "PĐ" vs "PD" vs "DIÊN NIÊN"
  let normKey = batTrachKey ? batTrachKey.toUpperCase().trim() : "";
  if (normKey === "PD" || normKey === "PĐ" || normKey === "DIÊN NIÊN" || normKey === "PHÚC ĐỨC") {
    normKey = "PĐ";
  }
  
  const interpretation = starData.interpretations[normKey];
  if (!interpretation) {
    return "Vui lòng chọn hoặc xoay cung hướng phù hợp để hiển thị giải nghĩa tương ứng.";
  }
  
  return beautifyPhucDucText(interpretation);
}

function PH_INTERPRETATION_GET(idx: number): PhucDucStarInterpretation | undefined {
  return PHUC_DUC_INTERPRETATIONS[idx];
}
