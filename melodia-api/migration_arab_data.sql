
USE melodia;

SET NAMES utf8mb4;

-- Supprimer les anciennes donnees
DELETE FROM morceau;
DELETE FROM album;
DELETE FROM artiste;
DELETE FROM genre;

-- Reset auto increment
ALTER TABLE morceau AUTO_INCREMENT = 1;
ALTER TABLE album AUTO_INCREMENT = 1;
ALTER TABLE artiste AUTO_INCREMENT = 1;
ALTER TABLE genre AUTO_INCREMENT = 1;


INSERT INTO genre (nom, description, couleur) VALUES
('Tarab', 'Musique arabe classique et orientale traditionnelle', '#e74c3c'),
('Pop Arabe', 'Pop moderne arabe contemporaine', '#3498db'),
('Rai', 'Musique rai maghrebine et ses derives', '#e67e22'),
('Chaabi', 'Musique populaire tunisienne et maghrebine', '#9b59b6'),
('Malouf', 'Musique andalouse tunisienne traditionnelle', '#f39c12'),
('Dabke', 'Rythmes levantins et danses traditionnelles', '#1abc9c'),
('Rap Arabe', 'Hip-hop et rap arabe contemporain', '#e91e63'),
('Mezwed', 'Musique festive tunisienne traditionnelle', '#4caf50'),
('Khaliji', 'Musique du Golfe arabique', '#ff9800'),
('Andalusi', 'Heritage musical arabo-andalou', '#607d8b');

-- ============================================================
-- ARTISTES ARABES
-- ============================================================
INSERT INTO artiste (nom, bio, photo, pays) VALUES
('Saber Rebai', 'Superstar tunisienne de la chanson arabe, connu pour sa voix puissante et ses performances electrisantes. Saber est l''un des artistes les plus celebres du monde arabe avec des dizaines d''albums a succes.', 'https://i.imgur.com/5tYfXsP.jpg', 'Tunisie'),
('Latifa', 'Icone de la musique arabe, Latifa est une chanteuse et actrice tunisienne de renommee internationale. Sa voix veloutee et son elegance en font une reference de la chanson orientale.', 'https://i.imgur.com/8KjN3Rv.jpg', 'Tunisie'),
('Fairuz', 'Legende vivante de la musique libanaise et arabe. Fairuz est consideree comme l''une des plus grandes voix du monde arabe, avec une carriere s''etalant sur plus de 60 ans.', 'https://i.imgur.com/QvR5T9a.jpg', 'Liban'),
('Amr Diab', 'Le pere de la pop arabe moderne. Amr Diab est le chanteur egyptien le plus vendu de tous les temps, pionnier du son mediterraneen melange a la musique arabe.', 'https://i.imgur.com/LmW7Xqp.jpg', 'Egypte'),
('Emel Mathlouthi', 'Chanteuse et compositrice tunisienne engagee, connue pour sa fusion unique entre musique traditionnelle arabe, folk et electro. Figure de la revolution tunisienne.', 'https://i.imgur.com/9pRvX2k.jpg', 'Tunisie'),
('Kadhem Al Saher', 'Le Caesar de la chanson arabe, Kadhem est un compositeur et chanteur irakien legendaire. Ses compositions poetiques et sa voix majestueuse ont conquis le monde arabe entier.', 'https://i.imgur.com/xW5kJ2m.jpg', 'Irak'),
('Nancy Ajram', 'Superstar libanaise de la pop arabe, Nancy Ajram est l''une des artistes les plus influentes de sa generation avec des hits incontournables qui ont marque la musique arabe.', 'https://i.imgur.com/3dF7hYp.jpg', 'Liban'),
('Lotfi Bouchnak', 'Maitre du Malouf tunisien et virtuose du chant arabe classique. Lotfi Bouchnak est un tresor vivant de la musique tunisienne et ambassadeur du patrimoine musical arabe.', 'https://i.imgur.com/kR2mN5v.jpg', 'Tunisie');

-- ============================================================
-- ALBUMS
-- ============================================================
INSERT INTO album (titre, dateSortie, pochette, idArtiste, idGenre, description) VALUES
-- Saber Rebai
('Enta El Ghali', '2024-06-15', 'https://i.imgur.com/WxP3kLm.jpg', 1, 2, 'Album pop arabe de Saber Rebai melant modernite et tradition orientale, avec des hits qui ont enflamme les charts arabes.'),
('Layali Tunis', '2023-09-20', 'https://i.imgur.com/7YzR4hN.jpg', 1, 1, 'Album hommage a la Tunisie, melant Malouf traditionnel et arrangements modernes pour un voyage musical unique.'),
-- Latifa
('Hiya Di Hayati', '2024-03-10', 'https://i.imgur.com/pQ8sV2x.jpg', 2, 2, 'Dernier album studio de Latifa, un melange subtil de pop arabe et de ballades emotionnelles.'),
-- Fairuz
('Bint El Harass', '2023-12-01', 'https://i.imgur.com/mD5xK9w.jpg', 3, 1, 'Collection des plus belles pieces de Fairuz, un tresor de la musique libanaise et arabe classique.'),
-- Amr Diab
('Kol Hayati', '2025-01-20', 'https://i.imgur.com/nL6yT3v.jpg', 4, 2, 'Nouvel album pop d''Amr Diab avec des sonoritees mediterraneennes modernes et des rythmes entrainants.'),
-- Emel Mathlouthi
('Tounes El Khadra', '2024-11-05', 'https://i.imgur.com/rH4wQ7j.jpg', 5, 2, 'Album fusionnant musique electronique et heritage tunisien, portant un message de liberte et d''espoir.'),
-- Kadhem Al Saher
('Qissati', '2024-07-15', 'https://i.imgur.com/sK9pL2m.jpg', 6, 1, 'Album poetique de Kadhem Al Saher, chaque chanson raconte une histoire d''amour a travers les mots de Nizar Qabbani.'),
-- Nancy Ajram
('Aam Bet3alla2 Feek', '2025-02-14', 'https://i.imgur.com/tM3nP8x.jpg', 7, 2, 'Album pop libanais vibrant, melant dance arabe et ballades romantiques pour la Saint-Valentin.'),
-- Lotfi Bouchnak
('Malouf Tunisien', '2023-05-01', 'https://i.imgur.com/vN7qR5w.jpg', 8, 5, 'Album de Malouf tunisien authentique interprete par le maitre Lotfi Bouchnak, un heritage musical preserve.');

