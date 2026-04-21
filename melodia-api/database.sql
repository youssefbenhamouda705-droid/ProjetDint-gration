CREATE DATABASE IF NOT EXISTS melodia CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE melodia;

-- ============================================================
-- TABLE UTILISATEUR (Sprint 1 + Sprint 2 : soft delete)
-- ============================================================
CREATE TABLE IF NOT EXISTS utilisateur (
  idUtilisateur   INT AUTO_INCREMENT PRIMARY KEY,
  nom             VARCHAR(100) NOT NULL,
  prenom          VARCHAR(100) NOT NULL,
  email           VARCHAR(150) NOT NULL UNIQUE,
  motDePasse      VARCHAR(255) NOT NULL,
  telephone       VARCHAR(20),
  role            ENUM('user', 'admin') DEFAULT 'user',
  statut          ENUM('en_attente', 'approuve', 'refuse') DEFAULT 'en_attente',
  photo           VARCHAR(255) DEFAULT NULL,
  dateInscription DATETIME DEFAULT CURRENT_TIMESTAMP,
  deletedAt       DATETIME DEFAULT NULL,
  INDEX idx_email (email),
  INDEX idx_statut (statut),
  INDEX idx_deleted (deletedAt)
);

-- ============================================================
-- TABLES CATALOGUE MUSICAL (Sprint 3)
-- ============================================================

