/**
 * TalkVance: 10-Language Alphabets & Writing Systems Studio
 * Languages: English, Bahasa Indonesia, Azerbaijani, Arabic, Japanese (Hiragana & Katakana),
 *            Korean (Hangul), Spanish, German, Turkish, Italian.
 * Audio playback powered by TalkVanceAudio.
 */
(function () {
    'use strict';

    const SVG_VOL = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';

    function esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    const ALPHABET_PACKS = {
        en: {
            code: 'en', pill: 'EN', name: 'English', nativeName: 'English Alphabet',
            summary: '26 Latin letters (5 vowels A, E, I, O, U + 21 consonants). English spelling is non-phonetic, so each letter has a letter name and common spoken sounds.',
            sections: [{
                title: '26 Letters (A - Z)',
                items: [
                    ['A a', 'ay /eɪ/', '/æ/ or /eɪ/', 'apple, make', 'apple'],
                    ['B b', 'bee /biː/', '/b/', 'book, baby', 'book'],
                    ['C c', 'see /siː/', '/k/ or /s/', 'cat, city', 'cat'],
                    ['D d', 'dee /diː/', '/d/', 'day, door', 'day'],
                    ['E e', 'ee /iː/', '/e/ or /iː/', 'egg, see', 'egg'],
                    ['F f', 'ef /ef/', '/f/', 'fish, coffee', 'fish'],
                    ['G g', 'jee /dʒiː/', '/g/ or /dʒ/', 'go, gentle', 'go'],
                    ['H h', 'aitch /eɪtʃ/', '/h/', 'house, hello', 'house'],
                    ['I i', 'eye /aɪ/', '/ɪ/ or /aɪ/', 'sit, time', 'time'],
                    ['J j', 'jay /dʒeɪ/', '/dʒ/', 'job, juice', 'juice'],
                    ['K k', 'kay /keɪ/', '/k/', 'key, kitchen', 'key'],
                    ['L l', 'el /el/', '/l/', 'light, love', 'light'],
                    ['M m', 'em /em/', '/m/', 'music, morning', 'music'],
                    ['N n', 'en /en/', '/n/', 'name, night', 'name'],
                    ['O o', 'oh /oʊ/', '/ɒ/ or /oʊ/', 'hot, open', 'open'],
                    ['P p', 'pee /piː/', '/p/', 'paper, pen', 'paper'],
                    ['Q q', 'cue /kjuː/', '/kw/ (with u)', 'queen, quick', 'quick'],
                    ['R r', 'ar /ɑːr/', '/r/', 'rain, river', 'river'],
                    ['S s', 'es /es/', '/s/ or /z/', 'sun, music', 'sun'],
                    ['T t', 'tee /tiː/', '/t/', 'tea, table', 'table'],
                    ['U u', 'you /juː/', '/ʌ/ or /juː/', 'cup, music', 'cup'],
                    ['V v', 'vee /viː/', '/v/', 'voice, very', 'voice'],
                    ['W w', 'double-u', '/w/', 'water, world', 'water'],
                    ['X x', 'ex /eks/', '/ks/ or /z/', 'box, exam', 'box'],
                    ['Y y', 'why /waɪ/', '/j/ or /aɪ/', 'yes, sky', 'yes'],
                    ['Z z', 'zee / zed', '/z/', 'zero, zoo', 'zero'],
                ],
            }],
        },
        id: {
            code: 'id', pill: 'ID', name: 'Bahasa Indonesia', nativeName: 'Alfabet Bahasa Indonesia',
            summary: '26 Latin letters with highly consistent one-letter-one-sound spelling, plus 4 essential digraphs (ng, ny, sy, kh). Notice C is always pronounced like English "ch"!',
            sections: [
                {
                    title: '26 Letters (A - Z)',
                    items: [
                        ['A a', 'a', '/a/ open "ah"', 'apa, makan', 'makan'],
                        ['B b', 'be', '/b/', 'buku, baru', 'buku'],
                        ['C c', 'ce', '/tʃ/ like "ch"', 'cari, cinta', 'cinta'],
                        ['D d', 'de', '/d/', 'dari, dua', 'dua'],
                        ['E e', 'e', '/ə/ pepet or /e/ taling', 'teman, enak', 'enak'],
                        ['F f', 'ef', '/f/', 'foto, fokus', 'foto'],
                        ['G g', 'ge', '/g/ always hard', 'gula, guru', 'guru'],
                        ['H h', 'ha', '/h/ clear breath', 'hari, rumah', 'hari'],
                        ['I i', 'i', '/i/ like "ee"', 'ini, ibu', 'ibu'],
                        ['J j', 'je', '/dʒ/', 'jalan, jam', 'jalan'],
                        ['K k', 'ka', '/k/ (final glottal)', 'kopi, bapak', 'kopi'],
                        ['L l', 'el', '/l/', 'lima, laut', 'laut'],
                        ['M m', 'em', '/m/', 'minum, malam', 'minum'],
                        ['N n', 'en', '/n/', 'nasi, nama', 'nasi'],
                        ['O o', 'o', '/o/ pure "oh"', 'orang, obat', 'orang'],
                        ['P p', 'pe', '/p/ unaspirated', 'pagi, pintu', 'pagi'],
                        ['Q q', 'ki', '/k/ loanwords', 'Al-Quran', 'Al-Quran'],
                        ['R r', 'er', '/r/ tapped/rolled', 'rumah, roti', 'rumah'],
                        ['S s', 'es', '/s/', 'saya, satu', 'satu'],
                        ['T t', 'te', '/t/ dental', 'teh, tidur', 'tidur'],
                        ['U u', 'u', '/u/ like "oo"', 'uang, untuk', 'uang'],
                        ['V v', 've', '/f/ or /v/', 'video, visa', 'video'],
                        ['W w', 'we', '/w/', 'waktu, warna', 'waktu'],
                        ['X x', 'eks', '/ks/ loanwords', 'xilofon', 'xilofon'],
                        ['Y y', 'ye', '/j/ like "y"', 'ya, yakin', 'yakin'],
                        ['Z z', 'zet', '/z/', 'zaman, zona', 'zaman'],
                    ],
                },
                {
                    title: '4 Essential Digraphs',
                    items: [
                        ['Ng ng', 'eng', '/ŋ/ (initial or final)', 'ngopi, siang', 'siang'],
                        ['Ny ny', 'eny', '/ɲ/ like Spanish ñ', 'nyaman, tanya', 'nyaman'],
                        ['Sy sy', 'esy', '/ʃ/ like "sh"', 'syarat, syukur', 'syukur'],
                        ['Kh kh', 'kha', '/x/ soft throat h', 'khabar, khusus', 'khusus'],
                    ],
                },
            ],
        },
        az: {
            code: 'az', pill: 'AZ', name: 'Azərbaycan dili', nativeName: 'Azərbaycan Əlifbası',
            summary: '32 phonetic Latin letters (9 vowels + 23 consonants). Every letter maps cleanly to one sound. Watch the 7 signature letters: Ç, Ə, Ğ, I (dotless), İ (dotted), Ö, Ş, Ü.',
            sections: [{
                title: '32 Letters (A - Z)',
                items: [
                    ['A a', 'a', '/ɑ/ open back', 'ata, alma', 'alma'],
                    ['B b', 'be', '/b/', 'baba, kitab', 'kitab'],
                    ['C c', 'ce', '/dʒ/ like "j" in jam', 'can, cümə', 'can'],
                    ['Ç ç', 'çe', '/tʃ/ like "ch"', 'çay, çörək', 'çay'],
                    ['D d', 'de', '/d/', 'dərs, dəniz', 'dəniz'],
                    ['E e', 'e', '/e/ mid front', 'ev, el', 'ev'],
                    ['Ə ə', 'ə', '/æ/ like "a" in cat', 'əl, səhər', 'səhər'],
                    ['F f', 'fe', '/f/', 'fincan, fikir', 'fincan'],
                    ['G g', 'ge', '/ɟ/ soft fronted g', 'gün, gözəl', 'gözəl'],
                    ['Ğ ğ', 'ğe', '/ɣ/ soft voiced gh', 'dağ, sağ ol', 'sağ ol'],
                    ['H h', 'he', '/h/', 'hava, həyat', 'hava'],
                    ['X x', 'xe', '/x/ like German ch', 'xeyr, xoş', 'xoş'],
                    ['I ı', 'ı', '/ɯ/ dotless back i', 'qız, balıq', 'balıq'],
                    ['İ i', 'i', '/i/ dotted "ee"', 'iş, insan', 'insan'],
                    ['J j', 'je', '/ʒ/ like "s" in measure', 'jurnal', 'jurnal'],
                    ['K k', 'ke', '/c/ or /k/', 'kitab, küçə', 'küçə'],
                    ['Q q', 'qe', '/g/ hard back g', 'qapı, qəhvə', 'qəhvə'],
                    ['L l', 'el', '/l/', 'limon, lüğət', 'limon'],
                    ['M m', 'em', '/m/', 'mən, masa', 'masa'],
                    ['N n', 'en', '/n/', 'nənə, nar', 'nar'],
                    ['O o', 'o', '/o/ pure "oh"', 'otaq, oxumaq', 'otaq'],
                    ['Ö ö', 'ö', '/œ/ rounded "eh"', 'ölkə, öyrənmək', 'ölkə'],
                    ['P p', 'pe', '/p/', 'pul, pəncərə', 'pul'],
                    ['R r', 'er', '/ɾ/ light tap r', 'rəng, rahat', 'rahat'],
                    ['S s', 'es', '/s/', 'salam, su', 'salam'],
                    ['Ş ş', 'şe', '/ʃ/ like "sh"', 'şəhər, şirin', 'şəhər'],
                    ['T t', 'te', '/t/', 'tələbə, tarix', 'tələbə'],
                    ['U u', 'u', '/u/ like "oo"', 'uşaq, uzun', 'uzun'],
                    ['Ü ü', 'ü', '/y/ rounded "ee"', 'ürək, üzüm', 'ürək'],
                    ['V v', 've', '/v/', 'vaxt, vətən', 'vaxt'],
                    ['Y y', 'ye', '/j/ like "y"', 'yol, yaxşı', 'yaxşı'],
                    ['Z z', 'ze', '/z/', 'zaman, zəng', 'zaman'],
                ],
            }],
        },
        ar: {
            code: 'ar', pill: 'AR', name: 'Arabic', nativeName: 'الأبجدية العربية (Right-to-Left)',
            summary: '28 consonant-based letters written right-to-left (RTL). Letters connect smoothly and change shape depending on position (Isolated · Initial · Medial · Final).',
            rtl: true,
            sections: [{
                title: '28 Arabic Letters (Alif to Ya)',
                items: [
                    ['ا', 'Alif (ا · ـا)', '/aː/ long vowel or glottal', 'أنا (ana - I)', 'أنا'],
                    ['ب', 'Ba (بـ · ـبـ · ـب)', '/b/', 'باب (bab - door)', 'باب'],
                    ['ت', 'Ta (تـ · ـتـ · ـت)', '/t/ light dental t', 'تفاح (tuffah - apple)', 'تفاح'],
                    ['ث', 'Tha (ثـ · ـثـ · ـث)', '/θ/ soft "th" in think', 'ثلاثة (thalatha - 3)', 'ثلاثة'],
                    ['ج', 'Jim (جـ · ـجـ · ـج)', '/dʒ/ like "j" in jam', 'جميل (jamil - beautiful)', 'جميل'],
                    ['ح', 'Ha (حـ · ـحـ · ـح)', '/ħ/ crisp pharyngeal h', 'حب (hubb - love)', 'حب'],
                    ['خ', 'Kha (خـ · ـخـ · ـخ)', '/x/ uvular kh', 'خبز (khubz - bread)', 'خبز'],
                    ['د', 'Dal (د · ـد)', '/d/ light dental d', 'درس (dars - lesson)', 'درس'],
                    ['ذ', 'Dhal (ذ · ـذ)', '/ð/ voiced "th" in this', 'ذهب (dhahab - gold)', 'ذهب'],
                    ['ر', 'Ra (ر · ـر)', '/r/ tapped r', 'رسالة (risala - letter)', 'رسالة'],
                    ['ز', 'Zay (ز · ـز)', '/z/', 'زيت (zayt - oil)', 'زيت'],
                    ['س', 'Sin (سـ · ـسـ · ـس)', '/s/', 'سلام (salam - peace)', 'سلام'],
                    ['ش', 'Shin (شـ · ـشـ · ـش)', '/ʃ/ like "sh"', 'شمس (shams - sun)', 'شمس'],
                    ['ص', 'Sad (صـ · ـصـ · ـص)', '/sˤ/ emphatic deep s', 'صباح (sabah - morning)', 'صباح'],
                    ['ض', 'Dad (ضـ · ـضـ · ـض)', '/dˤ/ emphatic deep d', 'ضوء (daw - light)', 'ضوء'],
                    ['ط', 'Ta (طـ · ـطـ · ـط)', '/tˤ/ emphatic deep t', 'طريق (tariq - road)', 'طريق'],
                    ['ظ', 'Zha (ظـ · ـظـ · ـظ)', '/ðˤ/ emphatic voiced th', 'ظهر (zuhr - noon)', 'ظهر'],
                    ['ع', 'Ayn (عـ · ـعـ · ـع)', '/ʕ/ voiced throat constriction', 'عربي (arabi - Arabic)', 'عربي'],
                    ['غ', 'Ghayn (غـ · ـغـ · ـغ)', '/ɣ/ French-like r/gh', 'غرفة (ghurfa - room)', 'غرفة'],
                    ['ف', 'Fa (فـ · ـفـ · ـف)', '/f/', 'فنجان (finjan - cup)', 'فنجان'],
                    ['ق', 'Qaf (قـ · ـقـ · ـق)', '/q/ deep uvular k', 'قهوة (qahwa - coffee)', 'قهوة'],
                    ['ك', 'Kaf (كـ · ـكـ · ـك)', '/k/', 'كتاب (kitab - book)', 'كتاب'],
                    ['ل', 'Lam (لـ · ـلـ · ـل)', '/l/', 'لغة (lugha - language)', 'لغة'],
                    ['م', 'Mim (مـ · ـمـ · ـم)', '/m/', 'ماء (ma - water)', 'ماء'],
                    ['ن', 'Nun (نـ · ـنـ · ـن)', '/n/', 'نور (nur - light)', 'نور'],
                    ['ه', 'Ha (هـ · ـهـ · ـه)', '/h/ soft English h', 'هواء (hawa - air)', 'هواء'],
                    ['و', 'Waw (و · ـو)', '/w/ or long /uː/', 'ورد (ward - rose)', 'ورد'],
                    ['ي', 'Ya (يـ · ـيـ · ـي)', '/j/ or long /iː/', 'يوم (yawm - day)', 'يوم'],
                ],
            }],
        },
        ja: {
            code: 'ja', pill: 'JA', name: 'Japanese', nativeName: '日本語 · Hiragana & Katakana',
            summary: 'Japanese has two 46-character phonetic syllabaries: Hiragana (native words & grammar endings) and Katakana (loanwords, names, & emphasis). Every character equals one crisp rhythmic beat (mora).',
            subTabs: [
                {
                    id: 'hiragana',
                    label: 'Hiragana (ひらがな · 46 + Voiced)',
                    sections: [
                        {
                            title: 'Basic Hiragana (Gojuon - 46 Characters)',
                            compactGrid: true,
                            items: [
                                ['あ', 'a', '/a/', 'あさ (morning)', 'あ'], ['い', 'i', '/i/', 'いぬ (dog)', 'い'], ['う', 'u', '/ɯ/', 'うみ (sea)', 'う'], ['え', 'e', '/e/', 'えき (station)', 'え'], ['お', 'o', '/o/', 'おちゃ (tea)', 'お'],
                                ['か', 'ka', '/ka/', 'かばん (bag)', 'か'], ['き', 'ki', '/ki/', 'きのう (yesterday)', 'き'], ['く', 'ku', '/kɯ/', 'くるま (car)', 'く'], ['け', 'ke', '/ke/', 'けさ (this morning)', 'け'], ['こ', 'ko', '/ko/', 'こども (child)', 'こ'],
                                ['さ', 'sa', '/sa/', 'さくら (cherry)', 'さ'], ['し', 'shi', '/ɕi/', 'しごと (work)', 'し'], ['す', 'su', '/sɯ/', 'すし (sushi)', 'す'], ['せ', 'se', '/se/', 'せんせい (teacher)', 'せ'], ['そ', 'so', '/so/', 'そら (sky)', 'そ'],
                                ['た', 'ta', '/ta/', 'たべる (eat)', 'た'], ['ち', 'chi', '/tɕi/', 'ちかい (near)', 'ち'], ['つ', 'tsu', '/tsɯ/', 'つくえ (desk)', 'つ'], ['て', 'te', '/te/', 'てがみ (letter)', 'て'], ['と', 'to', '/to/', 'ともだち (friend)', 'と'],
                                ['な', 'na', '/na/', 'なまえ (name)', 'な'], ['に', 'ni', '/ni/', 'にほん (Japan)', 'に'], ['ぬ', 'nu', '/nɯ/', 'ぬれる (get wet)', 'ぬ'], ['ね', 'ne', '/ne/', 'ねこ (cat)', 'ね'], ['の', 'no', '/no/', 'のむ (drink)', 'の'],
                                ['は', 'ha (wa)', '/ha/', 'はな (flower)', 'は'], ['ひ', 'hi', '/çi/', 'ひと (person)', 'ひ'], ['ふ', 'fu', '/ɸɯ/', 'ふゆ (winter)', 'ふ'], ['へ', 'he (e)', '/he/', 'へや (room)', 'へ'], ['ほ', 'ho', '/ho/', 'ほん (book)', 'ほ'],
                                ['ま', 'ma', '/ma/', 'まち (town)', 'ま'], ['み', 'mi', '/mi/', 'みず (water)', 'み'], ['む', 'mu', '/mɯ/', 'むずかしい', 'む'], ['め', 'me', '/me/', 'めがね (glasses)', 'め'], ['も', 'mo', '/mo/', 'もり (forest)', 'も'],
                                ['や', 'ya', '/ja/', 'やま (mountain)', 'や'], ['ゆ', 'yu', '/jɯ/', 'ゆき (snow)', 'ゆ'], ['よ', 'yo', '/jo/', 'よる (night)', 'よ'],
                                ['ら', 'ra', '/ɾa/', 'らいねん', 'ら'], ['り', 'ri', '/ɾi/', 'りんご (apple)', 'り'], ['る', 'ru', '/ɾɯ/', 'るす (away)', 'る'], ['れ', 're', '/ɾe/', 'れんしゅう', 'れ'], ['ろ', 'ro', '/ɾo/', 'ろく (six)', 'ろ'],
                                ['わ', 'wa', '/wa/', 'わたし (I)', 'わ'], ['を', 'o (wo)', '/o/ object particle', 'みずを (water)', 'を'], ['ん', 'n', '/ɴ/ full beat', 'ほん (book)', 'ん'],
                            ],
                        },
                        {
                            title: 'Dakuten (゛) & Handakuten (゜) Voiced Sounds',
                            compactGrid: true,
                            items: [
                                ['が', 'ga', '/ga/', 'がくせい', 'が'], ['ぎ', 'gi', '/gi/', 'ぎんこう', 'ぎ'], ['ぐ', 'gu', '/gɯ/', 'ぐあい', 'ぐ'], ['げ', 'ge', '/ge/', 'げんき', 'げ'], ['ご', 'go', '/go/', 'ごはん', 'ご'],
                                ['ざ', 'za', '/za/', 'ざっし', 'ざ'], ['じ', 'ji', '/dʑi/', 'じかん', 'じ'], ['ず', 'zu', '/zɯ/', 'ずぼん', 'ず'], ['ぜ', 'ze', '/ze/', 'ぜんぜん', 'ぜ'], ['ぞ', 'zo', '/zo/', 'かぞく', 'ぞ'],
                                ['だ', 'da', '/da/', 'だいがく', 'だ'], ['ぢ', 'ji', '/dʑi/', 'はなぢ', 'ぢ'], ['づ', 'zu', '/zɯ/', 'つづく', 'づ'], ['で', 'de', '/de/', 'でんしゃ', 'で'], ['ど', 'do', '/do/', 'どこ', 'ど'],
                                ['ば', 'ba', '/ba/', 'ばんごはん', 'ば'], ['び', 'bi', '/bi/', 'びょういん', 'び'], ['ぶ', 'bu', '/bɯ/', 'ぶんか', 'ぶ'], ['べ', 'be', '/be/', 'べんり', 'べ'], ['ぼ', 'bo', '/bo/', 'ぼうし', 'ぼ'],
                                ['ぱ', 'pa', '/pa/', 'ぱん', 'ぱ'], ['ぴ', 'pi', '/pi/', 'えんぴつ', 'ぴ'], ['ぷ', 'pu', '/pɯ/', 'きっぷ', 'ぷ'], ['ぺ', 'pe', '/pe/', 'ぺん', 'ぺ'], ['ぽ', 'po', '/po/', 'さんぽ', 'ぽ'],
                            ],
                        },
                    ],
                },
                {
                    id: 'katakana',
                    label: 'Katakana (カタカナ · 46 + Voiced)',
                    sections: [
                        {
                            title: 'Basic Katakana (Gojuon - 46 Characters)',
                            compactGrid: true,
                            items: [
                                ['ア', 'a', '/a/', 'アメリカ', 'ア'], ['イ', 'i', '/i/', 'イタリア', 'イ'], ['ウ', 'u', '/ɯ/', 'ウイスキー', 'ウ'], ['エ', 'e', '/e/', 'エレベーター', 'エ'], ['オ', 'o', '/o/', 'オレンジ', 'オ'],
                                ['カ', 'ka', '/ka/', 'カメラ', 'カ'], ['キ', 'ki', '/ki/', 'キッチン', 'キ'], ['ク', 'ku', '/kɯ/', 'クラス', 'ク'], ['ケ', 'ke', '/ke/', 'ケーキ', 'ケ'], ['コ', 'ko', '/ko/', 'コーヒー', 'コ'],
                                ['サ', 'sa', '/sa/', 'サラダ', 'サ'], ['シ', 'shi', '/ɕi/', 'シャツ', 'シ'], ['ス', 'su', '/sɯ/', 'スーパー', 'ス'], ['セ', 'se', '/se/', 'セーター', 'セ'], ['ソ', 'so', '/so/', 'ソファ', 'ソ'],
                                ['タ', 'ta', '/ta/', 'タクシー', 'タ'], ['チ', 'chi', '/tɕi/', 'チーズ', 'チ'], ['ツ', 'tsu', '/tsɯ/', 'ツアー', 'ツ'], ['テ', 'te', '/te/', 'テレビ', 'テ'], ['ト', 'to', '/to/', 'トイレ', 'ト'],
                                ['ナ', 'na', '/na/', 'ナイフ', 'ナ'], ['ニ', 'ni', '/ni/', 'ニュース', 'ニ'], ['ヌ', 'nu', '/nɯ/', 'ヌードル', 'ヌ'], ['ネ', 'ne', '/ne/', 'ネクタイ', 'ネ'], ['ノ', 'no', '/no/', 'ノート', 'ノ'],
                                ['ハ', 'ha', '/ha/', 'ハンバーガー', 'ハ'], ['ヒ', 'hi', '/çi/', 'ヒント', 'ヒ'], ['フ', 'fu', '/ɸɯ/', 'フォーク', 'フ'], ['ヘ', 'he', '/he/', 'ヘリコプター', 'ヘ'], ['ホ', 'ho', '/ho/', 'ホテル', 'ホ'],
                                ['マ', 'ma', '/ma/', 'マップ', 'マ'], ['ミ', 'mi', '/mi/', 'ミルク', 'ミ'], ['ム', 'mu', '/mɯ/', 'ムード', 'ム'], ['メ', 'me', '/me/', 'メニュー', 'メ'], ['モ', 'mo', '/mo/', 'モデル', 'モ'],
                                ['ヤ', 'ya', '/ja/', 'ヤード', 'ヤ'], ['ユ', 'yu', '/jɯ/', 'ユニフォーム', 'ユ'], ['ヨ', 'yo', '/jo/', 'ヨーグルト', 'ヨ'],
                                ['ラ', 'ra', '/ɾa/', 'ラーメン', 'ラ'], ['リ', 'ri', '/ɾi/', 'リスト', 'リ'], ['ル', 'ru', '/ɾɯ/', 'ルール', 'ル'], ['レ', 're', '/ɾe/', 'レストラン', 'レ'], ['ロ', 'ro', '/ɾo/', 'ロンドン', 'ロ'],
                                ['ワ', 'wa', '/wa/', 'ワイン', 'ワ'], ['ヲ', 'o', '/o/', 'rare particle', 'ヲ'], ['ン', 'n', '/ɴ/', 'パン (bread)', 'ン'],
                            ],
                        },
                        {
                            title: 'Katakana Voiced (Dakuten / Handakuten)',
                            compactGrid: true,
                            items: [
                                ['ガ', 'ga', '/ga/', 'ガス', 'ガ'], ['ギ', 'gi', '/gi/', 'ギター', 'ギ'], ['グ', 'gu', '/gɯ/', 'グループ', 'グ'], ['ゲ', 'ge', '/ge/', 'ゲーム', 'ゲ'], ['ゴ', 'go', '/go/', 'ゴルフ', 'ゴ'],
                                ['ザ', 'za', '/za/', 'ピザ', 'ザ'], ['ジ', 'ji', '/dʑi/', 'ジュース', 'ジ'], ['ズ', 'zu', '/zɯ/', 'チーズ', 'ズ'], ['ゼ', 'ze', '/ze/', 'ゼロ', 'ゼ'], ['ゾ', 'zo', '/zo/', 'ゾーン', 'ゾ'],
                                ['ダ', 'da', '/da/', 'ダンス', 'ダ'], ['ヂ', 'ji', '/dʑi/', 'rare', 'ヂ'], ['ヅ', 'zu', '/zɯ/', 'rare', 'ヅ'], ['デ', 'de', '/de/', 'デパート', 'デ'], ['ド', 'do', '/do/', 'ドア', 'ド'],
                                ['バ', 'ba', '/ba/', 'バス', 'バ'], ['ビ', 'bi', '/bi/', 'ビール', 'ビ'], ['ブ', 'bu', '/bɯ/', 'ブログ', 'ブ'], ['ベ', 'be', '/be/', 'ベッド', 'ベ'], ['ボ', 'bo', '/bo/', 'ボタン', 'ボ'],
                                ['パ', 'pa', '/pa/', 'パン', 'パ'], ['ピ', 'pi', '/pi/', 'ピアノ', 'ピ'], ['プ', 'pu', '/pɯ/', 'プレゼント', 'プ'], ['ペ', 'pe', '/pe/', 'ペン', 'ペ'], ['ポ', 'po', '/po/', 'ポスト', 'ポ'],
                            ],
                        },
                    ],
                },
            ],
        },
        ko: {
            code: 'ko', pill: 'KO', name: 'Korean', nativeName: '한국어 · Hangul (한글)',
            summary: 'Hangul is a featural alphabet of 14 basic consonants, 5 tense double consonants, 10 basic vowels, and 11 compound vowels stacked neatly into square syllable blocks (e.g. 한 = ㅎ + ㅏ + ㄴ).',
            sections: [
                {
                    title: '14 Basic Consonants (기본 자음)',
                    compactGrid: true,
                    items: [
                        ['ㄱ', 'giyeok (g / k)', '/k~g/', '가방 (bag)', '가'],
                        ['ㄴ', 'nieun (n)', '/n/', '나라 (country)', '나'],
                        ['ㄷ', 'digeut (d / t)', '/t~d/', '다리 (bridge)', '다'],
                        ['ㄹ', 'rieul (r / l)', '/ɾ~l/', '라디오 (radio)', '라'],
                        ['ㅁ', 'mieum (m)', '/m/', '마음 (heart)', '마'],
                        ['ㅂ', 'bieup (b / p)', '/p~b/', '바다 (sea)', '바'],
                        ['ㅅ', 'siot (s / sh)', '/s~ɕ/', '사람 (person)', '사'],
                        ['ㅇ', 'ieung (silent / ng)', 'silent initial, /ŋ/ final', '아이 (child)', '아'],
                        ['ㅈ', 'jieut (j / ch)', '/tɕ~dʑ/', '자주 (often)', '자'],
                        ['ㅊ', 'chieut (ch)', '/tɕʰ/ aspirated', '차 (tea/car)', '차'],
                        ['ㅋ', 'kieuk (k)', '/kʰ/ aspirated', '커피 (coffee)', '카'],
                        ['ㅌ', 'tieut (t)', '/tʰ/ aspirated', '택시 (taxi)', '타'],
                        ['ㅍ', 'pieup (p)', '/pʰ/ aspirated', '포도 (grape)', '파'],
                        ['ㅎ', 'hieut (h)', '/h/', '하늘 (sky)', '하'],
                    ],
                },
                {
                    title: '5 Tense Double Consonants (쌍자음)',
                    compactGrid: true,
                    items: [
                        ['ㄲ', 'ssang-giyeok (kk)', '/k͈/ tense k', '꽃 (flower)', '까'],
                        ['ㄸ', 'ssang-digeut (tt)', '/t͈/ tense t', '따뜻하다 (warm)', '따'],
                        ['ㅃ', 'ssang-bieup (pp)', '/p͈/ tense p', '빵 (bread)', '빠'],
                        ['ㅆ', 'ssang-siot (ss)', '/s͈/ tense s', '싸다 (cheap)', '싸'],
                        ['ㅉ', 'ssang-jieut (jj)', '/tɕ͈/ tense j', '짜다 (salty)', '짜'],
                    ],
                },
                {
                    title: '10 Basic Vowels (기본 모음)',
                    compactGrid: true,
                    items: [
                        ['ㅏ', 'a', '/a/ "ah"', '아침 (morning)', '아'],
                        ['ㅑ', 'ya', '/ja/ "yah"', '야구 (baseball)', '야'],
                        ['ㅓ', 'eo', '/ʌ/ "uh/aw"', '어머니 (mother)', '어'],
                        ['ㅕ', 'yeo', '/jʌ/ "yuh"', '여름 (summer)', '여'],
                        ['ㅗ', 'o', '/o/ rounded "oh"', '오늘 (today)', '오'],
                        ['ㅛ', 'yo', '/jo/ "yoh"', '요리 (cooking)', '요'],
                        ['ㅜ', 'u', '/u/ "oo"', '우유 (milk)', '우'],
                        ['ㅠ', 'yu', '/ju/ "yoo"', '유명하다 (famous)', '유'],
                        ['ㅡ', 'eu', '/ɯ/ unrounded oo', '음식 (food)', '으'],
                        ['ㅣ', 'i', '/i/ "ee"', '이름 (name)', '이'],
                    ],
                },
                {
                    title: '11 Compound Vowels (복합 모음)',
                    compactGrid: true,
                    items: [
                        ['ㅐ', 'ae', '/ɛ/ like "eh"', '개 (dog)', '애'],
                        ['ㅒ', 'yae', '/jɛ/', '얘기 (story)', '얘'],
                        ['ㅔ', 'e', '/e/ like "eh"', '세계 (world)', '에'],
                        ['ㅖ', 'ye', '/je/', '예 (yes)', '예'],
                        ['ㅘ', 'wa', '/wa/', '과일 (fruit)', '와'],
                        ['ㅙ', 'wae', '/wɛ/', '왜 (why)', '왜'],
                        ['ㅚ', 'oe', '/we/', '외국 (foreign)', '외'],
                        ['ㅝ', 'wo', '/wʌ/', '원 (won)', '워'],
                        ['ㅞ', 'we', '/we/', '웨딩 (wedding)', '웨'],
                        ['ㅟ', 'wi', '/wi/', '위 (above)', '위'],
                        ['ㅢ', 'ui', '/ɰi/', '의사 (doctor)', '의'],
                    ],
                },
            ],
        },
        es: {
            code: 'es', pill: 'ES', name: 'Spanish', nativeName: 'Alfabeto Español',
            summary: '27 letters (including signature Ñ) with 5 pure, unwavering vowels (a, e, i, o, u), silent H, and 3 core digraphs (ch, ll, rr).',
            sections: [
                {
                    title: '27 Letters (A - Z)',
                    items: [
                        ['A a', 'a', '/a/ pure "ah"', 'agua, amigo', 'agua'],
                        ['B b', 'be', '/b~β/', 'bueno, beber', 'bueno'],
                        ['C c', 'ce', '/k/ or /s~θ/ (e/i)', 'casa, ciudad', 'casa'],
                        ['D d', 'de', '/d~ð/', 'día, dónde', 'día'],
                        ['E e', 'e', '/e/ pure "eh"', 'escuela, español', 'escuela'],
                        ['F f', 'efe', '/f/', 'familia, fácil', 'familia'],
                        ['G g', 'ge', '/g/ or /x/ (e/i)', 'gato, gente', 'gato'],
                        ['H h', 'hache', 'ALWAYS silent!', 'hola, hora', 'hola'],
                        ['I i', 'i', '/i/ pure "ee"', 'isla, idea', 'idea'],
                        ['J j', 'jota', '/x/ crisp throat h', 'jugo, joven', 'jugo'],
                        ['K k', 'ka', '/k/ loanwords', 'kilo, kiwi', 'kilo'],
                        ['L l', 'ele', '/l/', 'libro, luna', 'libro'],
                        ['M m', 'eme', '/m/', 'mano, música', 'música'],
                        ['N n', 'ene', '/n/', 'noche, nuevo', 'noche'],
                        ['Ñ ñ', 'eñe', '/ɲ/ like "ny" in canyon', 'niño, español', 'español'],
                        ['O o', 'o', '/o/ pure "oh"', 'ojo, ocho', 'ocho'],
                        ['P p', 'pe', '/p/ unaspirated', 'pan, por favor', 'pan'],
                        ['Q q', 'cu', '/k/ (que, qui)', 'queso, quiero', 'queso'],
                        ['R r', 'erre', '/ɾ/ tap or /r/ trill', 'pero, rojo', 'rojo'],
                        ['S s', 'ese', '/s/', 'sol, sí', 'sol'],
                        ['T t', 'te', '/t/ dental', 'tiempo, café', 'tiempo'],
                        ['U u', 'u', '/u/ pure "oo"', 'uno, uva', 'uno'],
                        ['V v', 'uve', '/b~β/ like Spanish b', 'vida, venir', 'vida'],
                        ['W w', 'uve doble', '/w/ loanwords', 'wifi', 'wifi'],
                        ['X x', 'equis', '/ks/ or /x/', 'examen, México', 'examen'],
                        ['Y y', 'ye', '/ʝ/ or /i/', 'yo, ayer', 'ayer'],
                        ['Z z', 'zeta', '/s/ or /θ/', 'zapato, azul', 'zapato'],
                    ],
                },
                {
                    title: 'Key Spanish Digraphs',
                    items: [
                        ['Ch ch', 'che', '/tʃ/ like "ch"', 'chico, mucho', 'mucho'],
                        ['Ll ll', 'doble ele', '/ʝ/ like "y"', 'llamo, calle', 'calle'],
                        ['Rr rr', 'doble erre', '/r/ full rolled trill', 'perro, carro', 'perro'],
                    ],
                },
            ],
        },
        de: {
            code: 'de', pill: 'DE', name: 'German', nativeName: 'Deutsches Alphabet',
            summary: '26 Latin letters plus 3 umlauts (Ä, Ö, Ü) and Eszett (ß). Remember the Big 4 traps: W = v, V = f, Z = ts, and initial sp-/st- = shp-/sht-!',
            sections: [
                {
                    title: '26 Letters + Ä, Ö, Ü, ß',
                    items: [
                        ['A a', 'a', '/aː/ or /a/', 'Apfel, Abend', 'Abend'],
                        ['B b', 'be', '/b/ (final /p/)', 'Brot, Buch', 'Brot'],
                        ['C c', 'tse', '/ts/ or /k/', 'Café, Computer', 'Café'],
                        ['D d', 'de', '/d/ (final /t/)', 'Danke, Deutsch', 'Danke'],
                        ['E e', 'e', '/eː/ or final /ə/', 'Essen, bitte', 'Essen'],
                        ['F f', 'ef', '/f/', 'Freund, Fisch', 'Freund'],
                        ['G g', 'ge', '/g/ (final /k/)', 'gut, Tag', 'gut'],
                        ['H h', 'ha', '/h/ or lengthens vowel', 'Hallo, Uhr', 'Hallo'],
                        ['I i', 'i', '/iː/ or /ɪ/', 'ich, immer', 'immer'],
                        ['J j', 'jot', '/j/ like English "y"', 'ja, Jahr', 'Jahr'],
                        ['K k', 'ka', '/k/', 'Kaffee, kalt', 'Kaffee'],
                        ['L l', 'el', '/l/', 'lernen, Licht', 'lernen'],
                        ['M m', 'em', '/m/', 'Morgen, Musik', 'Morgen'],
                        ['N n', 'en', '/n/', 'Name, Nacht', 'Name'],
                        ['O o', 'o', '/oː/ or /ɔ/', 'Obst, oft', 'Obst'],
                        ['P p', 'pe', '/p/', 'Pizza, Park', 'Park'],
                        ['Q q', 'ku', '/kv/ (with u)', 'Quelle, Qualität', 'Quelle'],
                        ['R r', 'er', '/ʁ/ soft uvular r', 'Reise, rot', 'Reise'],
                        ['S s', 'es', '/z/ before vowel, /s/ end', 'Sonne, Haus', 'Sonne'],
                        ['T t', 'te', '/t/', 'Tag, Tee', 'Tee'],
                        ['U u', 'u', '/uː/ or /ʊ/', 'Uhr, und', 'Uhr'],
                        ['V v', 'fau', '/f/ in native words', 'Vater, viel', 'Vater'],
                        ['W w', 've', '/v/ ALWAYS like "v"', 'Wasser, wo', 'Wasser'],
                        ['X x', 'iks', '/ks/', 'Taxi, Text', 'Taxi'],
                        ['Y y', 'ypsilon', '/yː/ or /ʏ/', 'Typ, Yoga', 'Yoga'],
                        ['Z z', 'tset', '/ts/ ALWAYS "ts"', 'Zeit, Zug', 'Zeit'],
                        ['Ä ä', 'ä', '/ɛː/ like "eh"', 'Äpfel, spät', 'spät'],
                        ['Ö ö', 'ö', '/øː/ rounded "eh"', 'schön, möchte', 'schön'],
                        ['Ü ü', 'ü', '/yː/ rounded "ee"', 'müde, Tür', 'müde'],
                        ['ß', 'Eszett', '/s/ sharp voiceless s', 'Straße, heißen', 'Straße'],
                    ],
                },
            ],
        },
        tr: {
            code: 'tr', pill: 'TR', name: 'Turkish', nativeName: 'Türk Alfabesi',
            summary: '29 phonetic letters (8 vowels + 21 consonants - no Q, W, or X). Watch C = "j", Ç = "ch", Ş = "sh", Ğ = silent vowel lengthener, and dotless I vs. dotted İ.',
            sections: [{
                title: '29 Turkish Letters (A - Z)',
                items: [
                    ['A a', 'a', '/a/', 'araba, anne', 'araba'],
                    ['B b', 'be', '/b/', 'baba, bir', 'baba'],
                    ['C c', 'ce', '/dʒ/ like "j" in jam', 'cam, cuma', 'cuma'],
                    ['Ç ç', 'çe', '/tʃ/ like "ch"', 'çay, çok', 'çay'],
                    ['D d', 'de', '/d/', 'deniz, dört', 'deniz'],
                    ['E e', 'e', '/e/', 'ev, ekmek', 'ekmek'],
                    ['F f', 'fe', '/f/', 'fincan, fikir', 'fincan'],
                    ['G g', 'ge', '/g/', 'gün, güzel', 'güzel'],
                    ['Ğ ğ', 'yumuşak ge', 'lengthens prior vowel', 'dağ, yağmur', 'yağmur'],
                    ['H h', 'he', '/h/', 'hava, hayat', 'hava'],
                    ['I ı', 'ı', '/ɯ/ dotless back i', 'ışık, sıcak', 'sıcak'],
                    ['İ i', 'i', '/i/ dotted "ee"', 'iyi, İstanbul', 'iyi'],
                    ['J j', 'je', '/ʒ/ like "s" in measure', 'japon, garaj', 'garaj'],
                    ['K k', 'ke', '/k/', 'kahve, kitap', 'kahve'],
                    ['L l', 'le', '/l/', 'limon, lamba', 'limon'],
                    ['M m', 'me', '/m/', 'merhaba, masa', 'merhaba'],
                    ['N n', 'ne', '/n/', 'nasıl, ne', 'nasıl'],
                    ['O o', 'o', '/o/', 'okul, oda', 'okul'],
                    ['Ö ö', 'ö', '/œ/ rounded "eh"', 'öğrenci, örnek', 'örnek'],
                    ['P p', 'pe', '/p/', 'para, pazar', 'para'],
                    ['R r', 're', '/ɾ/ tapped r', 'renk, rahat', 'rahat'],
                    ['S s', 'se', '/s/', 'su, sabah', 'sabah'],
                    ['Ş ş', 'şe', '/ʃ/ like "sh"', 'şehir, şeker', 'şehir'],
                    ['T t', 'te', '/t/', 'teşekkür, tren', 'teşekkür'],
                    ['U u', 'u', '/u/', 'uçak, uzun', 'uzun'],
                    ['Ü ü', 'ü', '/y/ rounded "ee"', 'üzüm, üç', 'üzüm'],
                    ['V v', 've', '/v/', 'vakit, vatan', 'vakit'],
                    ['Y y', 'ye', '/j/ like "y"', 'yol, yeni', 'yeni'],
                    ['Z z', 'ze', '/z/', 'zaman, zor', 'zaman'],
                ],
            }],
        },
        it: {
            code: 'it', pill: 'IT', name: 'Italian', nativeName: 'Alfabeto Italiano',
            summary: '21 native Italian letters (plus 5 loanword letters J, K, W, X, Y). Hold double consonants clearly (pizza, caffè) and remember H is silent and hardens C/G before E or I!',
            sections: [
                {
                    title: '21 Native Letters + 5 Loan Letters',
                    items: [
                        ['A a', 'a', '/a/ pure "ah"', 'acqua, amico', 'acqua'],
                        ['B b', 'bi', '/b/', 'buono, bene', 'bene'],
                        ['C c', 'ci', '/k/ (a/o/u) or /tʃ/ (e/i)', 'caffè, ciao', 'ciao'],
                        ['D d', 'di', '/d/', 'domani, due', 'domani'],
                        ['E e', 'e', '/e/ or /ɛ/', 'espresso, sera', 'espresso'],
                        ['F f', 'effe', '/f/', 'famiglia, fare', 'famiglia'],
                        ['G g', 'gi', '/g/ (a/o/u) or /dʒ/ (e/i)', 'gatto, gelato', 'gelato'],
                        ['H h', 'acca', 'Silent (hardens chi/ghe)', 'ho, hotel, chi', 'hotel'],
                        ['I i', 'i', '/i/ pure "ee"', 'Italia, idea', 'Italia'],
                        ['L l', 'elle', '/l/', 'libro, luna', 'libro'],
                        ['M m', 'emme', '/m/', 'mare, musica', 'musica'],
                        ['N n', 'enne', '/n/', 'notte, nome', 'notte'],
                        ['O o', 'o', '/o/ or /ɔ/', 'oggi, otto', 'oggi'],
                        ['P p', 'pi', '/p/ unaspirated', 'pizza, pane', 'pizza'],
                        ['Q q', 'cu', '/kw/ (always with u)', 'questo, quattro', 'questo'],
                        ['R r', 'erre', '/r/ crisp trill/tap', 'Roma, rosso', 'Roma'],
                        ['S s', 'esse', '/s/ or /z/', 'sole, casa', 'sole'],
                        ['T t', 'ti', '/t/ dental', 'treno, tempo', 'treno'],
                        ['U u', 'u', '/u/ pure "oo"', 'uno, uomo', 'uno'],
                        ['V v', 'vu', '/v/', 'vino, venire', 'vino'],
                        ['Z z', 'zeta', '/ts/ or /dz/', 'pizza, zero', 'zero'],
                        ['J K W X Y', 'Loan letters', 'Foreign words only', 'jeans, kiwi, wifi, taxi, yogurt', 'taxi'],
                    ],
                },
                {
                    title: 'Key Italian Sound Clusters',
                    items: [
                        ['Ch / Gh', 'hard k / g', '/k/, /g/ before e, i', 'chi, che, spaghetti', 'spaghetti'],
                        ['Gn', 'enye', '/ɲ/ like Spanish ñ', 'gnocchi, bagno', 'gnocchi'],
                        ['Gl(i)', 'palatal l', '/ʎ/ like "lli" in million', 'famiglia, foglia', 'famiglia'],
                        ['Sc(e/i)', 'sh', '/ʃ/ before e, i', 'pesce, uscire', 'pesce'],
                    ],
                },
            ],
        },
        ru: {
            code: 'ru', pill: 'RU', name: 'Русский (Russian)', nativeName: 'Русский алфавит (Кириллица)',
            summary: '33 Cyrillic letters: 10 vowels (5 hard + 5 soft/iotated), 21 consonants, and 2 modifier signs (Ъ hard sign, Ь soft sign). Watch false friends: В = /v/, Н = /n/, Р = /r/, С = /s/, У = /u/, Х = /x/.',
            sections: [
                {
                    title: '10 Vowels (5 Hard & 5 Soft Pairs)',
                    items: [
                        ['А а', 'а (a)', '/a/ open "ah"', 'мама, да', 'мама'],
                        ['Я я', 'я (ya)', '/ja/ or softens consonant + /a/', 'яблоко, имя', 'яблоко'],
                        ['О о', 'о (o)', '/o/ stressed; /ɐ/ unstressed (akanye)', 'дом, молоко', 'молоко'],
                        ['Ё ё', 'ё (yo)', '/jo/ always stressed!', 'ёлка, всё', 'ёлка'],
                        ['У у', 'у (u)', '/u/ like "oo"', 'утро, друг', 'утро'],
                        ['Ю ю', 'ю (yu)', '/ju/ or softens + /u/', 'юг, люблю', 'люблю'],
                        ['Э э', 'э (e)', '/ɛ/ hard "eh"', 'это, экран', 'это'],
                        ['Е е', 'е (ye)', '/je/ or softens + /e/', 'лес, нет', 'нет'],
                        ['Ы ы', 'ы (yery)', '/ɨ/ back-high vowel (smile + "oo")', 'мы, сыр', 'сыр'],
                        ['И и', 'и (i)', '/i/ like "ee" (softens consonant)', 'мир, кино', 'мир'],
                    ],
                },
                {
                    title: '21 Consonants (Watch False Friends!)',
                    items: [
                        ['Б б', 'бэ (be)', '/b/ like "b"', 'банк, брат', 'брат'],
                        ['В в', 'вэ (ve)', '/v/ (NOT "b"!)', 'вода, вечер', 'вода'],
                        ['Г г', 'гэ (ge)', '/ɡ/ hard "g"', 'город, год', 'город'],
                        ['Д д', 'дэ (de)', '/d/ dental "d"', 'дом, день', 'дом'],
                        ['Ж ж', 'жэ (zhe)', '/ʐ/ always hard "zh" (measure)', 'жизнь, журнал', 'жизнь'],
                        ['З з', 'зэ (ze)', '/z/ like "z"', 'зима, завтра', 'зима'],
                        ['Й й', 'и краткое', '/j/ short "y" glide', 'мой, чай', 'чай'],
                        ['К к', 'ка (ka)', '/k/ unaspirated "k"', 'кофе, книга', 'кофе'],
                        ['Л л', 'эль (el)', '/l/ dark hard or soft /lʲ/', 'лампа, лето', 'лето'],
                        ['М м', 'эм (em)', '/m/ like "m"', 'море, метро', 'метро'],
                        ['Н н', 'эн (en)', '/n/ (NOT "h"!)', 'нос, ночь', 'ночь'],
                        ['П п', 'пэ (pe)', '/p/ unaspirated "p"', 'парк, привет', 'привет'],
                        ['Р р', 'эр (er)', '/r/ rolled "r" (NOT "p"!)', 'рука, Россия', 'Россия'],
                        ['С с', 'эс (es)', '/s/ always "s" (NOT "k"!)', 'слово, спасибо', 'спасибо'],
                        ['Т т', 'тэ (te)', '/t/ dental "t"', 'там, театр', 'театр'],
                        ['Ф ф', 'эф (ef)', '/f/ like "f"', 'фото, кофе', 'фото'],
                        ['Х х', 'ха (kha)', '/x/ breathy "kh" (loch)', 'хлеб, хорошо', 'хорошо'],
                        ['Ц ц', 'цэ (tse)', '/ts/ always hard "ts"', 'центр, цена', 'центр'],
                        ['Ч ч', 'че (che)', '/tɕ/ always soft "ch"', 'чай, час', 'час'],
                        ['Ш ш', 'ша (sha)', '/ʂ/ always hard "sh"', 'школа, шаг', 'школа'],
                        ['Щ щ', 'ща (shcha)', '/ɕː/ long soft "shch"', 'борщ, площадь', 'борщ'],
                    ],
                },
                {
                    title: '2 Modifier Signs (No Own Sound)',
                    items: [
                        ['Ъ ъ', 'твёрдый знак', 'Hard sign: keeps consonant hard before е/ё/ю/я', 'объект, съезд', 'объект'],
                        ['Ь ь', 'мягкий знак', 'Soft sign: palatalizes (softens) preceding consonant', 'мать, день, соль', 'день'],
                    ],
                },
            ],
        },
        pt: {
            code: 'pt', pill: 'PT', name: 'Português', nativeName: 'Alfabeto Português',
            summary: '26 Latin letters plus signature nasal vowels (ã, õ, ão), open/closed accents (á/â, é/ê, ó/ô), c-cedilla (ç), and smooth palatal digraphs (lh, nh, ch).',
            sections: [
                {
                    title: '26 Letters (A - Z)',
                    items: [
                        ['A a', 'á', '/a/ open or /ɐ/ reduced', 'água, casa', 'água'],
                        ['B b', 'bê', '/b/', 'bom, Brasil', 'bom'],
                        ['C c', 'cê', '/k/ (a,o,u) or /s/ (e,i)', 'café, cidade', 'café'],
                        ['D d', 'dê', '/d/ (often /dʒ/ before i in BR)', 'dia, dois', 'dia'],
                        ['E e', 'é / ê', '/ɛ/ open, /e/ closed, /i/ final', 'café, você', 'você'],
                        ['F f', 'efe', '/f/', 'falar, família', 'família'],
                        ['G g', 'gê', '/ɡ/ (a,o,u) or /ʒ/ (e,i)', 'gato, gente', 'gente'],
                        ['H h', 'agá', 'Silent at start of words', 'hora, hoje', 'hoje'],
                        ['I i', 'i', '/i/ crisp "ee"', 'ilha, amigo', 'amigo'],
                        ['J j', 'jota', '/ʒ/ like "s" in measure', 'janela, jardim', 'janela'],
                        ['K k', 'cá', '/k/ loanwords', 'kiwi, quilômetro', 'kiwi'],
                        ['L l', 'ele', '/l/ initial; /w/ at syllable end (BR)', 'livro, Brasil', 'Brasil'],
                        ['M m', 'eme', '/m/ initial; nasalizes vowel at end', 'mãe, bom', 'bom'],
                        ['N n', 'ene', '/n/ initial; nasalizes vowel at end', 'noite, vento', 'noite'],
                        ['O o', 'ó / ô', '/ɔ/ open, /o/ closed, /u/ final', 'olá, ovo', 'olá'],
                        ['P p', 'pê', '/p/ unaspirated', 'pão, praia', 'praia'],
                        ['Q q', 'quê', '/k/ or /kw/ with u', 'quero, quanto', 'quero'],
                        ['R r', 'erre', '/ɾ/ tap between vowels; /ʁ/ initial or rr', 'caro, carro, Rio', 'carro'],
                        ['S s', 'esse', '/s/ initial; /z/ between vowels', 'sol, casa', 'casa'],
                        ['T t', 'tê', '/t/ (often /tʃ/ before i in BR)', 'tempo, tia', 'tempo'],
                        ['U u', 'u', '/u/ pure "oo"', 'uva, um', 'uva'],
                        ['V v', 'vê', '/v/', 'vida, viagem', 'vida'],
                        ['W w', 'dáblio', '/w/ or /v/ loanwords', 'web, watt', 'web'],
                        ['X x', 'xis', '/ʃ/, /z/, /s/ or /ks/', 'xícara, exame', 'xícara'],
                        ['Y y', 'ípsilon', '/i/ loanwords', 'yoga', 'yoga'],
                        ['Z z', 'zê', '/z/ initial; /s/ or /ʃ/ final', 'zero, luz', 'zero'],
                    ],
                },
                {
                    title: 'Signature Diacritics, Nasals & Digraphs',
                    items: [
                        ['Ç ç', 'cê-cedilha', 'Always soft /s/ before a, o, u', 'coração, açúcar', 'coração'],
                        ['Ão / Õe / Ãe', 'nasal diphthongs', 'Rich nasal glide through nose + mouth', 'pão, não, mãe, corações', 'coração'],
                        ['É / Ê & Ó / Ô', 'open vs. closed', 'Acute (´) = open; Circumflex (^) = closed', 'café, você, avó, avô', 'avó'],
                        ['Lh', 'ele-agá', '/ʎ/ palatal "lli" in million', 'filho, trabalho, melhor', 'trabalho'],
                        ['Nh', 'ene-agá', '/ɲ/ like Spanish ñ', 'manhã, vinho, sonho', 'manhã'],
                        ['Ch', 'cê-agá', '/ʃ/ smooth "sh" (never "ch")', 'chá, chuva, chave', 'chuva'],
                    ],
                },
            ],
        },
    };

    const LANG_ORDER = ['en', 'id', 'ru', 'pt', 'az', 'ar', 'ja', 'ko', 'es', 'de', 'tr', 'it'];

    const FILTER_TO_ALPHA = {
        all: 'en', vowel: 'en', diphthong: 'en', consonant: 'en', difficult: 'en',
        indonesian: 'id', russian: 'ru', portuguese: 'pt', azerbaijani: 'az', arabic: 'ar', japanese: 'ja',
        korean: 'ko', spanish: 'es', german: 'de', turkish: 'tr', italian: 'it',
    };

    let activeView = 'phonemes'; // 'phonemes' | 'alphabets'
    let activeAlphaLang = null;  // null = picker, or lang code
    let activeSubTab = 'hiragana';

    function playAlphaItem(text, langCode, el) {
        document.querySelectorAll('.alpha-card.playing').forEach(c => c.classList.remove('playing'));
        if (el) el.classList.add('playing');
        if (window.TalkVanceAudio) {
            window.TalkVanceAudio.playText(text, langCode || 'en', 0.9, () => {
                if (el) el.classList.remove('playing');
            });
        } else if (el) {
            setTimeout(() => el.classList.remove('playing'), 500);
        }
    }

    function renderAlphabetCards(pack, sections) {
        return sections.map(sec => `
            <div class="alpha-sec-block">
                <h3 class="alpha-sec-title">${esc(sec.title)}</h3>
                <div class="alpha-grid ${sec.compactGrid ? 'compact-5' : ''} ${pack.rtl ? 'rtl-grid' : ''}">
                    ${sec.items.map((it, idx) => {
                        const [glyph, name, sound, example, speech] = it;
                        const safeSpeech = encodeURIComponent(speech || glyph);
                        return `
                            <button type="button" class="alpha-card" onclick="TalkVanceAlphabets.speak('${safeSpeech}', '${pack.code}', this)">
                                <div class="alpha-card-top">
                                    <span class="alpha-glyph">${esc(glyph)}</span>
                                    <span class="alpha-play-ico" aria-hidden="true">${SVG_VOL}</span>
                                </div>
                                <div class="alpha-name">${esc(name)}</div>
                                <div class="alpha-sound">${esc(sound)}</div>
                                <div class="alpha-ex">${esc(example)}</div>
                            </button>
                        `;
                    }).join('')}
                </div>
            </div>
        `).join('');
    }

    const ALPHA_SCRIPT_GLYPHS = {
        en: 'Aa', id: 'Aa', ru: 'АБВ', pt: 'ÃÇ', az: 'Əə', ar: 'عربي', ja: 'あ/ア',
        ko: '한글', es: 'Ññ', de: 'ÄÖÜ', tr: 'ÇŞĞ', it: 'ÀÈ',
    };

    function renderAlphaFlag(code, size) {
        if (window.TalkVanceIcons && typeof window.TalkVanceIcons.renderFlag === 'function') {
            return window.TalkVanceIcons.renderFlag(code, size || 22);
        }
        return `<span class="tv-lang-pill">${esc((code || '').toUpperCase())}</span>`;
    }

    function renderAlphabetsView() {
        const host = document.getElementById('alphabetsStudioView');
        if (!host) return;

        if (!activeAlphaLang) {
            host.innerHTML = `
                <div class="alpha-picker-head">
                    <h2>Choose a Language to Open Its Alphabet &amp; Script</h2>
                    <p>Tap any language card below to explore its full interactive alphabet, script chart, and native tap-to-hear audio.</p>
                </div>
                <div class="alpha-lang-grid-5">
                    ${LANG_ORDER.map(code => {
                        const p = ALPHABET_PACKS[code];
                        const scriptGlyph = ALPHA_SCRIPT_GLYPHS[code] || p.pill;
                        return `
                            <button type="button" class="alpha-lang-card" onclick="TalkVanceAlphabets.openLanguage('${code}')">
                                <div class="alpha-lang-card-top">
                                    <span class="alpha-lang-flag">${renderAlphaFlag(code, 46)}</span>
                                    <span class="alpha-lang-glyph-badge">${esc(scriptGlyph)}</span>
                                </div>
                                <div class="alpha-tile-name">${esc(p.name)}</div>
                                <div class="alpha-tile-sub">${esc(p.nativeName)}</div>
                                <span class="alpha-tile-cta"><span>Open Alphabet</span> <span class="tv-arrow-slide" aria-hidden="true">&rarr;</span></span>
                            </button>
                        `;
                    }).join('')}
                </div>
            `;
            return;
        }

        const pack = ALPHABET_PACKS[activeAlphaLang];
        if (!pack) {
            activeAlphaLang = null;
            renderAlphabetsView();
            return;
        }

        let sectionsHtml = '';
        let subTabsHtml = '';
        if (pack.subTabs && pack.subTabs.length) {
            const curTab = pack.subTabs.find(t => t.id === activeSubTab) || pack.subTabs[0];
            activeSubTab = curTab.id;
            subTabsHtml = `
                <div class="alpha-subtabs" role="tablist">
                    ${pack.subTabs.map(t => `
                        <button type="button" class="alpha-subtab-btn ${t.id === activeSubTab ? 'active' : ''}" onclick="TalkVanceAlphabets.setSubTab('${t.id}')">${esc(t.label)}</button>
                    `).join('')}
                </div>
            `;
            sectionsHtml = renderAlphabetCards(pack, curTab.sections);
        } else {
            sectionsHtml = renderAlphabetCards(pack, pack.sections);
        }

        host.innerHTML = `
            <div class="alpha-page-topbar">
                <button type="button" class="action-btn" onclick="TalkVanceAlphabets.backToPicker()">&larr; All Languages</button>
                <div class="alpha-page-heading">
                    ${renderAlphaFlag(pack.code, 38)}
                    <div>
                        <h2>${esc(pack.name)} &bull; ${esc(pack.nativeName)}</h2>
                        <p>${esc(pack.summary)}</p>
                    </div>
                </div>
                <button type="button" class="action-btn" onclick="TalkVanceAlphabets.switchView('phonemes')">Phonemes Soundboard &rarr;</button>
            </div>
            <div class="alpha-quick-switch">
                ${LANG_ORDER.map(c => {
                    const p = ALPHABET_PACKS[c];
                    return `<button type="button" class="alpha-qs-chip ${c === activeAlphaLang ? 'active' : ''}" onclick="TalkVanceAlphabets.openLanguage('${c}')">${renderAlphaFlag(c, 18)} <span>${esc(p.name)}</span></button>`;
                }).join('')}
            </div>
            ${subTabsHtml}
            ${sectionsHtml}
        `;
    }

    function updatePhonemeShortcutBanner(filterKey) {
        const bar = document.getElementById('phAlphabetShortcutBar');
        if (!bar) return;
        const langCode = FILTER_TO_ALPHA[filterKey];
        if (!langCode || activeView !== 'phonemes') {
            bar.classList.add('hidden');
            return;
        }
        const pack = ALPHABET_PACKS[langCode];
        if (!pack) {
            bar.classList.add('hidden');
            return;
        }
        bar.classList.remove('hidden');
        bar.innerHTML = `
            <div class="ph-alpha-shortcut-left">
                ${renderAlphaFlag(langCode, 24)}
                <span><strong>${esc(pack.name)} Alphabet &amp; Script Available:</strong> ${esc(pack.nativeName)}</span>
            </div>
            <button type="button" class="action-btn next-btn" onclick="TalkVanceAlphabets.openLanguage('${langCode}')">Open ${esc(pack.name)} Alphabet Page &rarr;</button>
        `;
    }

    function switchView(view) {
        activeView = view === 'alphabets' ? 'alphabets' : 'phonemes';
        const phBtn = document.getElementById('phModePhonemesBtn');
        const alBtn = document.getElementById('phModeAlphabetsBtn');
        if (phBtn) phBtn.classList.toggle('active', activeView === 'phonemes');
        if (alBtn) alBtn.classList.toggle('active', activeView === 'alphabets');

        const hideInAlpha = [
            document.querySelector('.phonics-toolbar'),
            document.getElementById('soundTypesDrawer'),
            document.querySelector('.ph-video-section'),
            document.getElementById('phonicsContainer'),
            document.getElementById('phAlphabetShortcutBar'),
        ];
        hideInAlpha.forEach(el => {
            if (!el) return;
            if (activeView === 'alphabets') el.classList.add('alpha-view-hidden');
            else el.classList.remove('alpha-view-hidden');
        });

        const alphaHost = document.getElementById('alphabetsStudioView');
        if (alphaHost) {
            alphaHost.classList.toggle('hidden', activeView !== 'alphabets');
            if (activeView === 'alphabets') renderAlphabetsView();
        }
    }

    window.TalkVanceAlphabets = {
        PACKS: ALPHABET_PACKS,
        switchView,
        openLanguage(code) {
            if (!ALPHABET_PACKS[code]) return;
            const changed = activeAlphaLang !== code;
            activeAlphaLang = code;
            activeSubTab = 'hiragana';
            switchView('alphabets');
            if (changed && window.TalkVanceAudio && typeof window.TalkVanceAudio.warmLanguage === 'function') {
                const pack = ALPHABET_PACKS[code];
                const firstSec = pack.subTabs ? pack.subTabs[0].sections[0] : pack.sections[0];
                const sampleChars = firstSec && firstSec.items ? firstSec.items.slice(0, 2).map(it => it[4] || it[0]) : [];
                window.TalkVanceAudio.warmLanguage(code, { mascot: 'mike', label: pack.name, texts: sampleChars });
            }
            document.getElementById('alphabetsStudioView')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
        backToPicker() {
            activeAlphaLang = null;
            renderAlphabetsView();
        },
        setSubTab(tabId) {
            activeSubTab = tabId;
            renderAlphabetsView();
        },
        onPhonemeFilterChange(filterKey) {
            updatePhonemeShortcutBanner(filterKey);
        },
        speak(encodedText, langCode, btnEl) {
            try {
                playAlphaItem(decodeURIComponent(encodedText), langCode, btnEl);
            } catch (e) {}
        },
        init() {
            const params = new URLSearchParams(window.location.search);
            const v = (params.get('view') || '').toLowerCase();
            const l = (params.get('lang') || '').toLowerCase();
            const isAlphaPath = (window.location.pathname || '').toLowerCase().startsWith('/alphabets');
            if (isAlphaPath || v === 'alphabets' || (l && ALPHABET_PACKS[l])) {
                if (l && ALPHABET_PACKS[l]) activeAlphaLang = l;
                switchView('alphabets');
            } else {
                updatePhonemeShortcutBanner('all');
            }
        },
    };

    document.addEventListener('DOMContentLoaded', () => {
        window.TalkVanceAlphabets.init();
    });
})();