-- ============================================================
-- MORCEAUX avec URLs Audio Fonctionnelles
-- SoundHelix = fichiers MP3 gratuits de haute qualite pour demo
-- ============================================================
INSERT INTO morceau (titre, duree, fichierAudio, prix, nombreEcoutes, idAlbum, idArtiste, idGenre) VALUES
-- Album 1: Saber Rebai - Enta El Ghali
('Enta El Ghali', 245, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 3.50, 15420, 1, 1, 2),
('Ya Lella', 198, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 3.50, 12300, 1, 1, 2),
('Tunis Ya Hbibti', 276, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 3.50, 9870, 1, 1, 2),
('Ahwek', 312, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', 4.00, 18750, 1, 1, 1),

-- Album 2: Saber Rebai - Layali Tunis
('Layali Tunis', 289, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', 3.50, 8900, 2, 1, 1),
('Moulay Idriss', 334, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', 4.00, 6540, 2, 1, 5),
('Ya Ghzali', 267, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', 3.50, 7230, 2, 1, 1),

-- Album 3: Latifa - Hiya Di Hayati
('Hiya Di Hayati', 223, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', 3.50, 22100, 3, 2, 2),
('Baya3 El Ward', 198, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', 3.50, 19500, 3, 2, 2),
('Habib Albi', 256, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', 4.00, 25300, 3, 2, 1),
('Ya Hayati', 234, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', 3.50, 16800, 3, 2, 2),

-- Album 4: Fairuz - Bint El Harass
('Bint El Harass', 298, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', 4.50, 45600, 4, 3, 1),
('Li Beirut', 342, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', 4.50, 67800, 4, 3, 1),
('Nassam Alayna El Hawa', 267, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', 4.50, 89000, 4, 3, 1),

-- Album 5: Amr Diab - Kol Hayati
('Kol Hayati', 212, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3', 3.50, 34500, 5, 4, 2),
('Tamally Maak', 234, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3', 4.00, 156000, 5, 4, 2),
('Nour El Ein', 189, 'https://samplelib.com/lib/preview/mp3/sample-15s.mp3', 4.00, 203000, 5, 4, 2),
('Habibi Ya Nour El Ein', 278, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 4.50, 178000, 5, 4, 2),

-- Album 6: Emel Mathlouthi - Tounes El Khadra
('Kelmti Horra', 312, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 3.50, 28900, 6, 5, 2),
('Ya Tounes', 267, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 3.50, 15600, 6, 5, 2),
('Nari', 234, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', 3.50, 19200, 6, 5, 7),

-- Album 7: Kadhem Al Saher - Qissati
('Ana Wa Leila', 356, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', 4.00, 42300, 7, 6, 1),
('Madrassat El Hob', 298, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', 4.00, 38700, 7, 6, 1),
('Zidini Ishqan', 267, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', 4.00, 51200, 7, 6, 1),

-- Album 8: Nancy Ajram - Aam Bet3alla2 Feek
('Aam Bet3alla2 Feek', 198, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', 3.50, 67800, 8, 7, 2),
('Ah W Noss', 212, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', 3.50, 98500, 8, 7, 2),
('Ya Tabtab', 189, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', 3.50, 54300, 8, 7, 6),

-- Album 9: Lotfi Bouchnak - Malouf Tunisien
('Ya Hasra', 456, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', 4.50, 12300, 9, 8, 5),
('Malouf El Barr', 389, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', 4.50, 9870, 9, 8, 5),
('Nouba Raml El Maya', 512, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', 5.00, 8450, 9, 8, 10),
('Istikhbar Sika', 345, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', 4.50, 7650, 9, 8, 5);

-- ============================================================
-- Verification
-- ============================================================
SELECT '=== MELODIA - Catalogue Arabe ===' AS info;
SELECT CONCAT('Artistes: ', COUNT(*)) AS stat FROM artiste;
SELECT CONCAT('Albums: ', COUNT(*)) AS stat FROM album;
SELECT CONCAT('Morceaux: ', COUNT(*)) AS stat FROM morceau;
SELECT CONCAT('Genres: ', COUNT(*)) AS stat FROM genre;
SELECT CONCAT('Prix min: ', MIN(prix), ' TND') AS stat FROM morceau;
SELECT CONCAT('Prix max: ', MAX(prix), ' TND') AS stat FROM morceau;
