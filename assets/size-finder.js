/**
 * PSN Find My Size: live height/weight recommendation, unit conversion,
 * local preference memory, and one-click size selection.
 */
(function () {
  if (window.__sizeFinderInit) return;
  window.__sizeFinderInit = true;

  const lang = (document.documentElement.lang || 'en').toLowerCase();
  const column = ['en', 'fr', 'de', 'it', 'ja', 'ko', 'zh-tw', 'ru', 'es', 'th', 'vi', 'ms', 'ar', 'zh-cn'].indexOf(lang);
  const copy = {
    jacket: ["SKI JACKET", "Veste de ski", "Skijacke", "Giacca da sci", "スキージャケット", "스키 재킷", "滑雪外套", "Лыжная куртка", "Chaqueta de esquí", "แจ็กเก็ตสกี", "Áo khoác trượt tuyết", "Jaket ski", "سترة تزلج", "滑雪外套"],
    pants: ["SKI PANTS & JUMPSUIT", "Pantalon et combinaison de ski", "Skihose und Skianzug", "Pantaloni e tuta da sci", "スキーパンツ・スーツ", "스키 팬츠 및 수트", "滑雪褲及連身滑雪服", "Лыжные брюки и комбинезон", "Pantalón y mono de esquí", "กางเกงสกีและชุดวันพีซ", "Quần và đồ liền thân trượt tuyết", "Seluar dan sut ski", "سروال وبدلة تزلج", "滑雪裤及连体滑雪服"],
    base: ["BASE LAYER", "Première couche", "Baselayer", "Strato base", "ベースレイヤー", "베이스 레이어", "貼身底層衣", "Базовый слой", "Capa base", "เสื้อผ้าชั้นในกันหนาว", "Lớp trong giữ nhiệt", "Lapisan asas", "الطبقة الأساسية", "贴身底层衣"],
    glove: ["SKI GLOVES", "Gants de ski", "Skihandschuhe", "Guanti da sci", "スキーグローブ", "스키 장갑", "滑雪手套", "Лыжные перчатки", "Guantes de esquí", "ถุงมือสกี", "Găng tay trượt tuyết", "Sarung tangan ski", "قفازات تزلج", "滑雪手套"],
    jacketNote: ["For a fuller bust, broader shoulders, or thicker mid-layers, consider sizing up.", "Pour une poitrine généreuse, des épaules larges ou une couche intermédiaire épaisse, envisagez la taille au-dessus.", "Bei größerer Oberweite, breiten Schultern oder dicken Zwischenschichten empfiehlt sich eventuell eine Größe mehr.", "Se hai un busto generoso, spalle larghe o indossi strati intermedi spessi, valuta una taglia in più.", "バストや肩幅にゆとりが欲しい方、厚手の中間着を着る方は、ワンサイズ上もご検討ください。", "가슴둘레가 크거나 어깨가 넓은 분, 두꺼운 중간 레이어를 입는 분은 한 사이즈 크게 선택해 보세요.", "胸圍較豐滿、肩膀較寬或穿較厚中層衣時，可考慮選大一碼。", "При пышной груди, широких плечах или плотном среднем слое стоит рассмотреть размер побольше.", "Si tienes más pecho, hombros anchos o llevas capas gruesas, considera una talla más.", "หากหน้าอกใหญ่ ไหล่กว้าง หรือใส่เสื้อชั้นกลางหนา ลองเพิ่มหนึ่งไซซ์", "Nếu vòng ngực lớn, vai rộng hoặc mặc lớp giữa dày, hãy cân nhắc tăng một cỡ.", "Untuk dada lebih penuh, bahu lebih lebar atau lapisan tebal, pertimbangkan satu saiz lebih besar.", "للصدر الممتلئ أو الكتفين العريضين أو الطبقات السميكة، فكّري في مقاس أكبر.", "胸围较丰满、肩膀较宽或穿较厚中层衣时，可考虑选大一码。"],
    pantsNote: ["For fuller hips or thighs, consider sizing up for added comfort and mobility.", "Si vous avez les hanches ou les cuisses généreuses, envisagez la taille au-dessus pour plus de confort et de liberté de mouvement.", "Bei kräftigeren Hüften oder Oberschenkeln kann eine Größe mehr bequemer sein und mehr Bewegungsfreiheit bieten.", "Per fianchi o cosce più pieni, valuta una taglia in più per maggiore comfort e libertà di movimento.", "ヒップや太ももにゆとりが欲しい方は、動きやすいようにワンサイズ上もご検討ください。", "엉덩이나 허벅지에 여유가 필요하면 활동성과 편안함을 위해 한 사이즈 크게 선택해 보세요.", "臀部或大腿較豐滿時，可考慮選大一碼，活動更舒適自如。", "При объёмных бёдрах для комфорта и свободы движений попробуйте размер побольше.", "Para caderas o muslos más anchos, considera una talla más para moverte con comodidad.", "หากสะโพกหรือต้นขาใหญ่ ลองเพิ่มหนึ่งไซซ์เพื่อให้เคลื่อนไหวสบาย", "Nếu hông hoặc đùi đầy đặn, cân nhắc tăng một cỡ để dễ vận động.", "Untuk pinggul atau paha lebih penuh, pertimbangkan saiz lebih besar agar selesa bergerak.", "للوركين أو الفخذين الممتلئين، فكّري في مقاس أكبر لراحة الحركة.", "臀部或大腿较丰满时，可考虑选大一码，活动更舒适自如。"],
    baseNote: ["Base layers are designed for a sculpted fit. Check chest and shoulder measurements in the Size Guide if you prefer extra ease.", "La première couche est près du corps. Pour plus d’aisance, vérifiez le tour de poitrine et la carrure dans le guide des tailles.", "Baselayer liegen eng an. Für mehr Spielraum prüfen Sie Brust- und Schultermaße in der Größentabelle.", "Lo strato base è aderente. Per una vestibilità più comoda, controlla busto e spalle nella guida alle taglie.", "ベースレイヤーは体に沿う設計です。ゆとりが欲しい方はサイズガイドの胸囲と肩幅をご確認ください。", "베이스 레이어는 몸에 밀착됩니다. 여유 있는 핏을 원하면 사이즈 가이드에서 가슴둘레와 어깨너비를 확인하세요.", "底層衣採貼身剪裁。如偏好寬鬆感，請參閱尺寸指南中的胸圍及肩寬。", "Базовый слой плотно облегает тело. Для более свободной посадки сверьте обхват груди и ширину плеч с таблицей размеров.", "La capa base es ceñida. Para más holgura, comprueba pecho y hombros en la guía de tallas.", "ชั้นในออกแบบให้แนบตัว หากชอบหลวม โปรดดูรอบอกและไหล่ในตารางไซซ์", "Lớp trong ôm dáng. Nếu thích rộng hơn, xem số đo ngực và vai trong hướng dẫn chọn cỡ.", "Lapisan asas direka rapat. Semak dada dan bahu dalam panduan saiz jika mahukan kelonggaran.", "الطبقة الأساسية ضيّقة. لقصّة أوسع راجعي الصدر والكتفين في دليل المقاسات.", "底层衣采贴身剪裁。如偏好宽松感，请参阅尺码指南中的胸围及肩宽。"],
    gloveNote: ["Glove fit varies with hand proportions. For the best fit, also verify palm circumference and hand length in the Size Guide.", "La coupe dépend des proportions de la main. Vérifiez aussi le tour de paume et la longueur de la main dans le guide des tailles.", "Die Passform hängt von der Handform ab. Prüfen Sie auch Handumfang und Handlänge in der Größentabelle.", "La vestibilità dipende dalle proporzioni della mano. Verifica anche circonferenza del palmo e lunghezza della mano nella guida.", "手の形によってフィット感が異なるため、サイズガイドで手囲いと手長もご確認ください。", "손 모양에 따라 착용감이 달라집니다. 사이즈 가이드에서 손바닥 둘레와 손 길이도 확인하세요.", "手套的貼合度因手形而異。請同時對照尺寸指南中的掌圍及手長。", "Посадка зависит от пропорций кисти. Сверьте обхват ладони и длину кисти с таблицей размеров.", "El ajuste depende de la forma de la mano. Comprueba también el contorno de la palma y la longitud de la mano en la guía de tallas.", "ถุงมือขึ้นอยู่กับรูปมือ ตรวจสอบรอบฝ่ามือและความยาวมือในตารางไซซ์ด้วย", "Độ vừa tùy hình dáng bàn tay. Xem thêm chu vi lòng bàn tay và chiều dài tay trong hướng dẫn chọn cỡ.", "Kesesuaian bergantung pada bentuk tangan. Semak lilitan tapak tangan dan panjang tangan dalam panduan saiz.", "يختلف المقاس حسب شكل اليد. راجعي محيط الكف وطول اليد في دليل المقاسات.", "手套的贴合度因手形而异。请同时对照尺码指南中的掌围及手长。"],
    error: ["Size recommendations could not be loaded. Please close this popup and view the Size Guide.", "Impossible de charger la recommandation. Fermez cette fenêtre et consultez le guide des tailles.", "Größenempfehlung nicht verfügbar. Schließen Sie dieses Fenster und öffnen Sie die Größentabelle.", "Consiglio sulla taglia non disponibile. Chiudi la finestra e consulta la guida alle taglie.", "おすすめサイズを表示できません。この画面を閉じてサイズガイドをご覧ください。", "추천 사이즈를 표시할 수 없습니다. 창을 닫고 사이즈 가이드를 확인하세요.", "暫時無法載入尺寸建議。請關閉此視窗並查看尺寸指南。", "Рекомендация недоступна. Закройте это окно и откройте таблицу размеров.", "No se han podido cargar las recomendaciones. Cierra esta ventana y consulta la guía de tallas.", "โหลดคำแนะนำไม่ได้ โปรดปิดหน้าต่างนี้แล้วดูตารางไซซ์", "Không tải được gợi ý. Vui lòng đóng cửa sổ và xem hướng dẫn chọn cỡ.", "Cadangan tidak dapat dimuatkan. Tutup tetingkap ini dan lihat panduan saiz.", "تعذّر تحميل المقاسات المقترحة. أغلقي النافذة وراجعي دليل المقاسات.", "暂时无法加载尺码建议。请关闭此窗口并查看尺码指南。"],
    sold: ["@ — SOLD OUT", "@ — Épuisé", "@ — Ausverkauft", "@ — Esaurito", "@ — 在庫切れ", "@ — 품절", "@ — 已售罄", "@ — Нет в наличии", "@ — Agotado", "@ — สินค้าหมด", "@ — Hết hàng", "@ — Habis dijual", "@ — نفد المخزون", "@ — 已售罄"],
    select: ["SELECT @", "Choisir @", "@ auswählen", "Seleziona @", "@を選択", "@ 선택", "選擇 @", "Выбрать @", "Elegir @", "เลือก @", "Chọn @", "Pilih @", "اختاري @", "选择 @"],
    selectSize: ["SELECT SIZE @", "Choisir la taille @", "Größe @ auswählen", "Seleziona la taglia @", "サイズ@を選択", "@ 사이즈 선택", "選擇尺寸 @", "Выбрать размер @", "Elegir talla @", "เลือกไซซ์ @", "Chọn cỡ @", "Pilih saiz @", "اختاري مقاس @", "选择尺码 @"],
    recommended: ["RECOMMENDED SIZE", "Taille conseillée", "Empfohlene Größe", "Taglia consigliata", "おすすめサイズ", "추천 사이즈", "建議尺寸", "Рекомендуемый размер", "Talla recomendada", "ไซซ์แนะนำ", "Cỡ đề xuất", "Saiz disyorkan", "المقاس المقترح", "建议尺码"],
    feet: ["Feet", "Pieds", "Fuß", "Piedi", "フィート", "피트", "英尺", "Футы", "Pies", "ฟุต", "Feet", "Kaki", "قدم", "英尺"],
    inches: ["Inches", "Pouces", "Zoll", "Pollici", "インチ", "인치", "英吋", "Дюймы", "Pulgadas", "นิ้ว", "Inch", "Inci", "بوصة", "英寸"],
    metric: ["Please enter a height between 130 and 200 cm and a weight between 30 and 120 kg.", "Indiquez une stature de 130 à 200 cm et un poids de 30 à 120 kg.", "Bitte 130–200 cm Körpergröße und 30–120 kg Gewicht eingeben.", "Inserisci un’altezza di 130–200 cm e un peso di 30–120 kg.", "身長130〜200 cm、体重30〜120 kgの範囲で入力してください。", "키 130~200cm, 체중 30~120kg 범위로 입력하세요.", "請輸入 130–200 cm 的身高及 30–120 kg 的體重。", "Укажите рост от 130 до 200 см и вес от 30 до 120 кг.", "Introduce una estatura de 130 a 200 cm y un peso de 30 a 120 kg.", "กรอกส่วนสูง 130–200 ซม. และน้ำหนัก 30–120 กก.", "Nhập chiều cao 130–200 cm và cân nặng 30–120 kg.", "Masukkan ketinggian 130–200 cm dan berat 30–120 kg.", "أدخلي طولًا بين 130 و200 سم ووزنًا بين 30 و120 كغ.", "请输入 130–200 cm 的身高及 30–120 kg 的体重。"],
    imperial: ["Please enter a height between 4'3\" and 6'7\" and a weight between 66 and 265 lbs.", "Indiquez une stature de 4′3″ à 6′7″ et un poids de 66 à 265 lb.", "Bitte 4′3″–6′7″ Körpergröße und 66–265 lbs Gewicht eingeben.", "Inserisci un’altezza di 4′3″–6′7″ e un peso di 66–265 lb.", "身長4′3″〜6′7″、体重66〜265ポンドの範囲で入力してください。", "키 4′3″~6′7″, 체중 66~265파운드 범위로 입력하세요.", "請輸入 4′3″–6′7″ 的身高及 66–265 磅的體重。", "Укажите рост от 4′3″ до 6′7″ и вес от 66 до 265 фунтов.", "Introduce una estatura de 4′3″ a 6′7″ y un peso de 66 a 265 lb.", "กรอกส่วนสูง 4′3″–6′7″ และน้ำหนัก 66–265 ปอนด์", "Nhập chiều cao 4′3″–6′7″ và cân nặng 66–265 lb.", "Masukkan ketinggian 4′3″–6′7″ dan berat 66–265 paun.", "أدخلي طولًا بين 4′3″ و6′7″ ووزنًا بين 66 و265 رطلًا.", "请输入 4′3″–6′7″ 的身高及 66–265 磅的体重。"],
    primary: ["Based on PSN customer fit data, size @ is our primary recommendation.", "D’après les données d’essayage de nos clients PSN, nous recommandons en priorité la taille @.", "Anhand der Passformdaten unserer PSN-Kundschaft empfehlen wir zuerst Größe @.", "In base ai dati di vestibilità dei clienti PSN, consigliamo come prima scelta la taglia @.", "PSNのお客様の着用データに基づき、サイズ@を第一候補としておすすめします。", "PSN 고객 착용 데이터를 바탕으로 @ 사이즈를 우선 추천합니다.", "根據 PSN 顧客的試穿數據，首選建議尺寸為 @。", "По данным о посадке у покупателей PSN в первую очередь рекомендуем размер @.", "Según los datos de ajuste de clientes de PSN, recomendamos la talla @.", "จากข้อมูลการลองสวมของลูกค้า PSN เราแนะนำไซซ์ @ เป็นอันดับแรก", "Theo dữ liệu thử đồ của khách PSN, cỡ ưu tiên là @.", "Berdasarkan data pelanggan PSN, cadangan utama kami ialah saiz @.", "بناءً على بيانات مقاسات عملاء PSN، نوصي أولًا بمقاس @.", "根据 PSN 顾客的试穿数据，首选建议尺码为 @。"],
    boundary: ["Your measurements are close to a size boundary—consider your preferred fit.", "Vos mesures sont entre deux tailles : tenez compte de la coupe souhaitée.", "Ihre Maße liegen nahe an der Größengrenze. Beachten Sie Ihre bevorzugte Passform.", "Le tue misure sono al limite tra due taglie: valuta la vestibilità che preferisci.", "サイズの境目に近いため、お好みのフィット感もご考慮ください。", "두 사이즈의 경계에 가까우니 선호하는 핏도 고려하세요.", "您的量度值接近兩碼的分界，請按偏好的鬆緊度選擇。", "Ваши мерки близки к границе размеров. Учитывайте желаемую посадку.", "Tus medidas están entre dos tallas. Ten en cuenta cómo te gusta llevar la prenda.", "สัดส่วนของคุณใกล้รอยต่อระหว่างไซซ์ โปรดเลือกตามความกระชับที่ชอบ", "Số đo gần ranh giới hai cỡ. Hãy cân nhắc độ ôm bạn thích.", "Ukuran anda hampir antara dua saiz. Pertimbangkan keselesaan pilihan anda.", "قياساتكِ قريبة من الحدّ بين مقاسين. اختاري حسب درجة الاتساع المفضلة.", "您的测量值接近两个尺码的分界，请按偏好的松紧度选择。"],
    dual: ["Both @ and # fit your measurements. Choose @ for a closer fit, or # for a more relaxed feel and heavier layering.", "Les tailles @ et # conviennent. Choisissez @ pour une coupe ajustée ou # pour plus d’aisance et des couches épaisses.", "@ und # passen. Wählen Sie @ für einen engeren Sitz oder # für mehr Spielraum und dickere Schichten.", "Vanno bene sia @ sia #. Scegli @ per un taglio aderente o # per più agio e strati spessi.", "@と#のどちらも合います。ぴったり着るなら@、ゆったり着る場合や厚着する場合は#がおすすめです。", "@ 및 # 모두 맞습니다. 몸에 맞게 입으려면 @, 여유 있게 입거나 두껍게 겹쳐 입으려면 # 사이즈를 선택하세요.", "@ 和 # 都合適。偏好貼身可選 @，偏好寬鬆或需穿較厚內搭可選 #。", "Подходят @ и #. Для плотной посадки выберите @, для свободной посадки и тёплых слоёв — #.", "Te sirven @ y #. Elige @ para un ajuste ceñido o # para más holgura y capas gruesas.", "ใส่ได้ทั้ง @ และ # เลือก @ หากชอบกระชับ หรือ # หากชอบหลวมหรือใส่หลายชั้น", "Cả @ và # đều vừa. Chọn @ để ôm hơn hoặc # để rộng hơn và mặc thêm lớp dày.", "Kedua-dua @ dan # sesuai. Pilih @ untuk lebih rapat atau # untuk lebih longgar dan lapisan tebal.", "يناسبكِ @ و#. اختاري @ لقصّة أضيق أو # لاتساع أكبر وطبقات أثقل.", "@ 和 # 都合适。偏好贴身可选 @，偏好宽松或需穿较厚内搭可选 #。"],
    dualGloves: ["Both @ and # fit your measurements. Choose @ for a closer fit, or # for a more relaxed feel. Also check palm circumference and hand length in the Size Guide.", "Les tailles @ et # conviennent. Choisissez @ pour une coupe ajustée ou # pour plus d’aisance. Vérifiez aussi le tour de paume et la longueur de la main dans le guide.", "@ und # passen. Wählen Sie @ für einen engeren oder # für einen lockeren Sitz. Prüfen Sie auch Handumfang und Handlänge in der Größentabelle.", "Vanno bene @ e #. Scegli @ per una calzata aderente o # per più agio. Verifica anche circonferenza del palmo e lunghezza della mano nella guida.", "@と#のどちらも合います。ぴったりなら@、ゆったりなら#をお選びください。サイズガイドで手囲いと手長もご確認ください。", "@ 및 # 모두 맞습니다. 꼭 맞으려면 @, 여유 있게 착용하려면 # 사이즈를 선택하세요. 사이즈 가이드에서 손바닥 둘레와 손 길이도 확인하세요.", "@ 和 # 都合適。偏好貼身可選 @，偏好寬鬆可選 #。請同時對照尺寸指南中的掌圍及手長。", "Подходят @ и #. Для плотной посадки выберите @, для свободной — #. Сверьте обхват ладони и длину кисти с таблицей размеров.", "Te sirven @ y #. Elige @ para un ajuste ceñido o # para más holgura. Comprueba contorno de la palma y longitud de la mano en la guía.", "ใส่ได้ทั้ง @ และ # เลือก @ หากชอบกระชับ หรือ # หากชอบหลวม ตรวจสอบรอบฝ่ามือและความยาวมือในตารางไซซ์ด้วย", "Cả @ và # đều vừa. Chọn @ để ôm hơn hoặc # để rộng hơn. Xem chu vi lòng bàn tay và chiều dài tay trong hướng dẫn.", "Kedua-dua @ dan # sesuai. Pilih @ untuk lebih rapat atau # untuk lebih longgar. Semak lilitan tapak tangan dan panjang tangan dalam panduan saiz.", "يناسبكِ @ و#. اختاري @ لقصّة أضيق أو # لاتساع أكبر. راجعي محيط الكف وطول اليد في الدليل.", "@ 和 # 都合适。偏好贴身可选 @，偏好宽松可选 #。请同时对照尺码指南中的掌围及手长。"],
    unavailable: ["Size recommendations are unavailable right now. Please close this popup and view the Size Guide.", "Impossible de charger la recommandation. Fermez cette fenêtre et consultez le guide des tailles.", "Größenempfehlung nicht verfügbar. Schließen Sie dieses Fenster und öffnen Sie die Größentabelle.", "Consiglio sulla taglia non disponibile. Chiudi la finestra e consulta la guida alle taglie.", "おすすめサイズを表示できません。この画面を閉じてサイズガイドをご覧ください。", "추천 사이즈를 표시할 수 없습니다. 창을 닫고 사이즈 가이드를 확인하세요.", "暫時無法載入尺寸建議。請關閉此視窗並查看尺寸指南。", "Рекомендация недоступна. Закройте это окно и откройте таблицу размеров.", "No se han podido cargar las recomendaciones. Cierra esta ventana y consulta la guía de tallas.", "โหลดคำแนะนำไม่ได้ โปรดปิดหน้าต่างนี้แล้วดูตารางไซซ์", "Không tải được gợi ý. Vui lòng đóng cửa sổ và xem hướng dẫn chọn cỡ.", "Cadangan tidak dapat dimuatkan. Tutup tetingkap ini dan lihat panduan saiz.", "تعذّر تحميل المقاسات المقترحة. أغلقي النافذة وراجعي دليل المقاسات.", "暂时无法加载尺码建议。请关闭此窗口并查看尺码指南。"],
    units: ["Measurement units", "Unités de mesure", "Maßeinheiten", "Unità di misura", "測定単位", "측정 단위", "量度單位", "Единицы измерения", "Unidades de medida", "หน่วยวัด", "Đơn vị đo", "Unit ukuran", "وحدات القياس", "测量单位"],
    loading: ["Loading size recommendations…", "Calcul de votre taille…", "Größenempfehlung wird geladen…", "Calcolo della taglia…", "おすすめサイズを読み込んでいます…", "추천 사이즈 불러오는 중…", "正在載入尺寸建議…", "Подбираем размер…", "Cargando recomendaciones…", "กำลังโหลดคำแนะนำไซซ์…", "Đang tải gợi ý cỡ…", "Memuatkan cadangan saiz…", "جارٍ تحميل المقاسات المقترحة…", "正在加载尺码建议…"],
    heightCm: ["Height (cm)", "Stature (cm)", "Körpergröße (cm)", "Altezza (cm)", "身長 (cm)", "키 (cm)", "身高 (cm)", "Рост (cm)", "Estatura (cm)", "ส่วนสูง (ซม.)", "Chiều cao (cm)", "Ketinggian (cm)", "طول الجسم (سم)", "身高 (cm)"],
    weightKg: ["Weight (kg)", "Poids (kg)", "Gewicht (kg)", "Peso (kg)", "体重 (kg)", "체중 (kg)", "體重 (kg)", "Вес (kg)", "Peso (kg)", "น้ำหนัก (กก.)", "Cân nặng (kg)", "Berat (kg)", "الوزن (كغ)", "体重 (kg)"],
    height: ["Height", "Stature", "Körpergröße", "Altezza", "身長", "키", "身高", "Рост", "Estatura", "ส่วนสูง", "Chiều cao", "Ketinggian", "طول الجسم", "身高"],
    weightLbs: ["Weight (lbs)", "Poids (lbs)", "Gewicht (lbs)", "Peso (lbs)", "体重 (lbs)", "체중 (lbs)", "體重 (lbs)", "Вес (lbs)", "Peso (lb)", "น้ำหนัก (ปอนด์)", "Cân nặng (lb)", "Berat (paun)", "الوزن (رطل)", "体重 (lbs)"],
  };
  function safeSize(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function word(key, first, second) {
    return (copy[key][column] || copy[key][0]).replace(/[@#]/g, token => safeSize(token === '@' ? first : second));
  }

  const CATEGORY_LABELS = {
    jacket: word('jacket'),
    pants: word('pants'),
    base: word('base'),
    glove: word('glove'),
  };

  const CATEGORY_NOTES = {
    jacket: word('jacketNote'),
    pants: word('pantsNote'),
    base: word('baseNote'),
    glove: word('gloveNote'),
  };

  const HEIGHT_MIN = 130;
  const HEIGHT_MAX = 200;
  const WEIGHT_MIN = 30;
  const WEIGHT_MAX = 120;
  const DEFAULT_HEIGHT_CM = 165;
  const DEFAULT_WEIGHT_KG = 52;
  const KG_TO_LBS = 2.20462262185;
  const PREFS_KEY = 'psn_size_finder_prefs_v1';
  const LIVE_DEBOUNCE_MS = 150;
  const FALLBACK_MESSAGE = word('error');

  const stateByMount = new WeakMap();

  function hi(h) {
    if (h <= 159) return 0;
    if (h <= 164) return 1;
    if (h <= 169) return 2;
    if (h <= 174) return 3;
    return 4;
  }

  function wi(w) {
    if (w <= 45) return 0;
    if (w <= 49) return 1;
    if (w <= 53) return 2;
    if (w <= 57) return 3;
    if (w <= 61) return 4;
    return 5;
  }

  function nearBoundary(h, w) {
    return [159, 164, 169, 174].some((v) => Math.abs(h - v) <= 1) || [45, 49, 53, 57, 61].some((v) => Math.abs(w - v) <= 1);
  }

  function loadModel(modelUrl) {
    if (!modelUrl) return Promise.reject(new Error('missing-model-url'));
    if (!window.__sizeFinderModelPromises) window.__sizeFinderModelPromises = {};
    if (!window.__sizeFinderModelPromises[modelUrl]) {
      window.__sizeFinderModelPromises[modelUrl] = fetch(modelUrl)
        .then((response) => {
          if (!response.ok) throw new Error('model-http-' + response.status);
          return response.json();
        })
        .catch((error) => {
          delete window.__sizeFinderModelPromises[modelUrl];
          throw error;
        });
    }
    return window.__sizeFinderModelPromises[modelUrl];
  }

  function cmToFeetInches(cm) {
    const totalInches = cm / 2.54;
    let feet = Math.floor(totalInches / 12);
    let inches = Math.round(totalInches - feet * 12);
    if (inches === 12) {
      feet += 1;
      inches = 0;
    }
    return { feet, inches };
  }

  function feetInchesToCm(feet, inches) {
    return (Number(feet) * 12 + Number(inches)) * 2.54;
  }

  function kgToLbs(kg) {
    return kg * KG_TO_LBS;
  }

  function lbsToKg(lbs) {
    return lbs / KG_TO_LBS;
  }

  function roundTo(value, digits) {
    const factor = 10 ** digits;
    return Math.round(value * factor) / factor;
  }

  function formatInput(value, digits) {
    const rounded = roundTo(Number(value), digits);
    if (!Number.isFinite(rounded)) return '';
    return String(rounded);
  }

  function parseNumber(value) {
    if (value === '' || value == null) return NaN;
    const number = Number(value);
    return Number.isFinite(number) ? number : NaN;
  }

  function rawFieldValue(mount, selector) {
    const field = mount.querySelector(selector);
    return field ? String(field.value).trim() : '';
  }

  function isBlankOrPartial(raw) {
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') return true;
    if (/[.]$/.test(raw)) return true;
    return !Number.isFinite(Number(raw));
  }

  function couldStillReachRange(raw, min, max) {
    if (isBlankOrPartial(raw)) return true;
    const value = Number(raw);
    if (value >= min && value <= max) return true;
    if (value > max) return false;
    const digits = raw.replace(/[^\d]/g, '');
    const maxDigits = String(Math.floor(max)).length;
    if (digits.length >= maxDigits) return false;
    for (let extra = 1; extra <= maxDigits - digits.length; extra += 1) {
      const low = Number(digits + '0'.repeat(extra));
      const high = Number(digits + '9'.repeat(extra));
      if (low <= max && high >= min) return true;
    }
    return false;
  }

  function isSizeOptionName(name) {
    const normalized = String(name || '').toLowerCase();
    return normalized === 'size' || normalized.indexOf('size') === 0 || normalized.indexOf('尺码') !== -1 || normalized.indexOf('尺寸') !== -1;
  }

  function parseAvailableSizes(raw) {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function readLiveSizes(sectionId) {
    if (!sectionId) return null;
    const root = document.getElementById('variant-selects-' + sectionId);
    if (!root) return null;

    const radios = Array.from(root.querySelectorAll('fieldset input[type="radio"]')).filter((input) => isSizeOptionName(input.name));
    if (radios.length) {
      return radios.map((input) => ({
        value: input.value,
        available: !input.classList.contains('disabled') && !input.disabled,
      }));
    }

    const selects = Array.from(root.querySelectorAll('select'));
    for (let i = 0; i < selects.length; i += 1) {
      const select = selects[i];
      const label = root.querySelector('label[for="' + select.id + '"]');
      const optionName = select.getAttribute('data-psn-option') || (label && label.textContent) || select.name || '';
      if (!isSizeOptionName(optionName) && !isSizeOptionName(select.name)) continue;
      return Array.from(select.options).map((option) => ({
        value: option.value,
        available: !option.disabled && (option.hasAttribute('data-psn-available') ? option.dataset.psnAvailable === 'true' : !/unavailable/i.test(option.textContent)),
      }));
    }

    return null;
  }

  function getSizes(mount) {
    const live = readLiveSizes(mount.getAttribute('data-section-id'));
    if (live && live.length) return live;
    return parseAvailableSizes(mount.getAttribute('data-available-sizes'));
  }

  function uniqueValues(sizes) {
    return sizes.map((item) => item.value);
  }

  function resolveRecommendation(modelSize, category, sizes) {
    const values = uniqueValues(sizes);
    const hasGlovePairs = values.indexOf('XS/S') !== -1 || values.indexOf('M/L') !== -1;
    let display = modelSize;
    let candidates = [];

    if (category === 'glove' && hasGlovePairs) {
      if (modelSize === 'S') {
        display = 'XS/S';
        candidates = ['XS/S'];
      } else if (modelSize === 'M') {
        display = 'M/L';
        candidates = ['M/L'];
      } else if (modelSize === 'S/M') {
        display = 'XS/S / M/L';
        candidates = ['XS/S', 'M/L'];
      } else if (modelSize.indexOf('/') !== -1) {
        display = modelSize.split('/').join(' / ');
        candidates = modelSize.split('/');
      } else {
        display = modelSize;
        candidates = [modelSize];
      }
    } else if (modelSize.indexOf('/') !== -1) {
      if (values.indexOf(modelSize) !== -1) {
        display = modelSize;
        candidates = [modelSize];
      } else {
        const parts = modelSize.split('/');
        display = parts.join(' / ');
        candidates = parts;
      }
    } else {
      display = modelSize;
      candidates = [modelSize];
    }

    if (values.length) {
      const matched = candidates.filter((value) => values.indexOf(value) !== -1);
      if (matched.length) candidates = matched;
    }

    return { display: display, candidates: candidates };
  }

  function sizeAvailability(sizes, value) {
    const match = sizes.find((item) => item.value === value);
    return match ? match.available !== false : true;
  }

  function selectButtonLabel(category, value, available) {
    return word(!available ? 'sold' : category === 'glove' ? 'select' : 'selectSize', value);
  }

  function restoreBodyLock() {
    const stillOpen = document.querySelector('modal-dialog[open], quick-add-modal[open], cart-drawer[open], .cart-drawer[open]');
    if (stillOpen) document.body.classList.add('overflow-hidden');
  }

  function hideFinder(modal) {
    if (modal && typeof modal.hide === 'function') modal.hide();
    restoreBodyLock();
  }

  function findSizeControl(sectionId, value) {
    const root = document.getElementById('variant-selects-' + sectionId);
    if (!root) return null;

    const radios = Array.from(root.querySelectorAll('fieldset input[type="radio"]')).filter((input) => isSizeOptionName(input.name));
    const radio = radios.find((input) => input.value === value);
    if (radio) return { type: 'radio', input: radio };

    const selects = Array.from(root.querySelectorAll('select'));
    for (let i = 0; i < selects.length; i += 1) {
      const select = selects[i];
      const label = root.querySelector('label[for="' + select.id + '"]');
      const optionName = select.getAttribute('data-psn-option') || (label && label.textContent) || select.name || '';
      if (!isSizeOptionName(optionName) && !isSizeOptionName(select.name)) continue;
      const option = Array.from(select.options).find((item) => item.value === value);
      if (option) return { type: 'select', input: select };
    }

    return null;
  }

  function applySize(sectionId, value) {
    const control = findSizeControl(sectionId, value);
    if (!control) return false;

    if (control.type === 'radio') {
      if (!control.input.checked) {
        control.input.click();
      }
      if (!control.input.checked) {
        control.input.checked = true;
        control.input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return true;
    }

    control.input.value = value;
    control.input.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function readPrefs() {
    try {
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const unit = parsed && parsed.unit === 'imperial' ? 'imperial' : parsed && parsed.unit === 'metric' ? 'metric' : null;
      const heightCm = Number(parsed && parsed.heightCm);
      const weightKg = Number(parsed && parsed.weightKg);
      const hasMeasures =
        Number.isFinite(heightCm) &&
        Number.isFinite(weightKg) &&
        heightCm >= HEIGHT_MIN &&
        heightCm <= HEIGHT_MAX &&
        weightKg >= WEIGHT_MIN &&
        weightKg <= WEIGHT_MAX;
      if (!unit && !hasMeasures) return null;
      return {
        unit: unit,
        heightCm: hasMeasures ? heightCm : null,
        weightKg: hasMeasures ? weightKg : null,
      };
    } catch (error) {
      return null;
    }
  }

  function writePrefs(state) {
    try {
      window.localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          unit: state.unit === 'imperial' ? 'imperial' : 'metric',
          heightCm: state.heightCm,
          weightKg: state.weightKg,
        })
      );
    } catch (error) {
      /* Private mode or blocked storage should not break the finder. */
    }
  }

  function detectDefaultUnit(mount) {
    const country = String((window.Shopify && window.Shopify.country) || (mount && mount.getAttribute('data-country')) || '').toUpperCase();
    return country === 'US' || country === 'CA' ? 'imperial' : 'metric';
  }

  function applyPrefsToState(state, mount) {
    const prefs = readPrefs();
    if (prefs) {
      state.unit = prefs.unit || detectDefaultUnit(mount);
      state.heightCm = prefs.heightCm != null ? prefs.heightCm : DEFAULT_HEIGHT_CM;
      state.weightKg = prefs.weightKg != null ? prefs.weightKg : DEFAULT_WEIGHT_KG;
      return;
    }
    state.unit = detectDefaultUnit(mount);
    state.heightCm = DEFAULT_HEIGHT_CM;
    state.weightKg = DEFAULT_WEIGHT_KG;
  }

  function getMountState(mount) {
    if (!stateByMount.has(mount)) {
      stateByMount.set(mount, {
        unit: 'metric',
        heightCm: DEFAULT_HEIGHT_CM,
        weightKg: DEFAULT_WEIGHT_KG,
        model: null,
        rendered: false,
        debounceTimer: null,
      });
    }
    return stateByMount.get(mount);
  }

  function metricErrorMessage(unit) {
    if (unit === 'imperial') {
      return word('imperial');
    }
    return word('metric');
  }

  function inspectFormMetric(mount, unit) {
    if (unit === 'imperial') {
      const feetRaw = rawFieldValue(mount, '[data-size-finder-feet]');
      const inchesRaw = rawFieldValue(mount, '[data-size-finder-inches]');
      const lbsRaw = rawFieldValue(mount, '[data-size-finder-lbs]');
      if (isBlankOrPartial(feetRaw) || isBlankOrPartial(inchesRaw) || isBlankOrPartial(lbsRaw)) {
        return { status: 'incomplete' };
      }
      if (couldStillReachRange(lbsRaw, 66, 265) && Number(lbsRaw) < 66) {
        return { status: 'incomplete' };
      }
      const feet = parseNumber(feetRaw);
      const inches = parseNumber(inchesRaw);
      const lbs = parseNumber(lbsRaw);
      const heightCm = feetInchesToCm(feet, inches);
      const weightKg = lbsToKg(lbs);
      if (inches < 0 || inches > 11) return { status: 'invalid' };
      if (heightCm < HEIGHT_MIN || heightCm > HEIGHT_MAX || weightKg < WEIGHT_MIN || weightKg > WEIGHT_MAX) {
        return { status: 'invalid' };
      }
      return { status: 'valid', heightCm: heightCm, weightKg: weightKg };
    }

    const heightRaw = rawFieldValue(mount, '[data-size-finder-height]');
    const weightRaw = rawFieldValue(mount, '[data-size-finder-weight]');
    if (isBlankOrPartial(heightRaw) || isBlankOrPartial(weightRaw)) {
      return { status: 'incomplete' };
    }
    if (couldStillReachRange(heightRaw, HEIGHT_MIN, HEIGHT_MAX) && Number(heightRaw) < HEIGHT_MIN) {
      return { status: 'incomplete' };
    }
    if (couldStillReachRange(weightRaw, WEIGHT_MIN, WEIGHT_MAX) && Number(weightRaw) < WEIGHT_MIN) {
      return { status: 'incomplete' };
    }
    const heightCm = parseNumber(heightRaw);
    const weightKg = parseNumber(weightRaw);
    if (heightCm < HEIGHT_MIN || heightCm > HEIGHT_MAX || weightKg < WEIGHT_MIN || weightKg > WEIGHT_MAX) {
      return { status: 'invalid' };
    }
    return { status: 'valid', heightCm: heightCm, weightKg: weightKg };
  }

  function readFormMetric(mount, unit) {
    const inspected = inspectFormMetric(mount, unit);
    if (inspected.status !== 'valid') {
      return { error: inspected.status === 'invalid' ? metricErrorMessage(unit) : '' };
    }
    return { heightCm: inspected.heightCm, weightKg: inspected.weightKg };
  }

  function fillForm(mount, state) {
    if (state.unit === 'imperial') {
      const converted = cmToFeetInches(state.heightCm);
      const feetInput = mount.querySelector('[data-size-finder-feet]');
      const inchesInput = mount.querySelector('[data-size-finder-inches]');
      const lbsInput = mount.querySelector('[data-size-finder-lbs]');
      if (feetInput) feetInput.value = String(converted.feet);
      if (inchesInput) inchesInput.value = String(converted.inches);
      if (lbsInput) lbsInput.value = formatInput(kgToLbs(state.weightKg), 0);
    } else {
      const heightInput = mount.querySelector('[data-size-finder-height]');
      const weightInput = mount.querySelector('[data-size-finder-weight]');
      if (heightInput) heightInput.value = formatInput(state.heightCm, 1);
      if (weightInput) weightInput.value = formatInput(state.weightKg, 1);
    }
  }

  function setError(mount, message) {
    const error = mount.querySelector('[data-size-finder-error]');
    if (error) error.textContent = message || '';
  }

  function hideResult(mount) {
    const resultBox = mount.querySelector('[data-size-finder-result]');
    if (!resultBox) return;
    resultBox.hidden = true;
    resultBox.innerHTML = '';
  }

  function renderResult(mount, state, result) {
    const resultBox = mount.querySelector('[data-size-finder-result]');
    if (!resultBox) return;

    const category = mount.getAttribute('data-category') || 'jacket';
    const sizes = getSizes(mount);
    const mapped = resolveRecommendation(result.size, category, sizes);
    const isDual = mapped.candidates.length > 1 || mapped.display.indexOf(' / ') !== -1;
    const boundary = nearBoundary(result.heightCm, result.weightKg);

    let caption = '';
    if (isDual) {
      const first = mapped.candidates[0] || mapped.display.split(' / ')[0];
      const second = mapped.candidates[1] || mapped.display.split(' / ')[1];
      caption = word(category === 'glove' ? 'dualGloves' : 'dual', first, second);
    } else {
      caption = word('primary', mapped.display);
      if (boundary) caption += ' ' + word('boundary');
    }

    const buttons = mapped.candidates
      .map((value) => {
        const available = sizeAvailability(sizes, value);
        return (
          '<button type="button" class="size-finder__select' +
          (available ? '' : ' size-finder__select--soldout') +
          '" data-size-finder-select="' +
          safeSize(value) +
          '"' +
          (available ? '' : ' disabled') +
          '>' +
          selectButtonLabel(category, value, available) +
          '</button>'
        );
      })
      .join('');

    resultBox.hidden = false;
    resultBox.innerHTML =
      '<p class="size-finder__kicker">' + word('recommended') + '</p>' +
      '<p class="size-finder__size">' +
      safeSize(mapped.display) +
      '</p>' +
      '<p class="size-finder__caption">' +
      caption +
      '</p>' +
      '<p class="size-finder__note">' +
      (CATEGORY_NOTES[category] || CATEGORY_NOTES.jacket) +
      '</p>' +
      (buttons ? '<div class="size-finder__selects">' + buttons + '</div>' : '');
  }

  function recommend(mount, options) {
    const persist = !!(options && options.persist);
    const state = getMountState(mount);
    const category = mount.getAttribute('data-category') || 'jacket';
    const productModel = state.model && state.model.products && state.model.products[category];
    if (!productModel || !productModel.grid) {
      setError(mount, word('unavailable'));
      hideResult(mount);
      return;
    }

    const inspected = inspectFormMetric(mount, state.unit);
    if (inspected.status === 'incomplete') {
      setError(mount, '');
      hideResult(mount);
      return;
    }
    if (inspected.status !== 'valid') {
      setError(mount, metricErrorMessage(state.unit));
      hideResult(mount);
      return;
    }

    setError(mount, '');
    state.heightCm = inspected.heightCm;
    state.weightKg = inspected.weightKg;
    const size = productModel.grid[hi(inspected.heightCm)][wi(inspected.weightKg)];
    renderResult(mount, state, { size: size, heightCm: inspected.heightCm, weightKg: inspected.weightKg });
    if (persist) writePrefs(state);
  }

  function scheduleRecommend(mount) {
    const state = getMountState(mount);
    if (state.debounceTimer) window.clearTimeout(state.debounceTimer);
    state.debounceTimer = window.setTimeout(function () {
      state.debounceTimer = null;
      recommend(mount, { persist: true });
    }, LIVE_DEBOUNCE_MS);
  }

  function switchUnit(mount, nextUnit) {
    const state = getMountState(mount);
    if (state.unit === nextUnit) return;

    const measured = readFormMetric(mount, state.unit);
    if (!measured.error && Number.isFinite(measured.heightCm) && Number.isFinite(measured.weightKg)) {
      state.heightCm = measured.heightCm;
      state.weightKg = measured.weightKg;
    }

    state.unit = nextUnit;
    renderForm(mount, state);
    fillForm(mount, state);
    recommend(mount, { persist: true });
  }

  function renderForm(mount, state) {
    const category = mount.getAttribute('data-category') || 'jacket';
    const metricActive = state.unit === 'metric';

    mount.innerHTML =
      '<div class="size-finder">' +
      '<div class="size-finder__toolbar">' +
      '<p class="size-finder__category">' +
      (CATEGORY_LABELS[category] || CATEGORY_LABELS.jacket) +
      '</p>' +
      '<div class="size-finder__units" role="group" aria-label="' + word('units') + '">' +
      '<button type="button" class="size-finder__unit' +
      (metricActive ? ' is-active' : '') +
      '" data-size-finder-unit="metric">CM / KG</button>' +
      '<button type="button" class="size-finder__unit' +
      (!metricActive ? ' is-active' : '') +
      '" data-size-finder-unit="imperial">FT·IN / LBS</button>' +
      '</div>' +
      '</div>' +
      '<form class="size-finder__form" data-size-finder-form>' +
      (metricActive
        ? '<div class="size-finder__fields">' +
          '<label class="size-finder__field"><span>' + word('heightCm') + '</span><input data-size-finder-height type="number" inputmode="decimal" min="130" max="200" step="0.1" value="' +
          DEFAULT_HEIGHT_CM +
          '"></label>' +
          '<label class="size-finder__field"><span>' + word('weightKg') + '</span><input data-size-finder-weight type="number" inputmode="decimal" min="30" max="120" step="0.1" value="' +
          DEFAULT_WEIGHT_KG +
          '"></label>' +
          '</div>'
        : '<div class="size-finder__fields">' +
          '<div class="size-finder__field"><span>' + word('height') + '</span><div class="size-finder__height-imperial">' +
          '<label><span class="visually-hidden">' + word('feet') + '</span><input data-size-finder-feet type="number" inputmode="numeric" min="4" max="6" step="1"><em>ft</em></label>' +
          '<label><span class="visually-hidden">' + word('inches') + '</span><input data-size-finder-inches type="number" inputmode="decimal" min="0" max="11" step="1"><em>in</em></label>' +
          '</div></div>' +
          '<label class="size-finder__field"><span>' + word('weightLbs') + '</span><input data-size-finder-lbs type="number" inputmode="decimal" min="66" max="265" step="1"></label>' +
          '</div>') +
      '<p class="size-finder__error" data-size-finder-error role="alert"></p>' +
      '</form>' +
      '<div class="size-finder__result" data-size-finder-result hidden></div>' +
      '</div>';
  }

  function renderFallback(mount, message) {
    mount.innerHTML = '<p class="size-finder-modal__status">' + message + '</p>';
  }

  function showFinderForm(mount) {
    const state = getMountState(mount);
    applyPrefsToState(state, mount);
    state.rendered = true;
    renderForm(mount, state);
    fillForm(mount, state);
    recommend(mount, { persist: false });
  }

  function initMount(mount) {
    if (!mount) return;
    const state = getMountState(mount);

    if (state.rendered && state.model && mount.querySelector('[data-size-finder-form]')) {
      showFinderForm(mount);
      return;
    }

    const modelUrl = mount.getAttribute('data-model-url') || (mount.closest('[data-model-url]') && mount.closest('[data-model-url]').getAttribute('data-model-url'));
    mount.innerHTML = '<p class="size-finder-modal__status">' + word('loading') + '</p>';

    loadModel(modelUrl)
      .then((model) => {
        state.model = model;
        showFinderForm(mount);
      })
      .catch(() => {
        renderFallback(mount, FALLBACK_MESSAGE);
      });
  }

  function findMountFromModal(modal) {
    return modal ? modal.querySelector('[data-size-finder-mount]') : null;
  }

  function initFromOpener(opener) {
    if (!opener) return;
    const host = opener.closest('[data-modal]');
    const selector = host && host.getAttribute('data-modal');
    const modal = selector ? document.querySelector(selector) : null;
    initMount(findMountFromModal(modal));
  }

  function isFinderField(target) {
    return !!(
      target &&
      target.closest &&
      target.closest('[data-size-finder-height], [data-size-finder-weight], [data-size-finder-feet], [data-size-finder-inches], [data-size-finder-lbs]')
    );
  }

  document.addEventListener('click', function (event) {
    const unitButton = event.target.closest('[data-size-finder-unit]');
    if (unitButton) {
      const mount = unitButton.closest('[data-size-finder-mount]');
      if (mount) switchUnit(mount, unitButton.getAttribute('data-size-finder-unit'));
      return;
    }

    const selectButton = event.target.closest('[data-size-finder-select]');
    if (selectButton && !selectButton.disabled) {
      const mount = selectButton.closest('[data-size-finder-mount]');
      const modal = selectButton.closest('modal-dialog');
      if (!mount) return;
      const selected = applySize(mount.getAttribute('data-section-id'), selectButton.getAttribute('data-size-finder-select'));
      if (selected) hideFinder(modal);
      return;
    }

    const trigger = event.target.closest('[data-size-finder-trigger], modal-opener[data-modal="#SizeFinderModal"] button, modal-opener[data-modal*="SizeFinder"] button');
    if (trigger) {
      window.setTimeout(function () {
        initFromOpener(trigger);
      }, 0);
    }
  });

  document.addEventListener('input', function (event) {
    if (!isFinderField(event.target)) return;
    const mount = event.target.closest('[data-size-finder-mount]');
    if (mount) scheduleRecommend(mount);
  });

  document.addEventListener('change', function (event) {
    if (!isFinderField(event.target)) return;
    const mount = event.target.closest('[data-size-finder-mount]');
    if (mount) scheduleRecommend(mount);
  });

  document.addEventListener('submit', function (event) {
    const form = event.target.closest('[data-size-finder-form]');
    if (!form) return;
    event.preventDefault();
    const mount = form.closest('[data-size-finder-mount]');
    if (!mount) return;
    const state = getMountState(mount);
    if (state.debounceTimer) {
      window.clearTimeout(state.debounceTimer);
      state.debounceTimer = null;
    }
    recommend(mount, { persist: true });
  });

  const observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.type !== 'attributes' || mutation.attributeName !== 'open') return;
      const modal = mutation.target;
      if (!(modal instanceof HTMLElement) || !modal.classList.contains('size-finder-modal') || !modal.hasAttribute('open')) return;
      initMount(findMountFromModal(modal));
    });
  });

  observer.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['open'] });
})();
