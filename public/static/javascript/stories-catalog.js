/**
 * TalkVance: Culturally Authentic Multi-Language Shadowing Stories Catalog
 * Languages: Japanese (ja), German (de), Spanish (es), Italian (it), Korean (ko)
 * English (en) and Azerbaijani (az) remain in their primary audio/glossary bundles.
 */
(function () {
    'use strict';

    window.STORY_LANGUAGES_META = [
        { code: 'en', pill: 'EN', name: 'English', meta: '2 Master Narrations' },
        { code: 'az', pill: 'AZ', name: 'Azərbaycan dili', meta: 'Molla Nəsrəddin Folktales' },
        { code: 'ja', pill: 'JA', name: 'Japanese', meta: '2 Cultural Stories' },
        { code: 'de', pill: 'DE', name: 'German', meta: '2 Cultural Stories' },
        { code: 'es', pill: 'ES', name: 'Spanish', meta: '2 Cultural Stories' },
        { code: 'it', pill: 'IT', name: 'Italian', meta: '2 Cultural Stories' },
        { code: 'ko', pill: 'KO', name: 'Korean', meta: '2 Cultural Stories' }
    ];

    window.MULTILANG_STORIES = {
        ja: [
            {
                id: 'ja_kyoto_tea',
                lang: 'ja',
                title: '京都の古い茶屋',
                title_en: 'The Old Teahouse in Kyoto',
                badge: 'Japanese · Kyoto Culture & Pitch Cadence',
                wordCount: '3 Paragraphs',
                duration: 'Native TTS',
                paragraphs: [
                    {
                        text: '秋の静かな夕方、美咲は京都の細い石畳の道を歩いていました。赤い紅葉が風に揺れ、古い木造の茶屋から温かいほうじ茶の香りが漂ってきます。',
                        en: 'On a quiet autumn evening, Misaki walked along a narrow cobblestone lane in Kyoto. Red maple leaves swayed in the breeze, and the warm aroma of roasted green tea drifted from an old wooden teahouse.'
                    },
                    {
                        text: 'のれんをくぐると、店主のおばあさんが穏やかな笑顔で迎えてくれました。窓の外では小さな庭の池に夕日が映り、時間がゆっくりと流れているように感じられました。',
                        en: 'Passing beneath the cloth curtain, the elderly shopkeeper welcomed her with a gentle smile. Outside the window, the setting sun reflected on a small garden pond, and time seemed to flow slowly.'
                    },
                    {
                        text: '美咲は湯気の立つ茶碗を両手で包みながら、一口ゆっくりと味わいました。忙しい毎日の中で、こうして季節の移ろいを感じるひとときこそが一番の贅沢だと気づいたのです。',
                        en: 'Holding the steaming teacup with both hands, Misaki took a slow sip. She realized that in the middle of busy daily life, taking a quiet moment to feel the changing seasons was the greatest luxury of all.'
                    }
                ]
            },
            {
                id: 'ja_kamakura_train',
                lang: 'ja',
                title: '海辺の小さな電車',
                title_en: 'The Little Train by the Sea',
                badge: 'Japanese · Everyday Rhythm & Mora Timing',
                wordCount: '3 Paragraphs',
                duration: 'Native TTS',
                paragraphs: [
                    {
                        text: '日曜日の朝、健太は緑色の小さな電車に乗って鎌倉へ向かいました。車窓から見える相模湾は朝の光を受けてきらきらと輝き、波の音が遠くから聞こえてくるようです。',
                        en: 'On Sunday morning, Kenta boarded the little green train heading toward Kamakura. Through the window, Sagami Bay sparkled in the morning light, and you could almost hear the waves in the distance.'
                    },
                    {
                        text: '駅を降りて海沿いの道を歩くと、焼きたてのパンを売る小さな店がありました。健太は温かいメロンパンを一つ買い、防波堤に腰を下ろして海風を感じました。',
                        en: 'Stepping off the station and walking along the coastal road, he found a small bakery selling fresh bread. Kenta bought a warm melonpan, sat on the seawall, and felt the ocean breeze.'
                    },
                    {
                        text: '水平線の向こうにはうっすらと富士山の姿が見えました。新しい一週間を始める前に、海と山の景色が彼の心を静かに整えてくれたのです。',
                        en: 'Beyond the horizon, the silhouette of Mount Fuji appeared faintly. Before beginning a new week, the view of the sea and mountains quietly refreshed his mind.'
                    }
                ]
            }
        ],
        de: [
            {
                id: 'de_schwarzwald',
                lang: 'de',
                title: 'Ein Morgen im Schwarzwald',
                title_en: 'A Morning in the Black Forest',
                badge: 'German · Ch-Sounds & Crisp Consonants',
                wordCount: '3 Paragraphs',
                duration: 'Native TTS',
                paragraphs: [
                    {
                        text: 'Früh am Morgen lag ein leichter Nebel über den hohen Tannen des Schwarzwalds. Lukas öffnete das Holzfenster seiner kleinen Hütte und atmete die kühle, klare Bergluft tief ein.',
                        en: 'Early in the morning, a light mist rested over the tall fir trees of the Black Forest. Lukas opened the wooden window of his small cabin and breathed in the cool, crisp mountain air.'
                    },
                    {
                        text: 'Auf dem Weg ins Dorf hörte er das leise Plätschern eines klaren Gebirgsbachs und das regelmäßige Schlagen der alten Kirchturmuhr. Im Bäckerladen duftete es schon nach frischen Brezeln und warmem Roggenbrot.',
                        en: 'On the path into the village, he heard the soft babbling of a clear mountain stream and the steady chime of the old church clock. Inside the bakery, it already smelled of fresh pretzels and warm rye bread.'
                    },
                    {
                        text: 'Mit einer Tüte noch warmer Brötchen ging Lukas langsam zurück in die Sonne. Hier zwischen Wald und Bergen fand er genau die Ruhe, die ihm in der großen Stadt oft fehlte.',
                        en: 'With a bag of still-warm rolls, Lukas walked slowly back into the sunlight. Here between the forest and the mountains, he found the exact calm he often missed in the big city.'
                    }
                ]
            },
            {
                id: 'de_bremen_musik',
                lang: 'de',
                title: 'Musik am Marktplatz von Bremen',
                title_en: 'Music at the Bremen Market Square',
                badge: 'German · Umlauts (ä, ö, ü) & Rhythm',
                wordCount: '3 Paragraphs',
                duration: 'Native TTS',
                paragraphs: [
                    {
                        text: 'Am späten Nachmittag füllte sich der historische Marktplatz in Bremen mit goldenem Licht. Vor dem Rathaus standen einige Besucher neben der berühmten Bronzestatue der Bremer Stadtmusikanten.',
                        en: 'In the late afternoon, the historic market square in Bremen filled with golden light. In front of the town hall, several visitors stood beside the famous bronze statue of the Bremen Town Musicians.'
                    },
                    {
                        text: 'Plötzlich begann ein junger Straßenmusiker auf seiner Geige eine fröhliche Melodie zu spielen. Kinder blieben stehen, hörten neugierig zu und klatschten im Takt zur Musik.',
                        en: 'Suddenly, a young street musician began playing a cheerful melody on his violin. Children stopped, listened curiously, and clapped along in rhythm with the music.'
                    },
                    {
                        text: 'Clara lächelte, während sie ihren heißen Kaffee trank. Eine alte Geschichte und ein einfaches Lied hatten für ein paar Minuten alle Menschen auf dem Platz miteinander verbunden.',
                        en: 'Clara smiled while drinking her hot coffee. An old story and a simple song had brought everyone on the square together for a few minutes.'
                    }
                ]
            }
        ],
        es: [
            {
                id: 'es_granada_guitarra',
                lang: 'es',
                title: 'La Guitarra de Granada',
                title_en: 'The Guitar of Granada',
                badge: 'Spanish · Rolled R & Clear Five-Vowel Cadence',
                wordCount: '3 Paragraphs',
                duration: 'Native TTS',
                paragraphs: [
                    {
                        text: 'Al caer la tarde en el barrio del Albaicín, las paredes blancas de Granada se teñían de naranja y rosa. Mateo subía despacio por las calles empedradas con su vieja guitarra de madera.',
                        en: 'As evening fell in the Albaicin neighborhood, the white walls of Granada turned orange and pink. Mateo walked slowly up the cobblestone streets carrying his old wooden guitar.'
                    },
                    {
                        text: 'Al llegar al mirador, se sentó frente a las torres rojizas de la Alhambra y comenzó a tocar un ritmo suave. El sonido claro de las cuerdas viajó por el aire tibio y atrajo a varios vecinos.',
                        en: 'Arriving at the viewpoint, he sat facing the reddish towers of the Alhambra and began to play a gentle rhythm. The clear sound of the strings traveled through the warm air and drew several neighbors.'
                    },
                    {
                        text: 'Cuando terminó la última nota, todos aplaudieron con una sonrisa sincera. Mateo comprendió que la música verdadera no necesita un gran escenario, solo un lugar abierto y el corazón dispuesto.',
                        en: 'When the final note ended, everyone applauded with a sincere smile. Mateo understood that true music does not need a grand stage, only an open place and a willing heart.'
                    }
                ]
            },
            {
                id: 'es_mercado_valencia',
                lang: 'es',
                title: 'Una Mañana en el Mercado',
                title_en: 'A Morning at the Market',
                badge: 'Spanish · Everyday Intonation & Linking',
                wordCount: '3 Paragraphs',
                duration: 'Native TTS',
                paragraphs: [
                    {
                        text: 'Cada sábado temprano, Sofía acompañaba a su abuela al mercado central de Valencia. Bajo las altas vidrieras de colores, los puestos brillaban con naranjas frescas, tomates maduros y ramas de romero.',
                        en: 'Every Saturday morning, Sofia accompanied her grandmother to the central market of Valencia. Beneath the tall stained-glass windows, the stalls shone with fresh oranges, ripe tomatoes, and sprigs of rosemary.'
                    },
                    {
                        text: 'Los vendedores saludaban a cada cliente por su nombre y ofrecían pequeños trozos de fruta para probar. Entre risas y conversaciones rápidas, Sofía aprendía a elegir los mejores ingredientes de la temporada.',
                        en: 'The vendors greeted each customer by name and offered small slices of fruit to taste. Amid laughter and lively conversations, Sofia learned how to pick the finest ingredients of the season.'
                    },
                    {
                        text: 'Al volver a casa con las bolsas llenas, la cocina se llenaba enseguida de aromas familiares. Para ella, esas mañanas en el mercado eran la mejor manera de celebrar la vida cotidiana.',
                        en: 'Returning home with full bags, the kitchen soon filled with familiar aromas. For her, those mornings at the market were the finest way to celebrate everyday life.'
                    }
                ]
            }
        ],
        it: [
            {
                id: 'it_panettiere_firenze',
                lang: 'it',
                title: 'Il Panettiere di Firenze',
                title_en: 'The Baker of Florence',
                badge: 'Italian · Double Consonants & Musical Cadence',
                wordCount: '3 Paragraphs',
                duration: 'Native TTS',
                paragraphs: [
                    {
                        text: 'Prima ancora che sorgesse il sole su Firenze, il piccolo forno di Lorenzo era già pieno di luce e calore. Il profumo del pane appena sfornato usciva sulla strada silenziosa e svegliava lentamente il quartiere.',
                        en: 'Even before the sun rose over Florence, Lorenzo\'s small bakery was already full of light and warmth. The scent of freshly baked bread drifted onto the quiet street and gently woke the neighborhood.'
                    },
                    {
                        text: 'Alle sette arrivavano i primi clienti: studenti di corsa, nonni gentili e commercianti della piazza vicina. Lorenzo salutava tutti con calma, offrendo sempre una parola cordiale insieme a una fetta di schiacciata calda.',
                        en: 'At seven the first customers arrived: rushing students, kind grandparents, and shopkeepers from the nearby square. Lorenzo greeted everyone calmly, always offering a warm word along with a slice of hot schiacciata.'
                    },
                    {
                        text: 'Guardando il ponte illuminato dal mattino, Lorenzo si sentiva profondamente grato per il suo mestiere antico. Ogni giorno ricominciava con farina sulle mani e il piacere semplice di nutrire la sua comunità.',
                        en: 'Looking at the bridge lit by the morning sun, Lorenzo felt deeply grateful for his ancient craft. Each day began anew with flour on his hands and the simple joy of feeding his community.'
                    }
                ]
            },
            {
                id: 'it_sera_venezia',
                lang: 'it',
                title: 'Una Sera sul Canal Grande',
                title_en: 'An Evening on the Grand Canal',
                badge: 'Italian · Gl/Gn Sounds & Pure Vowels',
                wordCount: '3 Paragraphs',
                duration: 'Native TTS',
                paragraphs: [
                    {
                        text: 'Quando il vento della sera soffia leggero su Venezia, le luci dei palazzi antichi tremano sull\'acqua scura del canale. Giulia camminava lentamente verso il ponte di Rialto ascoltando il suono dolce delle onde.',
                        en: 'When the evening breeze blows softly across Venice, the lights of the historic palaces shimmer on the dark water of the canal. Giulia walked slowly toward the Rialto Bridge listening to the gentle sound of the waves.'
                    },
                    {
                        text: 'In una piccola piazzetta lontana dalla folla, un anziano pittore raccoglieva i suoi pennelli dopo una giornata di lavoro. Sul suo cavalletto brillavano i colori caldi del tramonto veneziano.',
                        en: 'In a small square far from the crowds, an elderly painter was gathering his brushes after a day of work. On his easel shone the warm colors of the Venetian sunset.'
                    },
                    {
                        text: 'Giulia si fermò ad ammirare il quadro per qualche istante e ringraziò il pittore con un sorriso. Quella città fatta di pietra e acqua sapeva trasformare ogni passeggiata in un ricordo indimenticabile.',
                        en: 'Giulia paused to admire the painting for a moment and thanked the painter with a smile. That city made of stone and water knew how to turn every walk into an unforgettable memory.'
                    }
                ]
            }
        ],
        ko: [
            {
                id: 'ko_bukchon_morning',
                lang: 'ko',
                title: '북촌 한옥마을의 아침',
                title_en: 'Morning in Bukchon Hanok Village',
                badge: 'Korean · Clear Vowels & Batchim Linking',
                wordCount: '3 Paragraphs',
                duration: 'Native TTS',
                paragraphs: [
                    {
                        text: '이른 아침 햇살이 서울 북촌 한옥마을의 기와지붕 위로 부드럽게 내려앉았습니다. 지민은 따뜻한 유자차를 한 잔 들고 조용한 골목길을 천천히 걸어 올라갔습니다.',
                        en: 'Early morning sunlight settled softly over the tiled roofs of Bukchon Hanok Village in Seoul. Holding a warm cup of yuja tea, Jimin walked slowly up the quiet alley.'
                    },
                    {
                        text: '오래된 나무 대문 너머로 은은한 바람 소리가 들렸고, 언덕 꼭대기에 서자 저 멀리 현대적인 도심의 건물들이 한눈에 들어왔습니다. 과거와 현재가 한 풍경 속에 자연스럽게 어우러져 있었습니다.',
                        en: 'A gentle breeze rustled beyond the old wooden gates, and standing at the top of the hill, the modern city skyline came into view all at once. Past and present blended naturally into a single landscape.'
                    },
                    {
                        text: '지민은 깊은 숨을 들이마시며 오늘 하루를 차분하게 시작하기로 마음먹었습니다. 익숙한 도시라도 천천히 걸으면 늘 새로운 아름다움을 발견할 수 있다는 것을 다시 느꼈습니다.',
                        en: 'Taking a deep breath, Jimin decided to start the day calmly. She felt once again that even in a familiar city, walking slowly always reveals new beauty.'
                    }
                ]
            },
            {
                id: 'ko_jeju_sea',
                lang: 'ko',
                title: '제주의 푸른 바다와 돌담길',
                title_en: 'The Blue Sea and Stone Walls of Jeju',
                badge: 'Korean · Natural Intonation & Connectors',
                wordCount: '3 Paragraphs',
                duration: 'Native TTS',
                paragraphs: [
                    {
                        text: '봄바람이 불어오는 제주도의 해안 마을에는 검은 현무암으로 쌓은 낮은 돌담이 길게 이어져 있습니다. 민수는 자전거를 세우고 에메랄드빛으로 반짝이는 바다를 한참 동안 바라보았습니다.',
                        en: 'In a coastal village on Jeju Island where spring breezes blow, low stone walls built of black basalt stretch along the path. Minsu parked his bicycle and gazed for a long while at the sparkling emerald sea.'
                    },
                    {
                        text: '바닷가에서는 오랜 세월 바다와 함께 살아온 해녀 할머니들이 밝은 목소리로 이야기를 나누고 있었습니다. 파도 소리와 웃음소리가 어우러져 마을 전체가 생기로 가득했습니다.',
                        en: 'By the shore, veteran haenyeo divers who had lived alongside the ocean for decades chatted in bright voices. The sound of waves and laughter blended together, filling the entire village with warmth.'
                    },
                    {
                        text: '돌담 너머로 노란 유채꽃이 바람에 흔들릴 때, 민수는 카메라 대신 두 눈으로 그 장면을 오래 기억하기로 했습니다. 제주의 바다는 언제나 지친 마음을 넓게 열어 주었습니다.',
                        en: 'As yellow canola flowers swayed beyond the stone wall, Minsu chose to remember the scene with his own eyes instead of a camera. The sea of Jeju always opened wide a tired heart.'
                    }
                ]
            }
        ]
    };
})();
