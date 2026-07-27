-- Seed starter curriculum for the MVP

INSERT INTO lessons (slug, title, title_it, description, level, sort_order) VALUES
	('greetings', 'Greetings', 'Saluti', 'Say hello, goodbye, and thank you like a local.', 'A1', 1),
	('cafe', 'At the café', 'Al bar', 'Order coffee and small bites with confidence.', 'A1', 2),
	('numbers', 'Numbers 1–10', 'Numeri 1–10', 'Count, ask prices, and catch train platforms.', 'A1', 3),
	('travel', 'Getting around', 'In viaggio', 'Ask for directions and navigate stations.', 'A2', 4);

INSERT INTO words (lesson_id, italian, english, example_it, example_en, part_of_speech, audio_hint) VALUES
	(1, 'ciao', 'hello / bye', 'Ciao! Come stai?', 'Hi! How are you?', 'interjection', 'CHAH-oh'),
	(1, 'buongiorno', 'good morning', 'Buongiorno, signora.', 'Good morning, ma''am.', 'interjection', 'bwohn-JOR-noh'),
	(1, 'buonasera', 'good evening', 'Buonasera a tutti.', 'Good evening, everyone.', 'interjection', 'bwoh-nah-SEH-rah'),
	(1, 'arrivederci', 'goodbye', 'Arrivederci e grazie!', 'Goodbye and thank you!', 'interjection', 'ah-ree-veh-DEHR-chee'),
	(1, 'grazie', 'thank you', 'Grazie mille!', 'Thank you so much!', 'interjection', 'GRAHT-tsyeh'),
	(1, 'prego', 'you''re welcome', 'Prego, di niente.', 'You''re welcome, it''s nothing.', 'interjection', 'PREH-goh'),
	(1, 'per favore', 'please', 'Un caffè, per favore.', 'A coffee, please.', 'phrase', 'pehr fah-VOH-reh'),
	(1, 'scusi', 'excuse me (formal)', 'Scusi, dov''è la stazione?', 'Excuse me, where is the station?', 'verb', 'SKOO-zee');

INSERT INTO words (lesson_id, italian, english, example_it, example_en, part_of_speech, audio_hint) VALUES
	(2, 'un caffè', 'an espresso', 'Vorrei un caffè.', 'I''d like an espresso.', 'noun', 'oon kahf-FEH'),
	(2, 'un cappuccino', 'a cappuccino', 'Un cappuccino, per favore.', 'A cappuccino, please.', 'noun', 'kahp-poo-CHEE-noh'),
	(2, 'un cornetto', 'a croissant', 'Un cornetto alla crema.', 'A cream croissant.', 'noun', 'kor-NET-toh'),
	(2, 'il conto', 'the bill', 'Il conto, per favore.', 'The bill, please.', 'noun', 'eel KON-toh'),
	(2, 'acqua', 'water', 'Dell''acqua naturale, grazie.', 'Still water, please.', 'noun', 'AH-kwah'),
	(2, 'zucchero', 'sugar', 'Con poco zucchero.', 'With a little sugar.', 'noun', 'TSOOK-keh-roh'),
	(2, 'vorrei', 'I would like', 'Vorrei un tè caldo.', 'I would like a hot tea.', 'verb', 'vor-RAY'),
	(2, 'quanto costa?', 'how much does it cost?', 'Quanto costa il cornetto?', 'How much is the croissant?', 'phrase', 'KWAHN-toh KOS-tah');

INSERT INTO words (lesson_id, italian, english, example_it, example_en, part_of_speech, audio_hint) VALUES
	(3, 'uno', 'one', 'Uno, due, tre…', 'One, two, three…', 'number', 'OO-noh'),
	(3, 'due', 'two', 'Due biglietti, per favore.', 'Two tickets, please.', 'number', 'DOO-eh'),
	(3, 'tre', 'three', 'Tre euro, grazie.', 'Three euros, thanks.', 'number', 'treh'),
	(3, 'quattro', 'four', 'Binario quattro.', 'Platform four.', 'number', 'KWAHT-troh'),
	(3, 'cinque', 'five', 'Sono le cinque.', 'It''s five o''clock.', 'number', 'CHEEN-kweh'),
	(3, 'sei', 'six', 'Sei persone.', 'Six people.', 'number', 'say'),
	(3, 'sette', 'seven', 'Sette giorni.', 'Seven days.', 'number', 'SET-teh'),
	(3, 'otto', 'eight', 'Otto euro.', 'Eight euros.', 'number', 'OT-toh'),
	(3, 'nove', 'nine', 'Nove e mezza.', 'Nine thirty.', 'number', 'NOH-veh'),
	(3, 'dieci', 'ten', 'Dieci minuti.', 'Ten minutes.', 'number', 'DYEH-chee');

INSERT INTO words (lesson_id, italian, english, example_it, example_en, part_of_speech, audio_hint) VALUES
	(4, 'dove?', 'where?', 'Dove si trova il museo?', 'Where is the museum?', 'adverb', 'DOH-veh'),
	(4, 'a sinistra', 'to the left', 'Giri a sinistra.', 'Turn left.', 'phrase', 'ah see-NEES-trah'),
	(4, 'a destra', 'to the right', 'Poi a destra.', 'Then to the right.', 'phrase', 'ah DES-trah'),
	(4, 'dritto', 'straight ahead', 'Sempre dritto.', 'Straight ahead.', 'adverb', 'DREET-toh'),
	(4, 'la stazione', 'the station', 'La stazione è vicina.', 'The station is nearby.', 'noun', 'stah-TSYOH-neh'),
	(4, 'il biglietto', 'the ticket', 'Un biglietto per Firenze.', 'A ticket to Florence.', 'noun', 'beel-LYET-toh'),
	(4, 'il treno', 'the train', 'Il treno parte alle nove.', 'The train leaves at nine.', 'noun', 'eel TREH-noh'),
	(4, 'quanto lontano?', 'how far?', 'È quanto lontano?', 'How far is it?', 'phrase', 'KWAHN-toh lon-TAH-noh');