CREATE TABLE IF NOT EXISTS genre (
  idGenre     INT AUTO_INCREMENT PRIMARY KEY,
  nom         VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  couleur     VARCHAR(7) DEFAULT '#6c63ff',
  createdAt   DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS artiste (
  idArtiste   INT AUTO_INCREMENT PRIMARY KEY,
  nom         VARCHAR(150) NOT NULL,
  bio         TEXT,
  photo       VARCHAR(255) DEFAULT NULL,
  pays        VARCHAR(100),
  site_web    VARCHAR(255),
  createdAt   DATETIME DEFAULT CURRENT_TIMESTAMP,
  deletedAt   DATETIME DEFAULT NULL,
  INDEX idx_nom_artiste (nom)
);

CREATE TABLE IF NOT EXISTS album (
  idAlbum       INT AUTO_INCREMENT PRIMARY KEY,
  titre         VARCHAR(200) NOT NULL,
  dateSortie    DATE,
  pochette      VARCHAR(255) DEFAULT NULL,
  idArtiste     INT NOT NULL,
  idGenre       INT,
  description   TEXT,
  createdAt     DATETIME DEFAULT CURRENT_TIMESTAMP,
  deletedAt     DATETIME DEFAULT NULL,
  FOREIGN KEY (idArtiste) REFERENCES artiste(idArtiste) ON DELETE CASCADE,
  FOREIGN KEY (idGenre) REFERENCES genre(idGenre) ON DELETE SET NULL,
  INDEX idx_artiste_album (idArtiste)
);

CREATE TABLE IF NOT EXISTS morceau (
  idMorceau     INT AUTO_INCREMENT PRIMARY KEY,
  titre         VARCHAR(200) NOT NULL,
  duree         INT DEFAULT 0 COMMENT 'Durée en secondes',
  fichierAudio  VARCHAR(255),
  prix          DECIMAL(10,2) DEFAULT 0.00,
  nombreEcoutes INT DEFAULT 0,
  idAlbum       INT,
  idArtiste     INT NOT NULL,
  idGenre       INT,
  createdAt     DATETIME DEFAULT CURRENT_TIMESTAMP,
  deletedAt     DATETIME DEFAULT NULL,
  FOREIGN KEY (idAlbum) REFERENCES album(idAlbum) ON DELETE SET NULL,
  FOREIGN KEY (idArtiste) REFERENCES artiste(idArtiste) ON DELETE CASCADE,
  FOREIGN KEY (idGenre) REFERENCES genre(idGenre) ON DELETE SET NULL,
  INDEX idx_artiste_morceau (idArtiste),
  INDEX idx_album_morceau (idAlbum)
);

-- ============================================================
-- DONNÉES DE BASE
-- ============================================================

-- Compte admin par défaut (mot de passe en clair : Admin123)
INSERT IGNORE INTO utilisateur (nom, prenom, email, motDePasse, role, statut)
VALUES ('Admin', 'MELODIA', 'admin@melodia.com', 'Admin123', 'admin', 'approuve');

-- Genres musicaux
INSERT IGNORE INTO genre (nom, description, couleur) VALUES
('Rock', 'Musique rock et ses dérivés', '#e74c3c'),
('Jazz', 'Jazz classique et contemporain', '#f39c12'),
('Classique', 'Musique classique occidentale', '#9b59b6'),
('Pop', 'Musique pop moderne', '#3498db'),
('Hip-Hop', 'Hip-hop et rap', '#e67e22'),
('Électronique', 'Musique électronique et EDM', '#1abc9c'),
('R&B', 'Rhythm and Blues', '#e91e63'),
('Blues', 'Blues traditionnel et moderne', '#2196f3'),
('Reggae', 'Reggae et musique jamaïcaine', '#4caf50'),
('Metal', 'Heavy metal et sous-genres', '#607d8b');

-- Artistes de démonstration
INSERT IGNORE INTO artiste (nom, bio, pays) VALUES
('Luna Eclipse', 'Artiste indie-pop aux mélodies envoûtantes et aux textes poétiques. Luna explore les frontières entre pop et musique électronique.', 'France'),
('The Velvet Strings', 'Quatuor à cordes moderne fusionnant classique et rock progressif. Leur son unique transcende les genres.', 'Royaume-Uni'),
('DJ Neonlights', 'Producteur de musique électronique reconnu pour ses sets envoûtants et ses productions innovantes.', 'Allemagne'),
('Marcus Cole', 'Saxophoniste jazz de renommée, Marcus fusionne jazz traditionnel et influences hip-hop contemporaines.', 'États-Unis'),
('Sakura Beats', 'Artiste J-Pop/K-Pop au style unique mêlant tradition orientale et production moderne.', 'Japon');

-- Albums de démonstration
INSERT IGNORE INTO album (titre, dateSortie, idArtiste, idGenre, description) VALUES
('Éclipse Lunaire', '2025-03-15', 1, 4, 'Premier album studio de Luna Eclipse, un voyage sonore entre rêve et réalité.'),
('Cordes & Chaos', '2024-11-20', 2, 1, 'Album expérimental mêlant quatuor classique et distorsion rock.'),
('Neon Dreams', '2025-01-10', 3, 6, 'Voyage électronique à travers les néons de la nuit urbaine.'),
('Blue Horizon', '2025-06-01', 4, 2, 'Jazz contemporain aux accents soul et hip-hop.'),
('Hanami', '2025-04-01', 5, 4, 'Album pop inspiré de la floraison des cerisiers.');

-- Morceaux de démonstration
INSERT IGNORE INTO morceau (titre, duree, prix, idAlbum, idArtiste, idGenre) VALUES
('Clair de Lune Électrique', 234, 1.29, 1, 1, 4),
('Étoiles Filantes', 198, 1.29, 1, 1, 4),
('Rêverie Nocturne', 267, 1.29, 1, 1, 4),
('Aurore Boréale', 312, 1.49, 1, 1, 4),
('Tempête de Cordes', 189, 0.99, 2, 2, 1),
('Chaos Harmonique', 245, 0.99, 2, 2, 1),
('Symphonie Rebelle', 356, 1.49, 2, 2, 1),
('Neon Pulse', 203, 1.29, 3, 3, 6),
('Digital Sunset', 178, 1.29, 3, 3, 6),
('Midnight Circuit', 289, 1.49, 3, 3, 6),
('Laser Dreams', 234, 1.29, 3, 3, 6),
('Urban Glow', 156, 0.99, 3, 3, 6),
('Saxophone Blues', 298, 1.49, 4, 4, 2),
('Midnight Jazz', 342, 1.49, 4, 4, 2),
('Smooth Horizon', 267, 1.29, 4, 4, 2),
('Sakura Rain', 212, 1.29, 5, 5, 4),
('Tokyo Lights', 189, 1.29, 5, 5, 4),
('Hanami Dreams', 234, 1.29, 5, 5, 4);
